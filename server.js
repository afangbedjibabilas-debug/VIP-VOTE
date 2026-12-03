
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
  }
});

app.use((error, req, res, next) => {
  console.error('VOTIFY API error:', error.message);
  res.status(500).json({ error: 'Internal server error' });
});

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
               
