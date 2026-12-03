
'use strict';

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required');
}

if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  throw new Error('SESSION_SECRET must contain at least 32 characters');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === 'true'
    ? { rejectUnauthorized: false }
    : undefined,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map(v => v.trim())
  : [];

app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.length === 0 ||
        allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Origin not allowed'));
  }
}));
app.use(express.json({ limit: '1mb' }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false
});

async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGSERIAL PRIMARY KEY,
      full_name VARCHAR(120) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'voter'
        CHECK (role IN ('voter', 'organizer', 'admin', 'jury')),
      country VARCHAR(100),
      preferred_language VARCHAR(5) DEFAULT 'fr',
      status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'suspended', 'banned')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS competitions (
      id BIGSERIAL PRIMARY KEY,
      organizer_id BIGINT NOT NULL REFERENCES users(id),
      title VARCHAR(200) NOT NULL,
      description TEXT,
      country VARCHAR(100),
      start_at TIMESTAMPTZ,
      end_at TIMESTAMPTZ,
      status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'published', 'paused', 'closed')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS categories (
      id BIGSERIAL PRIMARY KEY,
      competition_id BIGINT NOT NULL REFERENCES competitions(id)
        ON DELETE CASCADE,
      name VARCHAR(150) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS candidates (
      id BIGSERIAL PRIMARY KEY,
      category_id BIGINT NOT NULL REFERENCES categories(id)
        ON DELETE CASCADE,
      name VARCHAR(150) NOT NULL,
      biography TEXT,
      photo_url TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS vote_transactions (
      id BIGSERIAL PRIMARY KEY,
      voter_id BIGINT REFERENCES users(id),
      candidate_id BIGINT NOT NULL REFERENCES candidates(id),
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      amount NUMERIC(18,2) NOT NULL CHECK (amount >= 0),
      currency VARCHAR(10) NOT NULL,
      payment_provider VARCHAR(30),
      provider_reference VARCHAR(255) UNIQUE,
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'confirmed', 'failed', 'refunded')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS jury_scores (
      id BIGSERIAL PRIMARY KEY,
      jury_id BIGINT NOT NULL REFERENCES users(id),
      candidate_id BIGINT NOT NULL REFERENCES candidates(id),
      score NUMERIC(8,2) NOT NULL CHECK (score >= 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (jury_id, candidate_id)
    );

    CREATE INDEX IF NOT EXISTS idx_competitions_status
      ON competitions(status);

    CREATE INDEX IF NOT EXISTS idx_candidates_category
      ON candidates(category_id);

    CREATE INDEX IF NOT EXISTS idx_votes_candidate
      ON vote_transactions(candidate_id);

    CREATE INDEX IF NOT EXISTS idx_votes_status
      ON vote_transactions(status);
  `);

  console.log('VOTIFY database initialized');
}

function createToken(user) {
  return jwt.sign(
    { sub: String(user.id), role: user.role },
    process.env.SESSION_SECRET,
    { expiresIn: '12h', issuer: 'votify' }
  );
}

async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ')
      ? header.slice(7)
      : null;

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const payload = jwt.verify(token, process.env.SESSION_SECRET, {
      issuer: 'votify'
    });

    const result = await pool.query(
      `SELECT id, full_name, email, role, status
       FROM users WHERE id = $1`,
      [payload.sub]
    );

    if (!result.rows.length || result.rows[0].status !== 'active') {
      return res.status(401).json({ error: 'Account unavailable' });
    }

    req.user = result.rows[0];
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
}

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({
      status: 'ok',
      service: 'VOTIFY API',
      database: 'connected'
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      database: 'unavailable'
    });
  }
});

app.post('/api/auth/register', authLimiter, async (req, res, next) => {
  try {
    const { fullName, email, password, country, language } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({
        error: 'Name, email and password are required'
      });
    }

    if (String(fullName).trim().length > 120 ||
        String(password).length < 10 ||
        String(password).length > 72) {
      return res.status(400).json({
        error: 'Invalid name or password length (10 to 72 characters)'
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
        normalizedEmail.length > 255) {
      return res.status(400).json({ error: 'Invalid email address' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users
       (full_name, email, password_hash, country, preferred_language)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, full_name, email, role, country`,
      [
        String(fullName).trim(),
        normalizedEmail,
        passwordHash,
        country || null,
        language === 'en' ? 'en' : 'fr'
      ]
    );

    const user = result.rows[0];

    res.status(201).json({
      message: 'Account created',
      user,
      token: createToken(user)
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Email already registered' });
    }
    next(error);
  }
});

app.post('/api/auth/login', authLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: 'Email and password are required'
      });
    }

    const result = await pool.query(
      `SELECT id, full_name, email, password_hash, role, country, status
       FROM users WHERE email = $1`,
      [String(email).trim().toLowerCase()]
    );

    const user = result.rows[0];

    if (!user || user.status !== 'active' ||
        !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Invalid login details' });
    }

    delete user.password_hash;
    delete user.status;

    res.json({
      message: 'Login successful',
      user,
      token: createToken(user)
    });
  } catch (error) {
    next(error);
  }
});

app.get('/api/auth/me', authenticate, (req, res) => {
  res.json({ user: req.user });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ==========================================
// VOTIFY - ROUTES PUBLIQUES DES COMPETITIONS
// ==========================================

app.get('/api/competitions', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT
        c.id,
        c.title,
        c.description,
        c.country,
        c.start_at,
        c.end_at,
        c.status,
        u.full_name AS organizer_name,
        (
          SELECT COUNT(*)
          FROM candidates ca
          JOIN categories cat ON cat.id = ca.category_id
          WHERE cat.competition_id = c.id
        )::int AS candidate_count
      FROM competitions c
      JOIN users u ON u.id = c.organizer_id
      WHERE c.status = 'published'
      ORDER BY c.created_at DESC
    `);

    res.json({ competitions: result.rows });
  } catch (error) {
    next(error);
  }
});

app.get('/api/competitions/:id', async (req, res, next) => {
  try {
    const competition = await pool.query(`
      SELECT
        c.id,
        c.title,
        c.description,
        c.country,
        c.start_at,
        c.end_at,
        c.status,
        u.full_name AS organizer_name
      FROM competitions c
      JOIN users u ON u.id = c.organizer_id
      WHERE c.id = $1 AND c.status = 'published'
    `, [req.params.id]);

    if (!competition.rows.length) {
      return res.status(404).json({
        error: 'Competition not found'
      });
    }

    const categories = await pool.query(`
      SELECT
        cat.id,
        cat.name,
        COALESCE(
          json_agg(
            json_build_object(
              'id', ca.id,
              'name', ca.name,
              'biography', ca.biography,
              'photo_url', ca.photo_url
            )
          ) FILTER (WHERE ca.id IS NOT NULL),
          '[]'::json
        ) AS candidates
      FROM categories cat
      LEFT JOIN candidates ca ON ca.category_id = cat.id
      WHERE cat.competition_id = $1
      GROUP BY cat.id, cat.name
      ORDER BY cat.id
    `, [req.params.id]);

    res.json({
      competition: competition.rows[0],
      categories: categories.rows
    });
  } catch (error) {
    next(error);

'use strict';

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required');
}
if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  throw new Error('SESSION_SECRET must contain at least 32 characters');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === 'true'
    ? { rejectUnauthorized: false }
    : undefined,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map(v => v.trim())
  : [];

app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.length === 0 ||
        allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Origin not allowed'));
  }
}));
app.use(express.json({ limit: '1mb' }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false
});

const asyncHandler = fn => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const clean = value => String(value || '').trim();
const validId = value => /^\d+$/.test(String(value || ''));

async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGSERIAL PRIMARY KEY,
      full_name VARCHAR(120) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'voter'
        CHECK (role IN ('voter','organizer','admin','jury')),
      country VARCHAR(100),
      preferred_language VARCHAR(5) DEFAULT 'fr',
      status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active','suspended','banned')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS competitions (
      id BIGSERIAL PRIMARY KEY,
      organizer_id BIGINT NOT NULL REFERENCES users(id),
      title VARCHAR(200) NOT NULL,
      description TEXT,
      country VARCHAR(100),
      start_at TIMESTAMPTZ,
      end_at TIMESTAMPTZ,
      status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft','published','paused','closed')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS categories (
      id BIGSERIAL PRIMARY KEY,
      competition_id BIGINT NOT NULL REFERENCES competitions(id)
        ON DELETE CASCADE,
      name VARCHAR(150) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS candidates (
      id BIGSERIAL PRIMARY KEY,
      category_id BIGINT NOT NULL REFERENCES categories(id)
        ON DELETE CASCADE,
      name VARCHAR(150) NOT NULL,
      biography TEXT,
      photo_url TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS vote_transactions (
      id BIGSERIAL PRIMARY KEY,
      voter_id BIGINT REFERENCES users(id),
      candidate_id BIGINT NOT NULL REFERENCES candidates(id),
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      amount NUMERIC(18,2) NOT NULL CHECK (amount >= 0),
      currency VARCHAR(10) NOT NULL,
      payment_provider VARCHAR(30),
      provider_reference VARCHAR(255) UNIQUE,
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending','confirmed','failed','refunded')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS jury_scores (
      id BIGSERIAL PRIMARY KEY,
      jury_id BIGINT NOT NULL REFERENCES users(id),
      candidate_id BIGINT NOT NULL REFERENCES candidates(id),
      score NUMERIC(8,2) NOT NULL CHECK (score >= 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (jury_id, candidate_id)
    );

    CREATE INDEX IF NOT EXISTS idx_competitions_status
      ON competitions(status);
    CREATE INDEX IF NOT EXISTS idx_competitions_organizer
      ON competitions(organizer_id);
    CREATE INDEX IF NOT EXISTS idx_candidates_category
      ON candidates(category_id);
    CREATE INDEX IF NOT EXISTS idx_votes_candidate
      ON vote_transactions(candidate_id);
    CREATE INDEX IF NOT EXISTS idx_votes_status
      ON vote_transactions(status);
  `);

  await pool.query(`
    ALTER TABLE competitions
      ADD COLUMN IF NOT EXISTS vote_price NUMERIC(18,2) NOT NULL DEFAULT 100,
      ADD COLUMN IF NOT EXISTS currency VARCHAR(10) NOT NULL DEFAULT 'XOF',
      ADD COLUMN IF NOT EXISTS jury_enabled BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS jury_during BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS jury_after BOOLEAN NOT NULL DEFAULT TRUE,
      ADD COLUMN IF NOT EXISTS jury_public BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS jury_locked BOOLEAN NOT NULL DEFAULT FALSE;

    ALTER TABLE vote_transactions
      ADD COLUMN IF NOT EXISTS competition_id BIGINT
        REFERENCES competitions(id),
      ADD COLUMN IF NOT EXISTS confirmed_at TIMESTAMPTZ;

    ALTER TABLE jury_scores
      ADD COLUMN IF NOT EXISTS phase VARCHAR(10) NOT NULL DEFAULT 'after',
      ADD COLUMN IF NOT EXISTS note TEXT;

    ALTER TABLE jury_scores
      DROP CONSTRAINT IF EXISTS jury_scores_jury_id_candidate_id_key;

    CREATE UNIQUE INDEX IF NOT EXISTS idx_jury_scores_phase_unique
      ON jury_scores(jury_id, candidate_id, phase);

    CREATE TABLE IF NOT EXISTS jury_assignments (
      id BIGSERIAL PRIMARY KEY,
      jury_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      competition_id BIGINT NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (jury_id, competition_id)
    );
  `);

  if (process.env.ADMIN_EMAIL) {
    await pool.query(
      `UPDATE users SET role = 'admin', updated_at = NOW()
       WHERE email = $1`,
      [process.env.ADMIN_EMAIL.trim().toLowerCase()]
    );
  }

  console.log('VOTIFY database initialized');
}

function createToken(user) {
  return jwt.sign(
    { sub: String(user.id) },
    process.env.SESSION_SECRET,
    { expiresIn: '12h', issuer: 'votify' }
  );
}

const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Authentification requise' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.SESSION_SECRET, {
      issuer: 'votify'
    });
  } catch {
    return res.status(401).json({ error: 'Session invalide ou expirée' });
  }

  const result = await pool.query(
    `SELECT id, full_name, email, role, country,
            preferred_language, status
     FROM users WHERE id = $1`,
    [payload.sub]
  );

  if (!result.rows.length || result.rows[0].status !== 'active') {
    return res.status(401).json({ error: 'Compte indisponible' });
  }

  req.user = result.rows[0];
  next();
});

function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }
    next();
  };
}

async function getCompetition(id) {
  const result = await pool.query(
    'SELECT * FROM competitions WHERE id = $1',
    [id]
  );
  return result.rows[0] || null;
}

async function canManageCompetition(req, id) {
  const competition = await getCompetition(id);
  if (!competition) return null;

  if (req.user.role === 'admin' ||
      String(competition.organizer_id) === String(req.user.id)) {
    return competition;
  }
  return false;
}

async function getCandidate(candidateId) {
  const result = await pool.query(`
    SELECT ca.id, ca.category_id, cat.competition_id
    FROM candidates ca
    JOIN categories cat ON cat.id = ca.category_id
    WHERE ca.id = $1
  `, [candidateId]);
  return result.rows[0] || null;
}

// SANTÉ
app.get('/api/health', asyncHandler(async (req, res) => {
  await pool.query('SELECT 1');
  res.json({
    status: 'ok',
    service: 'VOTIFY API',
    database: 'connected'
  });
}));

// INSCRIPTION
app.post('/api/auth/register', authLimiter,
  asyncHandler(async (req, res) => {
    const { fullName, email, password, country, language } = req.body;

    if (!clean(fullName) || !clean(email) || !password) {
      return res.status(400).json({
        error: 'Nom, email et mot de passe obligatoires'
      });
    }

    if (clean(fullName).length > 120 ||
        String(password).length < 10 ||
        String(password).length > 72) {
      return res.status(400).json({
        error: 'Mot de passe invalide : 10 à 72 caractères'
      });
    }

    const normalizedEmail = clean(email).toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
        normalizedEmail.length > 255) {
      return res.status(400).json({ error: 'Email invalide' });
    }

    const hash = await bcrypt.hash(password, 12);
    const result = await pool.query(`
      INSERT INTO users
        (full_name, email, password_hash, country, preferred_language)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, full_name, email, role, country, preferred_language
    `, [
      clean(fullName), normalizedEmail, hash,
      clean(country) || null, language === 'en' ? 'en' : 'fr'
    ]);

    const user = result.rows[0];
    res.status(201).json({
      message: 'Compte créé',
      user,
      token: createToken(user)
    });
  })
);

// CONNEXION
app.post('/api/auth/login', authLimiter,
  asyncHandler(async (req, res) => {
    const email = clean(req.body.email).toLowerCase();
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({
        error: 'Email et mot de passe obligatoires'
      });
    }

    const result = await pool.query(
      `SELECT id, full_name, email, password_hash, role,
              country, preferred_language, status
       FROM users WHERE email = $1`,
      [email]
    );

    const user = result.rows[0];

    if (!user || user.status !== 'active' ||
        !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Identifiants incorrects' });
    }

    delete user.password_hash;
    delete user.status;

    res.json({
      message: 'Connexion réussie',
      user,
      token: createToken(user)
    });
  })
);

app.get('/api/auth/me', authenticate, (req, res) => {
  res.json({ user: req.user });
});

// DEVENIR ORGANISATEUR
app.post('/api/auth/become-organizer', authenticate,
  asyncHandler(async (req, res) => {
    if (!['voter', 'organizer'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Action non autorisée' });
    }

    const result = await pool.query(`
      UPDATE users SET role = 'organizer', updated_at = NOW()
      WHERE id = $1
      RETURNING id, full_name, email, role, country
    `, [req.user.id]);

    res.json({
      message: 'Espace organisateur activé',
      user: result.rows[0]
    });
  })
);

// COMPÉTITIONS PUBLIQUES
app.get('/api/competitions', asyncHandler(async (req, res) => {
  const result = await pool.query(`
    SELECT c.id, c.title, c.description, c.country,
           c.start_at, c.end_at, c.status, c.vote_price, c.currency,
           u.full_name AS organizer_name,
           (
             SELECT COUNT(*)::int
             FROM categories cat
             JOIN candidates ca ON ca.category_id = cat.id
             WHERE cat.competition_id = c.id
           ) AS candidate_count,
           (
             SELECT COALESCE(SUM(v.quantity), 0)::bigint
             FROM vote_transactions v
             JOIN candidates ca ON ca.id = v.candidate_id
             JOIN categories cat ON cat.id = ca.category_id
             WHERE cat.competition_id = c.id
               AND v.status = 'confirmed'
           ) AS total_votes
    FROM competitions c
    JOIN users u ON u.id = c.organizer_id
    WHERE c.status = 'published'
    ORDER BY c.created_at DESC
  `);

  res.json({ competitions: result.rows });
}));

app.get('/api/competitions/:id', asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ error: 'Identifiant invalide' });
  }

  const competition = await pool.query(`
    SELECT c.id, c.title, c.description, c.country,
           c.start_at, c.end_at, c.status, c.vote_price, c.currency,
           c.jury_enabled, c.jury_public, c.jury_locked,
           u.full_name AS organizer_name
    FROM competitions c
    JOIN users u ON u.id = c.organizer_id
    WHERE c.id = $1 AND c.status = 'published'
  `, [req.params.id]);

  if (!competition.rows.length) {
    return res.status(404).json({ error: 'Compétition introuvable' });
  }

  const categories = await pool.query(`
    SELECT cat.id, cat.name,
      COALESCE(
        json_agg(json_build_object(
          'id', ca.id,
          'name', ca.name,
          'biography', ca.biography,
          'photo_url', ca.photo_url
        )) FILTER (WHERE ca.id IS NOT NULL),
        '[]'::json
      ) AS candidates
    FROM categories cat
    LEFT JOIN candidates ca ON ca.category_id = cat.id
    WHERE cat.competition_id = $1
    GROUP BY cat.id, cat.name
    ORDER BY cat.id
  `, [req.params.id]);

  res.json({
    competition: competition.rows[0],
    categories: categories.rows
  });
}));

// RÉSULTATS
app.get('/api/competitions/:id/results', asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ error: 'Identifiant invalide' });
  }

  const comp = await getCompetition(req.params.id);
  if (!comp || comp.status === 'draft') {
    return res.status(404).json({ error: 'Résultats indisponibles' });
  }

  const result = await pool.query(`
    SELECT cat.id AS category_id, cat.name AS category_name,
           ca.id AS candidate_id, ca.name AS candidate_name,
           COALESCE(v.votes, 0)::bigint AS public_votes,
           CASE WHEN $2::boolean
             THEN COALESCE(j.points, 0)
             ELSE 0
           END AS jury_points
    FROM categories cat
    JOIN candidates ca ON ca.category_id = cat.id
    LEFT JOIN (
      SELECT candidate_id, SUM(quantity) AS votes
      FROM vote_transactions
      WHERE status = 'confirmed'
      GROUP BY candidate_id
    ) v ON v.candidate_id = ca.id
    LEFT JOIN (
      SELECT candidate_id, SUM(score) AS points
      FROM jury_scores
      GROUP BY candidate_id
    ) j ON j.candidate_id = ca.id
    WHERE cat.competition_id = $1
    ORDER BY cat.id, public_votes DESC, jury_points DESC
  `, [req.params.id, comp.jury_public && comp.jury_locked]);

  res.json({ results: result.rows });
}));

// ESPACE ORGANISATEUR
app.get('/api/organizer/competitions', authenticate,
  allowRoles('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    const result = await pool.query(`
      SELECT * FROM competitions
      WHERE organizer_id = $1
      ORDER BY created_at DESC
    `, [req.user.id]);

    res.json({ competitions: result.rows });
  })
);

app.post('/api/competitions', authenticate,
  allowRoles('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    const { title, description, country, startAt, endAt, votePrice, currency } = req.body;

    if (clean(title).length < 3 || clean(title).length > 200) {
      return res.status(400).json({ error: 'Titre invalide' });
    }

    const price = Number(votePrice ?? 100);
    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({ error: 'Prix du vote invalide' });
    }

    if (startAt && endAt &&
        (!Number.isFinite(Date.parse(startAt)) ||
         !Number.isFinite(Date.parse(endAt)) ||
         Date.parse(endAt) <= Date.parse(startAt))) {
      return res.status(400).json({ error: 'Dates invalides' });
    }

    const result = await pool.query(`
      INSERT INTO competitions
        (organizer_id, title, description, country, start_at, end_at,
         vote_price, currency, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'draft')
      RETURNING *
    `, [
      req.user.id, clean(title), clean(description) || null,
      clean(country) || null, startAt || null, endAt || null,
      price, clean(currency || 'XOF').toUpperCase()
    ]);

    res.status(201).json({
      message: 'Compétition créée en brouillon',
      competition: result.rows[0]
    });
  })
);

app.patch('/api/competitions/:id', authenticate,
  allowRoles('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    const comp = await canManageCompetition(req, req.params.id);
    if (!comp) return res.status(404).json({ error: 'Compétition introuvable' });
    if (comp === false) return res.status(403).json({ error: 'Accès refusé' });

    const b = req.body;
    const result = await pool.query(`
      UPDATE competitions SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        country = COALESCE($3, country),
        start_at = COALESCE($4, start_at),
        end_at = COALESCE($5, end_at),
        vote_price = COALESCE($6, vote_price),
        currency = COALESCE($7, currency)
      WHERE id = $8 RETURNING *
    `, [
      b.title === undefined ? null : clean(b.title),
      b.description === undefined ? null : clean(b.description),
      b.country === undefined ? null : clean(b.country),
      b.startAt === undefined ? null : b.startAt,
      b.endAt === undefined ? null : b.endAt,
      b.votePrice === undefined ? null : Number(b.votePrice),
      b.currency === undefined ? null : clean(b.currency).toUpperCase(),
      req.params.id
    ]);

    res.json({ competition: result.rows[0] });
  })
);

app.patch('/api/competitions/:id/status', authenticate,
  allowRoles('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    const comp = await canManageCompetition(req, req.params.id);
    if (!comp) return res.status(404).json({ error: 'Compétition introuvable' });
    if (comp === false) return res.status(403).json({ error: 'Accès refusé' });

    if (!['draft', 'published', 'paused', 'closed'].includes(req.body.status)) {
      return res.status(400).json({ error: 'Statut invalide' });
    }

    const result = await pool.query(
      'UPDATE competitions SET status = $1 WHERE id = $2 RETURNING *',
      [req.body.status, req.params.id]
    );

    res.json({ competition: result.rows[0] });
  })
);

// CATÉGORIES
app.post('/api/competitions/:id/categories', authenticate,
  allowRoles('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    const comp = await canManageCompetition(req, req.params.id);
    if (!comp) return res.status(404).json({ error: 'Compétition introuvable' });
    if (comp === false) return res.status(403).json({ error: 'Accès refusé' });

    const name = clean(req.body.name);
    if (!name) return res.status(400).json({ error: 'Nom obligatoire' });

    const result = await pool.query(`
      INSERT INTO categories (competition_id, name)
      VALUES ($1, $2) RETURNING *
    `, [req.params.id, name]);

    res.status(201).json({ category: result.rows[0] });
  })
);

// CANDIDATS
app.post('/api/categories/:id/candidates', authenticate,
  allowRoles('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    const category = await pool.query(
      'SELECT id, competition_id FROM categories WHERE id = $1',
      [req.params.id]
    );

    if (!category.rows.length) {
      return res.status(404).json({ error: 'Catégorie introuvable' });
    }

    const comp = await canManageCompetition(req, category.rows[0].competition_id);
    if (comp === false) return res.status(403).json({ error: 'Accès refusé' });

    const name = clean(req.body.name);
    if (!name) return res.status(400).json({ error: 'Nom obligatoire' });

    const result = await pool.query(`
      INSERT INTO candidates (category_id, name, biography, photo_url)
      VALUES ($1, $2, $3, $4) RETURNING *
    `, [
      req.params.id, name,
      clean(req.body.biography) || null,
      clean(req.body.photoUrl) || null
    ]);

    res.status(201).json({ candidate: result.rows[0] });
  })
);

app.delete('/api/candidates/:id', authenticate,
  allowRoles('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    const candidate = await getCandidate(req.params.id);
    if (!candidate) return res.status(404).json({ error: 'Candidat introuvable' });

    const comp = await canManageCompetition(req, candidate.competition_id);
    if (comp === false) return res.status(403).json({ error: 'Accès refusé' });

    const votes = await pool.query(
      'SELECT 1 FROM vote_transactions WHERE candidate_id = $1 LIMIT 1',
      [req.params.id]
    );

    if (votes.rows.length) {
      return res.status(409).json({
        error: 'Candidat avec historique de votes : suppression refusée'
      });
    }

    await pool.query('DELETE FROM candidates WHERE id = $1', [req.params.id]);
    res.json({ message: 'Candidat supprimé' });
  })
);

// PRÉPARATION DE VOTE : AUCUN PAIEMENT N'EST CONFIRMÉ ICI
app.post('/api/votes/prepare', authenticate,
  asyncHandler(async (req, res) => {
    const candidateId = req.body.candidateId;
    const quantity = Number(req.body.quantity);

    if (!validId(candidateId) || !Number.isInteger(quantity) ||
        quantity < 1 || quantity > 10000) {
      return res.status(400).json({ error: 'Candidat ou quantité invalide' });
    }

    const result = await pool.query(`
      SELECT ca.id, cat.competition_id,
             comp.status, comp.vote_price, comp.currency,
             comp.start_at, comp.end_at
      FROM candidates ca
      JOIN categories cat ON cat.id = ca.category_id
      JOIN competitions comp ON comp.id = cat.competition_id
      WHERE ca.id = $1
    `, [candidateId]);

    const candidate = result.rows[0];
    if (!candidate || candidate.status !== 'published') {
      return res.status(400).json({ error: 'Vote indisponible' });
    }

    const now = Date.now();
    if ((candidate.start_at && now < Date.parse(candidate.start_at)) ||
        (candidate.end_at && now > Date.parse(candidate.end_at))) {
      return res.status(400).json({ error: 'Période de vote fermée' });
    }

    const amount = Number(candidate.vote_price) * quantity;

    const vote = await pool.query(`
      INSERT INTO vote_transactions
        (voter_id, candidate_id, competition_id, quantity,
         amount, currency, status)
      VALUES ($1, $2, $3, $4, $5, $6, 'pending')
      RETURNING id, candidate_id, quantity, amount, currency, status, created_at
    `, [
      req.user.id, candidateId, candidate.competition_id,
      quantity, amount, candidate.currency
    ]);

    res.status(201).json({
      message: 'Demande créée. Paiement en attente de connexion.',
      vote: vote.rows[0]
    });
  })
);

app.get('/api/votes/my', authenticate,
  asyncHandler(async (req, res) => {
    const result = await pool.query(`
      SELECT v.id, v.candidate_id, ca.name AS candidate_name,
             v.competition_id, v.quantity, v.amount, v.currency,
             v.status, v.created_at, v.confirmed_at
      FROM vote_transactions v
      JOIN candidates ca ON ca.id = v.candidate_id
      WHERE v.voter_id = $1
      ORDER BY v.created_at DESC
    `, [req.user.id]);

    res.json({ votes: result.rows });
  })
);

// AFFECTATION DES MEMBRES DU JURY
app.post('/api/admin/competitions/:id/jury/:userId', authenticate,
  allowRoles('admin'),
  asyncHandler(async (req, res) => {
    const jury = await pool.query(
      "SELECT id FROM users WHERE id = $1 AND role = 'jury' AND status = 'active'",
      [req.params.userId]
    );

    if (!jury.rows.length) {
      return res.status(404).json({ error: 'Membre du jury introuvable' });
    }

    const comp = await getCompetition(req.params.id);
    if (!comp) return res.status(404).json({ error: 'Compétition introuvable' });

    await pool.query(`
      INSERT INTO jury_assignments (jury_id, competition_id)
      VALUES ($1, $2) ON CONFLICT DO NOTHING
    `, [req.params.userId, req.params.id]);

    res.json({ message: 'Membre du jury affecté' });
  })
);

// PARAMÈTRES DU JURY
app.patch('/api/competitions/:id/jury-settings', authenticate,
  allowRoles('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    const comp = await canManageCompetition(req, req.params.id);
    if (!comp) return res.status(404).json({ error: 'Compétition introuvable' });
    if (comp === false) return res.status(403).json({ error: 'Accès refusé' });
    if (comp.jury_locked) {
      return res.status(409).json({ error: 'Jury verrouillé' });
    }

    const b = req.body;
    const result = await pool.query(`
      UPDATE competitions SET
        jury_enabled = COALESCE($1, jury_enabled),
        jury_during = COALESCE($2, jury_during),
        jury_after = COALESCE($3, jury_after),
        jury_public = COALESCE($4, jury_public)
      WHERE id = $5 RETURNING *
    `, [
      typeof b.enabled === 'boolean' ? b.enabled : null,
      typeof b.during === 'boolean' ? b.during : null,
      typeof b.after === 'boolean' ? b.after : null,
      typeof b.public === 'boolean' ? b.public : null,
      req.params.id
    ]);

    res.json({ competition: result.rows[0] });
  })
);

// NOTES DU JURY : UNE NOTE PAR PHASE
app.post('/api/jury/score', authenticate, allowRoles('jury'),
  asyncHandler(async (req, res) => {
    const candidateId = req.body.candidateId;
    const score = Number(req.body.score);
    const phase = req.body.phase === 'during' ? 'during' : 'after';

    if (!validId(candidateId) || !Number.isFinite(score) ||
        score < 0 || score > 100000) {
      return res.status(400).json({ error: 'Note ou candidat invalide' });
    }

    const candidate = await getCandidate(candidateId);
    if (!candidate) return res.status(404).json({ error: 'Candidat introuvable' });

    const comp = await getCompetition(candidate.competition_id);
    if (!comp || !comp.jury_enabled || comp.jury_locked ||
        (phase === 'during' && !comp.jury_during) ||
        (phase === 'after' && !comp.jury_after)) {
      return res.status(403).json({ error: 'Saisie non autorisée' });
    }

    const assignment = await pool.query(`
      SELECT 1 FROM jury_assignments
      WHERE jury_id = $1 AND competition_id = $2
    `, [req.user.id, candidate.competition_id]);

    if (!assignment.rows.length) {
      return res.status(403).json({ error: 'Vous ne faites pas partie du jury' });
    }

    const result = await pool.query(`
      INSERT INTO jury_scores (jury_id, candidate_id, score, phase, note)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (jury_id, candidate_id, phase)
      DO UPDATE SET
        score = EXCLUDED.score,
        note = EXCLUDED.note,
        created_at = NOW()
      RETURNING *
    `, [
      req.user.id, candidateId, score, phase,
      clean(req.body.note) || null
    ]);

    res.json({ score: result.rows[0] });
  })
);

// VERROUILLAGE FINAL DU JURY
app.post('/api/competitions/:id/jury-lock', authenticate,
  allowRoles('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    const comp = await canManageCompetition(req, req.params.id);
    if (!comp) return res.status(404).json({ error: 'Compétition introuvable' });
    if (comp === false) return res.status(403).json({ error: 'Accès refusé' });

    await pool.query(`
      UPDATE competitions
      SET jury_locked = TRUE, jury_public = TRUE
      WHERE id = $1
    `, [req.params.id]);

    res.json({ message: 'Notes du jury verrouillées' });
  })
);

// TABLEAU DE BORD ADMINISTRATEUR
app.get('/api/admin/overview', authenticate, allowRoles('admin'),
  asyncHandler(async (req, res) => {
    const [users, competitions, votes] = await Promise.all([
      pool.query(`
        SELECT COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE status = 'active')::int AS active,
          COUNT(*) FILTER (WHERE status = 'suspended')::int AS suspended,
          COUNT(*) FILTER (WHERE status = 'banned')::int AS banned
        FROM users
      `),
      pool.query(`
        SELECT COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE status = 'published')::int AS published
        FROM competitions
      `),
      pool.query(`
        SELECT COUNT(*) FILTER (WHERE status = 'confirmed')::int AS confirmed_transactions,
          COALESCE(SUM(quantity) FILTER (WHERE status = 'confirmed'), 0)::bigint AS confirmed_votes,
          COALESCE(SUM(amount) FILTER (WHERE status = 'confirmed'), 0)::numeric AS confirmed_amount
        FROM vote_transactions
      `)
    ]);

    res.json({
      users: users.rows[0],
      competitions: competitions.rows[0],
      votes: votes.rows[0]
    });
  })
);

// LISTE DES UTILISATEURS
app.get('/api/admin/users', authenticate, allowRoles('admin'),
  asyncHandler(async (req, res) => {
    const result = await pool.query(`
      SELECT id, full_name, email, role, country, status, created_at
      FROM users ORDER BY created_at DESC
    `);
    res.json({ users: result.rows });
  })
);

// MODIFIER RÔLE OU STATUT
app.patch('/api/admin/users/:id', authenticate, allowRoles('admin'),
  asyncHandler(async (req, res) => {
    const roles = ['voter', 'organizer', 'admin', 'jury'];
    const statuses = ['active', 'suspended', 'banned'];
    const role = req.body.role;
    const status = req.body.status;

    if ((role !== undefined && !roles.includes(role)) ||
        (status !== undefined && !statuses.includes(status))) {
      return res.status(400).json({ error: 'Rôle ou statut invalide' });
    }

    if (String(req.user.id) === String(req.params.id) &&
        (status === 'banned' || status === 'suspended' || role !== undefined)) {
      return res.status(400).json({
        error: 'Modification de votre propre compte refusée'
      });
    }

    const result = await pool.query(`
      UPDATE users SET
        role = COALESCE($1, role),
        status = COALESCE($2, status),
        updated_at = NOW()
      WHERE id = $3
      RETURNING id, full_name, email, role, country, status
    `, [role || null, status || null, req.params.id]);

    if (!result.rows.length) {
      return res.status(404).json({ error: 'Utilisateur introuvable' });
    }

    res.json({ user: result.rows[0] });
  })
);

// LISTE ADMIN DES COMPÉTITIONS
app.get('/api/admin/competitions', authenticate, allowRoles('admin'),
  asyncHandler(async (req, res) => {
    const result = await pool.query(`
      SELECT c.*, u.full_name AS organizer_name
      FROM competitions c
      JOIN users u ON u.id = c.organizer_id
      ORDER BY c.created_at DESC
    `);
    res.json({ competitions: result.rows });
  })
);

// HISTORIQUE DES VOTES
app.get('/api/admin/votes', authenticate, allowRoles('admin'),
  asyncHandler(async (req, res) => {
    const result = await pool.query(`
      SELECT v.*, ca.name AS candidate_name,
             u.full_name AS voter_name
      FROM vote_transactions v
      JOIN candidates ca ON ca.id = v.candidate_id
      LEFT JOIN users u ON u.id = v.voter_id
      ORDER BY v.created_at DESC
      LIMIT 500
    `);
    res.json({ votes: result.rows });
  })
);

// ROUTE INCONNUE : TOUJOURS APRÈS TOUTES LES ROUTES
app.use((req, res) => {
  res.status(404).json({ error: 'Route introuvable' });
});

// GESTION DES ERREURS
app.use((error, req, res, next) => {
  console.error('VOTIFY API error:', error);
  if (res.headersSent) return next(error);
  res.status(500).json({ error: 'Erreur interne du serveur' });
});

// DÉMARRAGE
async function start() {
  await initializeDatabase();

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`VOTIFY API listening on port ${PORT}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

start().catch(error => {
  console.error('VOTIFY startup failed:', error);
  process.exit(1);
});

