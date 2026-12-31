'use strict';

require('dotenv').config();

const express = require('express');
const crypto = require('crypto');
const cors = require('cors');
const helmet = require('helmet');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { Pool } = require('pg');

// Nodemailer est facultatif tant que l'envoi Gmail n'est pas configuré.
let nodemailer = null;
try {
  nodemailer = require('nodemailer');
} catch {
  console.warn('Nodemailer absent : les e-mails VOTIFY resteront désactivés.');
}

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
app.use(express.json({
  limit: '8mb',
  verify: (req, res, buf) => {
    req.rawBody = buf.toString('utf8');
  }
}));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false
});
// WEBHOOK SASPAY : CONFIRMATION AUTOMATIQUE ET SÉCURISÉE DES VOTES
const asyncHandler = fn => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/*
 * SASPAY envoie l'identifiant de transaction (data.id) et sa référence
 * (data.reference). L'identifiant de session checkout enregistré à la
 * création peut être différent. Si les métadonnées ne sont pas renvoyées,
 * on rapproche la notification en vérifiant les sessions checkout pending
 * auprès de SASPAY. On ne crédite jamais un vote sur une simple ressemblance
 * de montant, d'e-mail ou d'heure.
 */
async function findVoteFromSaspayWebhook(data) {
  const metadata = data.metadata || data.meta_data || {};
  const rawVoteId = metadata.vote_id ?? metadata.VOTE_ID ??
    metadata.voteId ?? metadata.vote?.id;
  if (rawVoteId != null && /^\d+$/.test(String(rawVoteId))) {
    const result = await pool.query(
      `SELECT id FROM vote_transactions WHERE id = $1 LIMIT 1`,
      [String(rawVoteId)]
    );
    if (result.rows.length) return result.rows[0].id;
  }

  const ids = [data.id, data.reference]
    .filter(value => value !== undefined && value !== null && String(value).trim())
    .map(value => String(value).trim());

  if (ids.length) {
    const direct = await pool.query(`
      SELECT id
      FROM vote_transactions
      WHERE provider_transaction_id = ANY($1::text[])
         OR provider_reference = ANY($1::text[])
      ORDER BY created_at DESC
      LIMIT 1
    `, [ids]);
    if (direct.rows.length) return direct.rows[0].id;
  }

  // Rapprochement sûr via l'endpoint officiel de statut de session checkout.
  const apiKey = process.env.SASPAY_API_KEY;
  if (!apiKey) return null;

  const baseUrl = (
    process.env.SASPAY_BASE_URL || 'https://api.saspay.me/api/v1'
  ).replace(/\/+$/, '');

  const pending = await pool.query(`
    SELECT id, provider_reference
    FROM vote_transactions
    WHERE status = 'pending'
      AND payment_provider = 'SASPAY'
      AND provider_reference IS NOT NULL
      AND created_at >= NOW() - INTERVAL '48 hours'
    ORDER BY created_at DESC
    LIMIT 20
  `);

  const checks = await Promise.allSettled(pending.rows.map(async candidate => {
    const response = await fetch(
      `${baseUrl}/checkout-sessions/${encodeURIComponent(candidate.provider_reference)}/status/`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: 'application/json'
        },
        signal: AbortSignal.timeout(8000)
      }
    );
    if (!response.ok) return null;

    const payload = await response.json();
    const session = payload.data || payload;
    const transactionId = String(session.transaction_id || '');
    const transactionReference = String(session.transaction_reference || '');

    if (
      (data.id && transactionId === String(data.id)) ||
      (data.reference && transactionReference === String(data.reference))
    ) {
      return candidate.id;
    }
    return null;
  }));

  for (const check of checks) {
    if (check.status === 'fulfilled' && check.value) return check.value;
    if (check.status === 'rejected') {
      console.warn('VOTIFY : rapprochement SASPAY impossible :', check.reason?.message);
    }
  }

  return null;
}

// OUTILS MONERAILS : taux XOF/GNF et confirmation sécurisée des encaissements
async function getXofToGnfRate() {
  const response = await fetch('https://open-rates.currencyfreaks.com/rates?base=USD', {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error(`Service de change indisponible (HTTP ${response.status})`);
  const payload = await response.json();
  const xof = Number(payload?.rates?.XOF);
  const gnf = Number(payload?.rates?.GNF);
  const rate = gnf / xof;
  if (!Number.isFinite(rate) || rate <= 0 || !payload?.date) {
    throw new Error('Taux XOF/GNF absent ou invalide');
  }
  return { rate, date: payload.date, source: 'CurrencyFreaks Open Rates' };
}

function verifyMonerailsSignature(rawBody, header, secret) {
  if (!rawBody || !header || !secret) return false;
  let timestamp = '';
  const signatures = [];
  for (const item of String(header).split(',')) {
    const i = item.indexOf('=');
    if (i <= 0) continue;
    const key = item.slice(0, i).trim();
    const value = item.slice(i + 1).trim();
    if (key === 't') timestamp = value;
    if (key === 'v1') signatures.push(value);
  }
  if (!/^\d+$/.test(timestamp) || !signatures.length ||
      Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp)) > 300) return false;
  const expected = crypto.createHmac('sha256', secret)
    .update(`${timestamp}.`).update(rawBody).digest();
  return signatures.some(signature => {
    if (!/^[a-f0-9]{64}$/i.test(signature)) return false;
    const received = Buffer.from(signature, 'hex');
    return received.length === expected.length && crypto.timingSafeEqual(received, expected);
  });
}

function redactMonerailsResponse(value, keyName = '') {
  const sensitive = /phone|mobile|email|name|customer|token|secret|authorization|api.?key|account|msisdn/i;
  if (sensitive.test(keyName)) return '[REDACTED]';
  if (Array.isArray(value)) return value.map(item => redactMonerailsResponse(item));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) =>
      [key, redactMonerailsResponse(item, key)]));
  }
  if (typeof value === 'string') return value.slice(0, 1000);
  return value;
}

app.get('/api/payments/monerails/operators', asyncHandler(async (req, res) => {
  const key = process.env.MONERAILS_API_KEY;
  if (!key) return res.status(503).json({ error: 'Monerails n’est pas encore configuré.' });
  const country = String(req.query.country || 'GN').toUpperCase();
  const currency = String(req.query.currency || (country === 'GN' ? 'GNF' : country === 'CF' || country === 'TD' ? 'XAF' : 'XOF')).toUpperCase();
  const allowed = { GN: 'GNF' };
  if (allowed[country] !== currency) return res.status(400).json({ error: 'Pays ou devise Monerails non pris en charge.' });
  const response = await fetch(`https://api.monerails.com/v1/operators?currency=${encodeURIComponent(currency)}&country=${encodeURIComponent(country)}`, {
    headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' },
    signal: AbortSignal.timeout(10000)
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) return res.status(502).json({ error: payload?.error?.message || payload?.message || 'Impossible de charger les opérateurs Monerails.' });
  const operators = Array.isArray(payload.data) ? payload.data : (Array.isArray(payload.operators) ? payload.operators : []);
  res.json({ operators: operators.filter(op => op && op.code).map(op => {
    const name = String(op.name || op.code);
    const rawCode = String(op.code).trim().toUpperCase();

    // Monerails utilise ORANGE pour Orange Money et MTN pour MTN MoMo.
    // Le libellé renvoyé par l'API est prioritaire pour éviter qu'une
    // option affichée « Orange Money » transmette par erreur le code MTN.
    const normalizedName = name.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toUpperCase();
    let code = rawCode;
    if (normalizedName.includes('ORANGE')) code = 'ORANGE';
    else if (normalizedName.includes('MTN')) code = 'MTN';

    if (code !== rawCode) {
      console.warn('[MONERAILS OPERATORS] Code harmonisé depuis le libellé', {
        rawCode, normalizedCode: code, operatorName: name
      });
    }

    return {
      code,
      name,
      authorization: Array.isArray(op.authorization) ? op.authorization : [],
      ussd_code: op.ussd_code || null
    };
  }) });
}));

// Autorisation OTP Monerails : le paiement reste en attente jusqu'au webhook final.
app.post('/api/payments/monerails/:voteId/authorize', asyncHandler(async (req, res) => {
  const voteId = String(req.params.voteId || '');
  const otp = String(req.body?.otp || '').trim();
  console.info('[MONERAILS OTP] Requête reçue', { voteId, hasOtp: Boolean(otp), otpLength: otp.length });

  if (!/^\d+$/.test(voteId) || !/^\d{4,8}$/.test(otp)) {
    console.warn('[MONERAILS OTP] Paramètres invalides', { voteId, otpLength: otp.length });
    return res.status(400).json({ error: 'Identifiant ou code de validation invalide (4 à 8 chiffres).' });
  }
  const apiKey = process.env.MONERAILS_API_KEY;
  if (!apiKey) {
    console.error('[MONERAILS OTP] MONERAILS_API_KEY manquante');
    return res.status(503).json({ error: 'Monerails n’est pas configuré sur le serveur.' });
  }
  const found = await pool.query(
    `SELECT id, provider_reference, status FROM vote_transactions WHERE id=$1 AND payment_provider='MONERAILS'`,
    [voteId]
  );
  if (!found.rows.length || !found.rows[0].provider_reference) {
    console.warn('[MONERAILS OTP] Paiement introuvable', { voteId });
    return res.status(404).json({ error: 'Demande de paiement introuvable. Recommencez le vote.' });
  }
  if (found.rows[0].status !== 'pending') {
    console.warn('[MONERAILS OTP] Paiement non pending', { voteId, status: found.rows[0].status });
    return res.status(409).json({ error: 'Cette demande n’est plus en attente. Recommencez le vote si nécessaire.' });
  }

  const baseUrl = (process.env.MONERAILS_BASE_URL || 'https://api.monerails.com/v1').replace(/\/+$/, '');
  const authorizeUrl = `${baseUrl}/collections/${encodeURIComponent(found.rows[0].provider_reference)}/authorize`;
  let response;
  let responseText = '';
  try {
    response = await fetch(authorizeUrl, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ otp }),
      signal: AbortSignal.timeout(30000)
    });
    responseText = await response.text();
  } catch (error) {
    console.error('[MONERAILS OTP] Échec réseau vers Monerails', { voteId, error: error.message });
    return res.status(502).json({ error: 'Le serveur Votify n’a pas réussi à joindre Monerails. Réessayez.' });
  }

  let payload = {};
  try { payload = responseText ? JSON.parse(responseText) : {}; }
  catch (_) { payload = { response_text: responseText.slice(0, 500) }; }

  console.info('[MONERAILS OTP] Réponse Monerails', {
    voteId,
    httpStatus: response.status,
    response: redactMonerailsResponse(payload)
  });

  if (!response.ok) {
    const providerError = payload?.error || {};
    const providerMessage = providerError.message || payload?.message ||
      (response.status === 402 ? 'Code OTP incorrect ou expiré.' : 'Monerails a refusé la validation.');
    const providerCode = providerError.code || payload?.code || '';
    const statusCode = response.status === 402 || response.status === 400 ? 400 :
      response.status === 409 ? 409 : 502;
    return res.status(statusCode).json({
      error: providerCode ? `${providerCode} : ${providerMessage}` : providerMessage
    });
  }

  const collection = payload.data || payload;
  // HTTP 200 signifie que Monerails a accepté la requête d'autorisation,
  // pas nécessairement que le paiement est définitivement confirmé.
  const collectionStatus = String(collection.status || 'processing').toLowerCase();
  if (['failed', 'expired', 'cancelled', 'canceled'].includes(collectionStatus)) {
    const isExpired = collectionStatus === 'expired';
    return res.status(400).json({
      error: isExpired
        ? 'Ce code de vérification a expiré. Veuillez demander un nouveau code.'
        : 'Code de vérification invalide. Veuillez vérifier le code reçu et réessayer.'
    });
  }

  return res.json({
    message: 'Votre demande de validation a été transmise. Nous attendons la confirmation de votre opérateur.',
    status: collectionStatus,
    payment_confirmed: false
  });
}));

app.get('/api/payments/gnf-quote', asyncHandler(async (req, res) => {
  const amountXof = Number(req.query.amount);
  if (!Number.isFinite(amountXof) || amountXof <= 0 || amountXof > 100000000) {
    return res.status(400).json({ error: 'Montant FCFA invalide.' });
  }
  const quote = await getXofToGnfRate();
  res.json({ amount_xof: amountXof, amount_gnf: Math.ceil(amountXof * quote.rate),
    rate: quote.rate, rate_date: quote.date, source: quote.source, currency: 'GNF' });
}));

// SEBPAY : vérification de signature et contrôle du statut via l'API officielle.
function verifySebpaySignature(rawBody, header, secret) {
  if (!rawBody || !header || !secret) return false;
  const parts = Object.fromEntries(String(header).split(',').map(part => {
    const index = part.indexOf('=');
    return index > 0 ? [part.slice(0, index).trim(), part.slice(index + 1).trim()] : ['', ''];
  }).filter(([key, value]) => key && value));
  const timestamp = parts.t;
  const signature = parts.v1;
  if (!/^\d+$/.test(timestamp || '') || !/^[a-f0-9]{64}$/i.test(signature || '')) return false;
  if (Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp)) > 300) return false;
  const expected = crypto.createHmac('sha256', secret)
    .update(`${timestamp}.${rawBody}`).digest('hex');
  const receivedBuffer = Buffer.from(signature, 'hex');
  const expectedBuffer = Buffer.from(expected, 'hex');
  return receivedBuffer.length === expectedBuffer.length &&
    crypto.timingSafeEqual(receivedBuffer, expectedBuffer);
}

async function getSebpayCheckoutSession(identifier) {
  const publicKey = process.env.SEBPAY_PUBLIC_KEY;
  const secretKey = process.env.SEBPAY_SECRET_KEY;
  if (!publicKey || !secretKey) throw new Error('Clés SebPay manquantes');
  const baseUrl = (process.env.SEBPAY_BASE_URL || 'https://newapi.sebpay.bj/api/v1').replace(/\/+$/, '');
  const response = await fetch(`${baseUrl}/checkout/sessions/${encodeURIComponent(String(identifier))}`, {
    method: 'GET',
    headers: { 'X-Public-Key': publicKey, 'X-Secret-Key': secretKey, Accept: 'application/json' },
    signal: AbortSignal.timeout(15000)
  });
  const raw = await response.text();
  let payload = {};
  try { payload = raw ? JSON.parse(raw) : {}; } catch (_) { throw new Error('Réponse SebPay illisible'); }
  if (!response.ok) throw new Error(`Vérification SebPay impossible (HTTP ${response.status})`);
  return payload.data || payload;
}

async function applyMonerailsCollection(collection, expectedVoteId = null) {
  if (!collection?.id) {
    return { ok: false, httpStatus: 400, error: 'Encaissement Monerails incomplet.' };
  }

  const clientReference = String(collection.client_reference || '').trim();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(`
      SELECT id, quantity, charged_amount, charged_currency, status, provider_reference
      FROM vote_transactions
      WHERE payment_provider = 'MONERAILS' AND provider_reference = $1
      FOR UPDATE
    `, [String(collection.id)]);

    if (!result.rows.length) {
      await client.query('ROLLBACK');
      return { ok: false, httpStatus: 404, error: 'Vote Monerails introuvable.' };
    }

    const vote = result.rows[0];
    const expectedReference = `votify_vote_${vote.id}`;
    if ((expectedVoteId && String(vote.id) !== String(expectedVoteId)) ||
        (clientReference && clientReference !== expectedReference)) {
      await client.query('ROLLBACK');
      console.error('Correspondance Monerails incohérente', {
        voteId: vote.id,
        expectedVoteId: expectedVoteId || null,
        clientReference,
        expectedReference,
        collectionId: String(collection.id)
      });
      return { ok: false, httpStatus: 409, error: 'La référence client Monerails ne correspond pas à cette transaction VOTIFY.' };
    }

    const providerStatus = String(collection.status || '').toLowerCase();
    if (vote.status === 'confirmed') {
      await client.query('COMMIT');
      return { ok: true, status: 'succeeded', payment_confirmed: true, already_confirmed: true, vote_id: vote.id, quantity: vote.quantity };
    }

    if (providerStatus === 'succeeded') {
      const grossAmount = Number(collection.amount);
      const fee = Number(collection.fee);
      const netAmount = Number(collection.net);
      const expectedNet = Number(vote.charged_amount);
      const currency = String(collection.currency || '').toUpperCase();

      // Monerails expose amount (montant brut), fee (frais) et net
      // (montant réellement crédité). VOTIFY demande le montant net attendu.
      // Sur un encaissement réussi, les trois valeurs doivent être présentes.
      if (currency !== String(vote.charged_currency || '').toUpperCase() ||
          !Number.isSafeInteger(grossAmount) || grossAmount <= 0 ||
          !Number.isSafeInteger(fee) || fee < 0 ||
          !Number.isSafeInteger(netAmount) || netAmount <= 0 ||
          grossAmount - fee !== netAmount ||
          !Number.isSafeInteger(expectedNet) || netAmount !== expectedNet ||
          !['GNF', 'XAF', 'XOF'].includes(String(vote.charged_currency || '').toUpperCase())) {
        await client.query('ROLLBACK');
        console.error('Paiement Monerails non conforme', {
          voteId: vote.id, grossAmount, fee, netAmount, expectedNet, currency
        });
        return { ok: false, httpStatus: 400, error: 'Montant net ou devise du paiement Monerails non conforme.' };
      }

      const update = await client.query(`
        UPDATE vote_transactions
        SET status = 'confirmed',
            confirmed_at = COALESCE(confirmed_at, NOW()),
            provider_transaction_id = $2,
            net_amount = $3,
            charged_currency = $4
        WHERE id = $1 AND status = 'pending'
        RETURNING id, quantity
      `, [vote.id, String(collection.id), netAmount, currency]);

      if (!update.rows.length) {
        await client.query('COMMIT');
        return { ok: true, status: 'succeeded', payment_confirmed: true, already_confirmed: true, vote_id: vote.id, quantity: vote.quantity };
      }
      await client.query('COMMIT');
      console.log(`Vote Monerails confirmé : transaction ${vote.id}, ${vote.quantity} voix, net ${netAmount} ${currency}`);
      return { ok: true, status: 'succeeded', payment_confirmed: true, vote_id: vote.id, quantity: vote.quantity };
    }

    if (providerStatus === 'failed' || providerStatus === 'expired') {
      await client.query(`
        UPDATE vote_transactions
        SET status = 'failed', provider_transaction_id = $2
        WHERE id = $1 AND status = 'pending'
      `, [vote.id, String(collection.id)]);
      await client.query('COMMIT');
      return { ok: true, status: providerStatus, payment_confirmed: false, vote_id: vote.id, quantity: vote.quantity };
    }

    await client.query('COMMIT');
    return { ok: true, status: providerStatus || 'processing', payment_confirmed: false, vote_id: vote.id, quantity: vote.quantity };
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

// Vérification du statut appelée par l'interface après la saisie OTP.
// La confirmation est toujours vérifiée auprès de Monerails avant de créditer les votes.
app.get('/api/payments/monerails/:voteId/status', asyncHandler(async (req, res) => {
  const voteId = String(req.params.voteId || '');
  if (!/^\d+$/.test(voteId)) return res.status(400).json({ error: 'Identifiant de vote invalide.' });
  const apiKey = process.env.MONERAILS_API_KEY;
  if (!apiKey) return res.status(503).json({ error: 'Monerails n’est pas configuré sur le serveur.' });

  const voteResult = await pool.query(`
    SELECT id, provider_reference, status
    FROM vote_transactions
    WHERE id = $1 AND payment_provider = 'MONERAILS'
  `, [voteId]);
  if (!voteResult.rows.length || !voteResult.rows[0].provider_reference) {
    return res.status(404).json({ error: 'Demande de paiement Monerails introuvable.' });
  }
  if (voteResult.rows[0].status === 'confirmed') {
    return res.json({ status: 'succeeded', payment_confirmed: true, vote_id: voteId, message: 'Paiement confirmé. Vos votes sont enregistrés.' });
  }
  if (voteResult.rows[0].status === 'failed' || voteResult.rows[0].status === 'refunded') {
    return res.json({ status: 'failed', payment_confirmed: false, vote_id: voteId, message: 'Le paiement n’a pas été confirmé. Aucun vote n’a été ajouté.' });
  }

  const baseUrl = (process.env.MONERAILS_BASE_URL || 'https://api.monerails.com/v1').replace(/\/+$/, '');
  const response = await fetch(`${baseUrl}/collections/${encodeURIComponent(voteResult.rows[0].provider_reference)}`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json' },
    signal: AbortSignal.timeout(15000)
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error('[MONERAILS STATUS] Consultation impossible', { voteId, httpStatus: response.status, providerMessage: payload?.error?.message || payload?.message || null });
    return res.status(502).json({ error: 'Impossible de vérifier le statut auprès de Monerails.' });
  }

  const collection = payload.data || payload;
  const outcome = await applyMonerailsCollection(collection, voteId);
  if (!outcome.ok) return res.status(outcome.httpStatus || 400).json({ error: outcome.error });
  return res.json({
    status: outcome.status,
    payment_confirmed: outcome.payment_confirmed,
    vote_id: outcome.vote_id,
    quantity: outcome.quantity,
    message: outcome.payment_confirmed
      ? 'Paiement confirmé. Vos votes sont enregistrés.'
      : outcome.status === 'failed' || outcome.status === 'expired'
        ? 'Le paiement a échoué ou expiré. Aucun vote n’a été ajouté.'
        : 'Votre paiement est toujours en cours de vérification par Monerails.'
  });
}));

app.post('/api/webhooks/monerails', asyncHandler(async (req, res) => {
  const secret = process.env.MONERAILS_WEBHOOK_SECRET;
  if (!secret) return res.status(503).json({ error: 'Webhook Monerails non configuré.' });
  if (!verifyMonerailsSignature(req.rawBody, req.get('Monerail-Signature'), secret)) {
    return res.status(401).json({ error: 'Signature Monerails invalide ou expirée.' });
  }

  const event = req.body || {};
  const type = String(event.type || req.get('Monerail-Event-Type') || '');
  const collection = event?.data?.object;
  if (!event.id || !collection?.id) return res.status(400).json({ error: 'Événement Monerails incomplet.' });
  if (!['collection.succeeded', 'collection.failed', 'collection.expired'].includes(type)) {
    return res.status(200).json({ received: true, ignored: true });
  }

  const outcome = await applyMonerailsCollection(collection);
  if (!outcome.ok) return res.status(outcome.httpStatus || 400).json({ error: outcome.error });
  return res.status(200).json({
    received: true,
    confirmed: outcome.payment_confirmed,
    failed: outcome.status === 'failed' || outcome.status === 'expired',
    status: outcome.status,
    vote_id: outcome.vote_id,
    quantity: outcome.quantity
  });
}));

// WEBHOOK SEBPAY : signature HMAC puis vérification du checkout auprès de SebPay.
app.post('/api/webhooks/sebpay', asyncHandler(async (req, res) => {
  const webhookSecret = process.env.SEBPAY_WEBHOOK_SECRET;
  if (!webhookSecret) return res.status(503).json({ error: 'Webhook SebPay non configuré.' });
  const signature = req.get('X-SebPay-Webhook-Signature') || '';
  if (!verifySebpaySignature(req.rawBody, signature, webhookSecret)) {
    return res.status(401).json({ error: 'Signature SebPay invalide ou expirée.' });
  }

  const event = req.body || {};
  const eventId = String(event.event_id || '');
  const externalReference = String(event.external_reference || '');
  const transactionId = String(event.transaction_id || '');
  if (!eventId || (!externalReference && !transactionId)) {
    return res.status(400).json({ error: 'Notification SebPay incomplète.' });
  }

  const found = await pool.query(`
    SELECT id FROM vote_transactions
    WHERE payment_provider='SEBPAY'
      AND (provider_reference=$1 OR provider_transaction_id=$2)
    ORDER BY created_at DESC LIMIT 1
  `, [externalReference || '__none__', transactionId || '__none__']);
  if (!found.rows.length) return res.status(503).json({ error: 'Vote SebPay introuvable, nouvelle tentative requise.' });

  // Ne jamais se fier au seul statut du webhook : interroger le checkout chez SebPay.
  const sessionLookup = externalReference || transactionId;
  const session = await getSebpayCheckoutSession(sessionLookup);
  const transactionStatus = String(session.transaction_status || session.status || '').toLowerCase();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const voteResult = await client.query(`
      SELECT id, quantity, amount, currency, status, provider_reference
      FROM vote_transactions WHERE id=$1 FOR UPDATE
    `, [found.rows[0].id]);
    if (!voteResult.rows.length) {
      await client.query('ROLLBACK');
      return res.status(503).json({ error: 'Vote SebPay introuvable.' });
    }
    const vote = voteResult.rows[0];
    const eventInsert = await client.query(`
      INSERT INTO sebpay_webhook_events (event_id, received_at)
      VALUES ($1, NOW()) ON CONFLICT (event_id) DO NOTHING RETURNING event_id
    `, [eventId]);
    if (!eventInsert.rows.length) {
      await client.query('COMMIT');
      return res.status(200).json({ received: true, duplicate_event: true });
    }
    if (vote.status === 'confirmed') {
      await client.query('COMMIT');
      return res.status(200).json({ received: true, already_confirmed: true, vote_id: vote.id });
    }
    if (vote.status !== 'pending') {
      await client.query('COMMIT');
      return res.status(200).json({ received: true, ignored: true, vote_id: vote.id });
    }

    if (transactionStatus === 'approved') {
      const paidAmount = Number(session.amount ?? event.amount);
      const paidCurrency = String(session.currency || event.currency || '').toUpperCase();
      if (!Number.isFinite(paidAmount) || Math.abs(paidAmount - Number(vote.amount)) > 0.001 ||
          paidCurrency !== String(vote.currency).toUpperCase()) {
        await client.query('ROLLBACK');
        console.error('Montant/devise SebPay non conforme', { voteId: vote.id, paidAmount, paidCurrency });
        return res.status(400).json({ error: 'Montant ou devise SebPay non conforme.' });
      }
      await client.query(`
        UPDATE vote_transactions SET status='confirmed', confirmed_at=COALESCE(confirmed_at,NOW()),
          provider_transaction_id=COALESCE(NULLIF($2,''),provider_transaction_id),
          charged_amount=$3, charged_currency=$4, net_amount=$3
        WHERE id=$1 AND status='pending'
      `, [vote.id, transactionId, paidAmount, paidCurrency]);
      await client.query('COMMIT');
      return res.status(200).json({ received: true, confirmed: true, vote_id: vote.id, quantity: vote.quantity });
    }
    if (transactionStatus === 'rejected') {
      await client.query(`UPDATE vote_transactions SET status='failed', provider_transaction_id=COALESCE(NULLIF($2,''),provider_transaction_id) WHERE id=$1 AND status='pending'`, [vote.id, transactionId]);
      await client.query('COMMIT');
      return res.status(200).json({ received: true, failed: true, vote_id: vote.id });
    }
    await client.query('COMMIT');
    return res.status(200).json({ received: true, pending: true, vote_id: vote.id });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally { client.release(); }
}));

// Vérification de disponibilité du webhook SASPAY
app.get('/api/webhooks/saspay', (req, res) => {
  return res.status(200).json({
    ok: true,
    service: 'VOTIFY',
    endpoint: 'SASPAY webhook',
    method: 'POST'
  });
});

app.post('/api/webhooks/saspay', asyncHandler(async (req, res) => {
  const secret = process.env.SASPAY_WEBHOOK_SECRET;
  if (!secret) {
    console.error('SASPAY_WEBHOOK_SECRET manquant');
    return res.status(503).json({ error: 'Webhook non configuré' });
  }

  const signature = req.get('X-Webhook-Signature') || '';
  const timestamp = req.get('X-Webhook-Timestamp') || '';
  const headerEvent = req.get('X-Webhook-Event') || '';
  const rawBody = req.rawBody;

  if (!rawBody || !/^\d+$/.test(timestamp) ||
      !/^[a-f0-9]{64}$/i.test(signature)) {
    return res.status(400).json({ error: 'En-têtes webhook invalides' });
  }

  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - Number(timestamp)) > 300) {
    return res.status(401).json({ error: 'Webhook expiré' });
  }

  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${timestamp}.${rawBody}`)
    .digest('hex');

  const receivedBuffer = Buffer.from(signature.toLowerCase(), 'hex');
  const expectedBuffer = Buffer.from(expected, 'hex');

  if (
    receivedBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(receivedBuffer, expectedBuffer)
  ) {
    return res.status(401).json({ error: 'Signature invalide' });
  }

  const event = req.body?.event;
  const data = req.body?.data;

  if (!event || event !== headerEvent || !data || typeof data !== 'object') {
    return res.status(400).json({ error: 'Événement invalide' });
  }

  if (event === 'webhook.test') {
    return res.status(200).json({ received: true, test: true });
  }

  if (![
    'transaction.success',
    'transaction.failed',
    'transaction.cancelled'
  ].includes(event)) {
    return res.status(200).json({ received: true, ignored: true });
  }

  if (data.type && String(data.type).toUpperCase() !== 'PAIEMENT') {
    return res.status(200).json({ received: true, ignored: true });
  }

  const providerId = data.id == null ? '' : String(data.id);
  const providerReference = data.reference == null ? '' : String(data.reference);
  const metadata = data.metadata || data.meta_data || {};
  const rawCandidateId = metadata.candidate_id ?? metadata.CANDIDATE_ID;
  const rawCompetitionId = metadata.competition_id ?? metadata.COMPETITION_ID;
  const candidateId = rawCandidateId == null ? '' : String(rawCandidateId);
  const competitionId = rawCompetitionId == null ? '' : String(rawCompetitionId);

  if (
    (candidateId && !/^\d+$/.test(candidateId)) ||
    (competitionId && !/^\d+$/.test(competitionId))
  ) {
    return res.status(400).json({ error: 'Métadonnées de vote invalides' });
  }

  if (!providerId && !providerReference && metadata.vote_id == null &&
      metadata.VOTE_ID == null && metadata.voteId == null) {
    return res.status(400).json({ error: 'Référence de transaction absente' });
  }

  const matchedVoteId = await findVoteFromSaspayWebhook(data);
  if (!matchedVoteId) {
    console.error('Vote introuvable pour notification SASPAY', {
      providerId,
      providerReference,
      event,
      metadataKeys: Object.keys(metadata || {})
    });
    // 503 demande à SASPAY de réessayer au lieu de perdre la notification.
    return res.status(503).json({
      error: 'Vote correspondant introuvable : nouvelle tentative nécessaire'
    });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const voteResult = await client.query(`
      SELECT id, candidate_id, competition_id, quantity,
             amount, currency, status
      FROM vote_transactions
      WHERE id = $1
      FOR UPDATE
    `, [matchedVoteId]);

    if (!voteResult.rows.length) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Vote correspondant introuvable' });
    }

    const vote = voteResult.rows[0];

    if (
      (candidateId && String(vote.candidate_id) !== candidateId) ||
      (competitionId && String(vote.competition_id) !== competitionId)
    ) {
      await client.query('ROLLBACK');
      console.error('Métadonnées SASPAY non conformes', {
        voteId: vote.id, candidateId, competitionId
      });
      return res.status(400).json({
        error: 'Les identifiants du vote ne correspondent pas'
      });
    }

    if (vote.status === 'confirmed') {
      // Une notification répétée ne doit jamais recompter le vote.
      await client.query('COMMIT');
      return res.status(200).json({
        received: true,
        already_confirmed: true,
        vote_id: vote.id
      });
    }

    if (vote.status !== 'pending') {
      await client.query('ROLLBACK');
      return res.status(200).json({
        received: true,
        ignored: true,
        reason: 'Transaction déjà terminée',
        vote_id: vote.id
      });
    }

    if (event === 'transaction.success') {
      const paidAmount = Number(data.amount);
      const paidCurrency = String(data.currency || '').toUpperCase();
      const providerStatus = String(data.status || '').toUpperCase();

      /*
       * SASPAY peut convertir le montant de la devise de la compétition
       * vers la devise locale du payeur (ex. XOF vers CDF, NGN, GHS...).
       * On ne compare donc PAS data.amount/data.currency à vote.amount/vote.currency.
       * Le webhook est déjà authentifié par signature HMAC et le vote est
       * retrouvé par son vote_id / sa référence SASPAY.
       */
      if (
        providerStatus !== 'SUCCESS' ||
        !Number.isFinite(paidAmount) ||
        paidAmount <= 0 ||
        !/^[A-Z]{3}$/.test(paidCurrency)
      ) {
        await client.query('ROLLBACK');
        console.error('Confirmation SASPAY invalide', {
          voteId: vote.id,
          providerStatus,
          paidAmount: data.amount,
          paidCurrency
        });
        return res.status(400).json({ error: 'Confirmation de paiement invalide' });
      }

      const chargedAmount = Number(data.charged ?? data.amount);
      const netAmount = Number(data.net_amount ?? data.amount);
      const safeCharged = Number.isFinite(chargedAmount) && chargedAmount >= 0
        ? chargedAmount : paidAmount;
      const safeNet = Number.isFinite(netAmount) && netAmount >= 0
        ? netAmount : paidAmount;

      const update = await client.query(`
        UPDATE vote_transactions
        SET status = 'confirmed',
            confirmed_at = COALESCE(confirmed_at, NOW()),
            provider_transaction_id = COALESCE(NULLIF($2, ''), provider_transaction_id),
            charged_amount = $3,
            net_amount = $4,
            charged_currency = $5
        WHERE id = $1 AND status = 'pending'
        RETURNING id, candidate_id, competition_id, quantity
      `, [vote.id, providerId, safeCharged, safeNet, paidCurrency]);

      if (!update.rows.length) {
        await client.query('ROLLBACK');
        return res.status(409).json({ error: 'Vote déjà traité' });
      }

      await client.query('COMMIT');
      console.log(`Vote confirmé : transaction ${vote.id}, ${vote.quantity} voix`);

      return res.status(200).json({
        received: true,
        confirmed: true,
        vote_id: vote.id,
        candidate_id: vote.candidate_id,
        competition_id: vote.competition_id,
        quantity: vote.quantity
      });
    }

    await client.query(`
      UPDATE vote_transactions
      SET status = 'failed',
          provider_transaction_id = COALESCE(NULLIF($2, ''), provider_transaction_id)
      WHERE id = $1 AND status = 'pending'
    `, [vote.id, providerId]);

    await client.query('COMMIT');
    return res.status(200).json({
      received: true,
      failed: true,
      vote_id: vote.id
    });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}));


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

    ALTER TABLE users
      ADD COLUMN IF NOT EXISTS can_manage_jury_points BOOLEAN NOT NULL DEFAULT FALSE;

    CREATE TABLE IF NOT EXISTS jury_access_history (
      id BIGSERIAL PRIMARY KEY,
      organizer_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      admin_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
      enabled BOOLEAN NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS user_services (
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      service VARCHAR(30) NOT NULL CHECK (service IN ('vote','billetterie','gofundme')),
      enabled BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, service)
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

    ALTER TABLE categories
      ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'active'
      CHECK (status IN ('active','paused'));
    ALTER TABLE competitions
      ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT FALSE;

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

    CREATE TABLE IF NOT EXISTS organizer_withdrawals (
      id BIGSERIAL PRIMARY KEY,
      organizer_id BIGINT NOT NULL REFERENCES users(id),
      amount NUMERIC(18,2) NOT NULL CHECK (amount >= 3000),
      currency VARCHAR(10) NOT NULL,
      phone VARCHAR(40) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending','approved','rejected')),
      admin_note TEXT,
      reviewed_by BIGINT REFERENCES users(id),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      reviewed_at TIMESTAMPTZ
    );

    CREATE TABLE IF NOT EXISTS user_notifications (
      id BIGSERIAL PRIMARY KEY,
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type VARCHAR(40) NOT NULL,
      title VARCHAR(180) NOT NULL,
      message TEXT NOT NULL,
      metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_user_notifications_user_date
      ON user_notifications(user_id, created_at DESC);

    CREATE INDEX IF NOT EXISTS idx_withdrawals_organizer_status
      ON organizer_withdrawals(organizer_id, status);
    CREATE INDEX IF NOT EXISTS idx_withdrawals_status_date
      ON organizer_withdrawals(status, created_at);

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

  // Migration du service historique GoFarming vers GoFundMe.
  // Les comptes existants conservent ainsi leur service sélectionné.
  await pool.query(`
    ALTER TABLE user_services DROP CONSTRAINT IF EXISTS user_services_service_check;
    DELETE FROM user_services old
    WHERE old.service = 'gofarming'
      AND EXISTS (
        SELECT 1 FROM user_services current
        WHERE current.user_id = old.user_id AND current.service = 'gofundme'
      );
    UPDATE user_services SET service = 'gofundme' WHERE service = 'gofarming';
    ALTER TABLE user_services
      ADD CONSTRAINT user_services_service_check
      CHECK (service IN ('vote','billetterie','gofundme'));
  `);

  await pool.query(`
    ALTER TABLE competitions
      ADD COLUMN IF NOT EXISTS vote_price NUMERIC(18,2) NOT NULL DEFAULT 100,
      ADD COLUMN IF NOT EXISTS currency VARCHAR(10) NOT NULL DEFAULT 'XOF',
      ADD COLUMN IF NOT EXISTS jury_enabled BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS jury_during BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS jury_after BOOLEAN NOT NULL DEFAULT TRUE,
      ADD COLUMN IF NOT EXISTS jury_public BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS jury_locked BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS cover_image TEXT;

    ALTER TABLE vote_transactions
  ADD COLUMN IF NOT EXISTS competition_id BIGINT
    REFERENCES competitions(id),
  ADD COLUMN IF NOT EXISTS confirmed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS voter_name VARCHAR(120),
  ADD COLUMN IF NOT EXISTS voter_email VARCHAR(254),
  ADD COLUMN IF NOT EXISTS provider_transaction_id VARCHAR(255),
  ADD COLUMN IF NOT EXISTS charged_amount NUMERIC(18,2),
  ADD COLUMN IF NOT EXISTS net_amount NUMERIC(18,2),
  ADD COLUMN IF NOT EXISTS charged_currency VARCHAR(10),
  ADD COLUMN IF NOT EXISTS payment_country VARCHAR(2),
  ADD COLUMN IF NOT EXISTS payer_phone VARCHAR(40),
  ADD COLUMN IF NOT EXISTS payment_operator VARCHAR(80),
  ADD COLUMN IF NOT EXISTS fx_rate NUMERIC(24,10),
  ADD COLUMN IF NOT EXISTS fx_rate_source VARCHAR(80),
  ADD COLUMN IF NOT EXISTS fx_rate_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS notify_token VARCHAR(255);

    CREATE TABLE IF NOT EXISTS sebpay_webhook_events (
      event_id VARCHAR(255) PRIMARY KEY,
      received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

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

    CREATE TABLE IF NOT EXISTS organizer_jury_points (
      candidate_id BIGINT PRIMARY KEY REFERENCES candidates(id) ON DELETE CASCADE,
      points NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (points >= 0),
      updated_by BIGINT REFERENCES users(id),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Modules autonomes GoFundMe et Billetterie : aucune table de vote n'est modifiée.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS fundraising_campaigns (
      id BIGSERIAL PRIMARY KEY, owner_id BIGINT NOT NULL REFERENCES users(id),
      owner_role VARCHAR(20) NOT NULL, title VARCHAR(200) NOT NULL,
      description TEXT NOT NULL, goal_amount NUMERIC(18,2) NOT NULL CHECK (goal_amount > 0),
      currency VARCHAR(10) NOT NULL DEFAULT 'XOF', country VARCHAR(100),
      cover_image TEXT, status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft','published','paused','closed')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS fundraising_contributions (
      id BIGSERIAL PRIMARY KEY, campaign_id BIGINT NOT NULL REFERENCES fundraising_campaigns(id) ON DELETE CASCADE,
      contributor_id BIGINT REFERENCES users(id), contributor_name VARCHAR(120) NOT NULL,
      contributor_email VARCHAR(254), amount NUMERIC(18,2) NOT NULL CHECK (amount > 0),
      currency VARCHAR(10) NOT NULL, payment_provider VARCHAR(20), provider_reference VARCHAR(255),
      status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','failed','refunded')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), confirmed_at TIMESTAMPTZ
    );
    CREATE TABLE IF NOT EXISTS ticket_events (
      id BIGSERIAL PRIMARY KEY, owner_id BIGINT NOT NULL REFERENCES users(id), owner_role VARCHAR(20) NOT NULL,
      title VARCHAR(200) NOT NULL, description TEXT NOT NULL, venue VARCHAR(200) NOT NULL,
      country VARCHAR(100), starts_at TIMESTAMPTZ NOT NULL, cover_image TEXT,
      status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','paused','closed')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS ticket_types (
      id BIGSERIAL PRIMARY KEY, event_id BIGINT NOT NULL REFERENCES ticket_events(id) ON DELETE CASCADE,
      name VARCHAR(100) NOT NULL, price NUMERIC(18,2) NOT NULL CHECK (price >= 0),
      currency VARCHAR(10) NOT NULL DEFAULT 'XOF', quantity_total INTEGER NOT NULL CHECK (quantity_total > 0),
      quantity_sold INTEGER NOT NULL DEFAULT 0 CHECK (quantity_sold >= 0),
      CHECK (quantity_sold <= quantity_total)
    );
    CREATE TABLE IF NOT EXISTS ticket_orders (
      id BIGSERIAL PRIMARY KEY, event_id BIGINT NOT NULL REFERENCES ticket_events(id),
      ticket_type_id BIGINT NOT NULL REFERENCES ticket_types(id), buyer_id BIGINT REFERENCES users(id),
      buyer_name VARCHAR(120) NOT NULL, buyer_email VARCHAR(254) NOT NULL, quantity INTEGER NOT NULL CHECK (quantity > 0),
      amount NUMERIC(18,2) NOT NULL CHECK (amount >= 0), currency VARCHAR(10) NOT NULL,
      payment_provider VARCHAR(20), provider_reference VARCHAR(255),
      status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','failed','refunded')),
      ticket_code VARCHAR(80) UNIQUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), confirmed_at TIMESTAMPTZ
    );
    CREATE INDEX IF NOT EXISTS idx_campaign_owner ON fundraising_campaigns(owner_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_campaign_status ON fundraising_campaigns(status);
    CREATE INDEX IF NOT EXISTS idx_contrib_campaign ON fundraising_contributions(campaign_id, status);
    CREATE INDEX IF NOT EXISTS idx_ticket_event_owner ON ticket_events(owner_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_ticket_orders_event ON ticket_orders(event_id, status);
  `);

  // La colonne est maintenant présente : on peut créer son index.
  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_votes_provider_transaction
      ON vote_transactions(provider_transaction_id)
      WHERE provider_transaction_id IS NOT NULL;
  `);

// Mise à jour des conditions générales
await pool.query(`
  ALTER TABLE users
  ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS terms_version VARCHAR(20),
  ADD COLUMN IF NOT EXISTS organizer_request_status VARCHAR(20) NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS organizer_requested_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS organizer_reviewed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS organizer_reviewed_by BIGINT REFERENCES users(id)
`);

  // Valeurs autorisées pour le suivi des demandes organisateur.
  await pool.query(`
    ALTER TABLE users
    DROP CONSTRAINT IF EXISTS users_organizer_request_status_check;
    ALTER TABLE users
    ADD CONSTRAINT users_organizer_request_status_check
    CHECK (organizer_request_status IN ('none', 'pending', 'approved', 'rejected'));
    CREATE INDEX IF NOT EXISTS idx_users_organizer_requests
      ON users(organizer_request_status, organizer_requested_at DESC);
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
            preferred_language, status,
            organizer_request_status, organizer_requested_at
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
    'SELECT * FROM competitions WHERE id = $1 AND COALESCE(is_deleted, FALSE) = FALSE',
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

// API GoFundMe et Billetterie — accès et données isolés des votes.
function canManageOwned(req, ownerId) {
  return req.user.role === 'admin' || String(req.user.id) === String(ownerId);
}
app.get('/api/services/campaigns', asyncHandler(async (req,res) => {
  const result = await pool.query(`SELECT c.*, u.full_name AS owner_name,
    COALESCE((SELECT SUM(amount) FROM fundraising_contributions fc WHERE fc.campaign_id=c.id AND fc.status='confirmed'),0) AS raised_amount
    FROM fundraising_campaigns c JOIN users u ON u.id=c.owner_id
    WHERE c.status='published' ORDER BY c.created_at DESC`);
  res.json({campaigns:result.rows});
}));
app.post('/api/services/campaigns', authenticate, asyncHandler(async (req,res) => {
  const {title,description,goalAmount,currency='XOF',country,coverImage}=req.body;
  const goal=Number(goalAmount);
  if(!clean(title)||clean(title).length>200||!clean(description)||!Number.isFinite(goal)||goal<=0||!/^[A-Z]{3,5}$/.test(String(currency).toUpperCase())) return res.status(400).json({error:'Informations de collecte invalides.'});
  const r=await pool.query(`INSERT INTO fundraising_campaigns(owner_id,owner_role,title,description,goal_amount,currency,country,cover_image) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,[req.user.id,req.user.role,clean(title),clean(description),goal,String(currency).toUpperCase(),clean(country)||null,clean(coverImage)||null]);
  res.status(201).json({campaign:r.rows[0]});
}));
app.get('/api/services/campaigns/mine', authenticate, asyncHandler(async(req,res)=>{
 const r=await pool.query(`SELECT c.*,COALESCE((SELECT SUM(amount) FROM fundraising_contributions fc WHERE fc.campaign_id=c.id AND fc.status='confirmed'),0) AS raised_amount FROM fundraising_campaigns c WHERE c.owner_id=$1 OR $2='admin' ORDER BY c.created_at DESC`,[req.user.id,req.user.role]);res.json({campaigns:r.rows});
}));
app.patch('/api/services/campaigns/:id/status', authenticate, asyncHandler(async(req,res)=>{
 if(!validId(req.params.id)||!['draft','published','paused','closed'].includes(req.body.status)) return res.status(400).json({error:'Statut invalide.'});
 const r=await pool.query(`UPDATE fundraising_campaigns SET status=$1,updated_at=NOW() WHERE id=$2 AND (owner_id=$3 OR $4='admin') RETURNING *`,[req.body.status,req.params.id,req.user.id,req.user.role]);if(!r.rows.length)return res.status(404).json({error:'Collecte introuvable ou accès refusé.'});res.json({campaign:r.rows[0]});
}));
app.get('/api/services/events', asyncHandler(async(req,res)=>{const r=await pool.query(`SELECT e.*,u.full_name AS owner_name FROM ticket_events e JOIN users u ON u.id=e.owner_id WHERE e.status='published' ORDER BY e.starts_at`);res.json({events:r.rows});}));
app.post('/api/services/events', authenticate, asyncHandler(async(req,res)=>{
 const {title,description,venue,country,startsAt,coverImage,ticketTypes}=req.body;
 if(!clean(title)||!clean(description)||!clean(venue)||!startsAt||!Number.isFinite(Date.parse(startsAt))||!Array.isArray(ticketTypes)||!ticketTypes.length||ticketTypes.length>20)return res.status(400).json({error:'Informations de l’événement ou catégories de billets invalides.'});
 for(const t of ticketTypes){if(!clean(t.name)||!Number.isFinite(Number(t.price))||Number(t.price)<0||!Number.isInteger(Number(t.quantity))||Number(t.quantity)<1)return res.status(400).json({error:'Chaque billet doit avoir un nom, un prix et une quantité valides.'});}
 const client=await pool.connect();try{await client.query('BEGIN');const e=await client.query(`INSERT INTO ticket_events(owner_id,owner_role,title,description,venue,country,starts_at,cover_image) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,[req.user.id,req.user.role,clean(title),clean(description),clean(venue),clean(country)||null,startsAt,clean(coverImage)||null]);for(const t of ticketTypes)await client.query(`INSERT INTO ticket_types(event_id,name,price,currency,quantity_total) VALUES($1,$2,$3,$4,$5)`,[e.rows[0].id,clean(t.name),Number(t.price),String(t.currency||'XOF').toUpperCase(),Number(t.quantity)]);await client.query('COMMIT');res.status(201).json({event:e.rows[0]});}catch(err){await client.query('ROLLBACK');throw err;}finally{client.release();}
}));
app.get('/api/services/events/mine', authenticate, asyncHandler(async(req,res)=>{const r=await pool.query(`SELECT e.*,COALESCE(json_agg(json_build_object('id',t.id,'name',t.name,'price',t.price,'currency',t.currency,'quantity_total',t.quantity_total,'quantity_sold',t.quantity_sold)) FILTER(WHERE t.id IS NOT NULL),'[]') AS ticket_types FROM ticket_events e LEFT JOIN ticket_types t ON t.event_id=e.id WHERE e.owner_id=$1 OR $2='admin' GROUP BY e.id ORDER BY e.created_at DESC`,[req.user.id,req.user.role]);res.json({events:r.rows});}));
app.patch('/api/services/events/:id/status', authenticate, asyncHandler(async(req,res)=>{if(!validId(req.params.id)||!['draft','published','paused','closed'].includes(req.body.status))return res.status(400).json({error:'Statut invalide.'});const r=await pool.query(`UPDATE ticket_events SET status=$1,updated_at=NOW() WHERE id=$2 AND (owner_id=$3 OR $4='admin') RETURNING *`,[req.body.status,req.params.id,req.user.id,req.user.role]);if(!r.rows.length)return res.status(404).json({error:'Événement introuvable ou accès refusé.'});res.json({event:r.rows[0]});}));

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
    const { fullName, email, password,
  country, language, termsAccepted, services } = req.body;
    if (
  termsAccepted !== true &&
  termsAccepted !== 'on' &&
  termsAccepted !== 'true'
) {
  return res.status(400).json({
    error: 'Vous devez accepter les conditions générales de VOTIFY.'
  });
    }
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

    const allowedServices = ['vote', 'billetterie', 'gofundme'];
    const selectedServices = Array.isArray(services)
      ? [...new Set(services.map(value => String(value)))]
          .filter(value => allowedServices.includes(value))
      : ['vote'];
    if (!selectedServices.length) {
      return res.status(400).json({ error: 'Sélectionnez au moins un service.' });
    }

    const hash = await bcrypt.hash(password, 12);
    const result = await pool.query(`
  INSERT INTO users
    (full_name, email, password_hash, country, preferred_language,
     terms_accepted_at, terms_version)
  VALUES ($1, $2, $3, $4, $5, NOW(), '2026-12')
  RETURNING id, full_name, email, role, country, preferred_language,
            terms_accepted_at, terms_version
`, [
  clean(fullName),
  normalizedEmail,
  hash,
  clean(country) || null,
  language === 'en' ? 'en' : 'fr'
]);

    const user = result.rows[0];
    await pool.query(`
      INSERT INTO user_services (user_id, service)
      SELECT $1, unnest($2::text[])
      ON CONFLICT (user_id, service) DO UPDATE SET enabled = TRUE
    `, [user.id, selectedServices]);
    user.services = selectedServices;
    user.can_manage_jury_points = false;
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
              country, preferred_language, status,
              organizer_request_status, organizer_requested_at,
              can_manage_jury_points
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

    // Alerte de sécurité envoyée après authentification réussie.
    const loginDetails = getLoginDetails(req);
    await createUserNotification(user.id, 'login', 'Nouvelle connexion détectée',
      'Vous venez de vous connecter à votre compte VOTIFY.',
      { ip: loginDetails.ip, device: loginDetails.device, browser: loginDetails.browser, os: loginDetails.os });
    sendVotifyEmail(user, 'login', loginDetails).catch(error =>
      console.error('E-mail de nouvelle connexion non envoyé :', error.message)
    );

    res.json({
      message: 'Connexion réussie',
      user,
      token: createToken(user)
    });
  })
);

app.get('/api/auth/me', authenticate, asyncHandler(async (req, res) => {
  const services = await pool.query(
    `SELECT service FROM user_services WHERE user_id = $1 AND enabled = TRUE ORDER BY service`,
    [req.user.id]
  );
  const permission = await pool.query(
    `SELECT can_manage_jury_points FROM users WHERE id = $1`, [req.user.id]
  );
  res.json({ user: {
    ...req.user,
    services: services.rows.map(row => row.service),
    can_manage_jury_points: Boolean(permission.rows[0]?.can_manage_jury_points)
  }});
}));

// E-MAILS ORGANISATEUR : ACTIVÉS APRÈS CONFIGURATION SMTP GMAIL
async function sendOrganizerEmail(user, decision) {
  const smtpReady = Boolean(
    nodemailer &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS
  );

  if (!smtpReady) {
    console.warn(
      `E-mail organisateur non envoyé à ${user.email} : SMTP/Nodemailer non configuré.`
    );
    return false;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE || 'true') === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  const from = process.env.MAIL_FROM || `VOTIFY <${process.env.SMTP_USER}>`;
  let subject;
  let text;
  let html;

  if (decision === 'pending') {
    subject = 'Votre inscription VOTIFY est en attente de validation';
    text = `Bonjour ${user.full_name},

Nous vous remercions pour votre demande d'accès à l'espace organisateur de VOTIFY.

Votre demande a bien été reçue et est actuellement en cours d'examen par l'administration de VIP CLASSIC BUSINES SARL U.

Nous vous invitons à patienter. Vous recevrez un nouvel e-mail dès qu'une décision officielle aura été prise.

Cordialement,
L'équipe VOTIFY
VIP CLASSIC BUSINES SARL U`;
    html = `<p>Bonjour ${escapeHtml(user.full_name)},</p>
      <p>Nous vous remercions pour votre demande d'accès à l'espace organisateur de VOTIFY.</p>
      <p>Votre demande a bien été reçue et est actuellement <strong>en cours d'examen</strong> par l'administration de VIP CLASSIC BUSINES SARL U.</p>
      <p>Nous vous invitons à patienter. Vous recevrez un nouvel e-mail dès qu'une décision officielle aura été prise.</p>
      <p>Cordialement,<br>L'équipe VOTIFY<br>VIP CLASSIC BUSINES SARL U</p>`;
  } else if (decision === 'approved') {
    subject = 'Votre demande organisateur VOTIFY a été approuvée';
    text = `Bonjour ${user.full_name},

Bonne nouvelle : votre demande pour devenir organisateur sur VOTIFY a été approuvée par VIP CLASSIC BUSINES SARL U.

Votre accès à l'espace organisateur est maintenant activé. Vous pouvez vous connecter à VOTIFY pour commencer.

Cordialement,
L'équipe VOTIFY`;
    html = `<p>Bonjour ${escapeHtml(user.full_name)},</p>
      <p>Bonne nouvelle : votre demande pour devenir organisateur sur VOTIFY a été <strong>approuvée</strong> par VIP CLASSIC BUSINES SARL U.</p>
      <p>Votre accès à l'espace organisateur est maintenant activé. Vous pouvez vous connecter à VOTIFY pour commencer.</p>
      <p>Cordialement,<br>L'équipe VOTIFY</p>`;
  } else {
    subject = 'Mise à jour de votre demande organisateur VOTIFY';
    text = `Bonjour ${user.full_name},

Après examen par VIP CLASSIC BUSINES SARL U, votre demande pour devenir organisateur sur VOTIFY n'a pas été approuvée.

Votre compte membre reste actif et vous pouvez continuer à utiliser les fonctionnalités accessibles aux membres.

Cordialement,
L'équipe VOTIFY`;
    html = `<p>Bonjour ${escapeHtml(user.full_name)},</p>
      <p>Après examen par VIP CLASSIC BUSINES SARL U, votre demande pour devenir organisateur sur VOTIFY n'a pas été approuvée.</p>
      <p>Votre compte membre reste actif et vous pouvez continuer à utiliser les fonctionnalités accessibles aux membres.</p>
      <p>Cordialement,<br>L'équipe VOTIFY</p>`;
  }

  await transporter.sendMail({
    from,
    to: user.email,
    subject,
    text,
    html
  });
  return true;
}

function escapeHtml(value) {
  return String(value || '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function getLoginDetails(req) {
  const rawAgent = String(req.get('user-agent') || 'Appareil non identifié');
  const browser = /Edg\//i.test(rawAgent) ? 'Microsoft Edge'
    : /Chrome\//i.test(rawAgent) ? 'Chrome'
    : /Firefox\//i.test(rawAgent) ? 'Firefox'
    : /Safari\//i.test(rawAgent) ? 'Safari'
    : 'Navigateur non identifié';
  const browserVersion = rawAgent.match(/(?:Edg|Chrome|Firefox|Version)\/([\d.]+)/i)?.[1] || '';
  const os = /Windows NT 10/i.test(rawAgent) ? 'Windows 10/11'
    : /Android/i.test(rawAgent) ? 'Android'
    : /iPhone|iPad|iOS/i.test(rawAgent) ? 'iOS'
    : /Mac OS X/i.test(rawAgent) ? 'macOS'
    : /Linux/i.test(rawAgent) ? 'Linux'
    : 'Système non identifié';
  const device = /Mobi|Android|iPhone/i.test(rawAgent) ? 'Téléphone mobile'
    : /iPad|Tablet/i.test(rawAgent) ? 'Tablette' : 'Ordinateur';
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return {
    date: new Date().toISOString(),
    ip: forwarded || req.ip || 'Non disponible',
    device,
    browser: browserVersion ? `${browser} ${browserVersion}` : browser,
    os
  };
}

async function sendVotifyEmail(user, type, details = {}) {
  if (!nodemailer || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn(`E-mail VOTIFY non envoyé à ${user?.email || 'destinataire inconnu'} : SMTP non configuré.`);
    return false;
  }
  if (!user?.email) return false;

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE || 'true') === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
  const from = process.env.MAIL_FROM || `VOTIFY <${process.env.SMTP_USER}>`;
  const name = escapeHtml(user.full_name || 'Utilisateur');
  let subject = '';
  let heading = '';
  let body = '';
  let rows = '';

  if (type === 'login') {
    subject = 'Nouvelle connexion détectée sur votre compte VOTIFY';
    heading = 'Nouvelle connexion détectée';
    body = `Bonjour ${name},<p>Une nouvelle connexion a été détectée sur votre compte VOTIFY.</p>`;
    rows = [
      ['HEURE DE CONNEXION', new Date(details.date || Date.now()).toLocaleString('fr-FR', { timeZone: 'UTC' }) + ' UTC'],
      ['ADRESSE IP', details.ip || 'Non disponible'],
      ['APPAREIL', details.device || 'Non identifié'],
      ['NAVIGATEUR', details.browser || 'Non identifié'],
      ['SYSTÈME D’EXPLOITATION', details.os || 'Non identifié']
    ].map(([label, value]) => `<tr><td style="padding:14px 18px;border-bottom:1px solid #eee"><small style="color:#9299a3;font-weight:bold">${label}</small><br><strong>${escapeHtml(value)}</strong></td></tr>`).join('');
    body += `<table style="width:100%;border:1px solid #e5e7eb;border-radius:12px;border-collapse:separate;border-spacing:0;margin-top:20px">${rows}</table><p>Si vous n’êtes pas à l’origine de cette connexion, veuillez sécuriser votre compte.</p>`;
  } else if (type === 'withdrawal_pending' || type === 'withdrawal_approved' || type === 'withdrawal_rejected') {
    const approved = type === 'withdrawal_approved';
    const rejected = type === 'withdrawal_rejected';
    heading = approved ? 'Retrait effectué avec succès' : rejected ? 'Demande de retrait refusée' : 'Retrait en attente de validation';
    subject = heading;
    body = `Bonjour ${name},<p>Votre demande de retrait de <strong>${escapeHtml(moneyText(details.amount, details.currency))}</strong> est maintenant : <strong>${approved ? 'effectuée avec succès' : rejected ? 'refusée' : 'en attente de validation'}</strong>.</p>`;
    rows = `<tr><td style="padding:14px 18px"><small style="color:#9299a3;font-weight:bold">RÉFÉRENCE</small><br><strong>${escapeHtml(details.reference || 'VOTIFY-' + details.id)}</strong></td></tr>`;
    if (details.note) body += `<p>Motif / précision : ${escapeHtml(details.note)}</p>`;
    body += `<table style="width:100%;border:1px solid #e5e7eb;border-radius:12px;border-collapse:separate;border-spacing:0;margin-top:20px">${rows}</table>`;
  } else return false;

  const html = `<div style="margin:0;background:#f5f5f8;padding:28px 12px;font-family:Arial,sans-serif;color:#171c2b"><div style="max-width:560px;margin:auto"><h2 style="text-align:center;color:#5b2bbf">VOTIFY</h2><div style="background:#fff;border-radius:20px;padding:30px"><div style="width:64px;height:6px;border-radius:8px;background:#7c3aed;margin-bottom:24px"></div><h1 style="font-size:28px;line-height:1.2">${heading}</h1>${body}<p style="margin-top:28px">Cordialement,<br><strong>L’équipe VOTIFY</strong></p></div></div></div>`;
  const plain = `${heading}\n\nBonjour ${user.full_name || ''},\n${type === 'login' ? 'Une nouvelle connexion a été détectée sur votre compte VOTIFY.' : `Votre demande de retrait de ${moneyText(details.amount, details.currency)} est maintenant ${type === 'withdrawal_approved' ? 'effectuée avec succès' : type === 'withdrawal_rejected' ? 'refusée' : 'en attente de validation'}.`}\nRéférence : ${details.reference || 'VOTIFY-' + (details.id || '')}\n\nL’équipe VOTIFY`;
  await transporter.sendMail({ from, to: user.email, subject, text: plain, html });
  return true;
}

function moneyText(amount, currency) {
  return `${Number(amount || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${String(currency || 'XOF').toUpperCase()}`;
}

async function createUserNotification(userId, type, title, message, metadata = {}) {
  await pool.query(
    `INSERT INTO user_notifications (user_id, type, title, message, metadata)
     VALUES ($1,$2,$3,$4,$5::jsonb)`,
    [userId, type, title, message, JSON.stringify(metadata)]
  );
}

// DEVENIR ORGANISATEUR : DEMANDE SOUMISE À VALIDATION ADMIN
app.post('/api/auth/become-organizer', authenticate,
  asyncHandler(async (req, res) => {
    if (req.user.role === 'organizer' || req.user.role === 'admin') {
      return res.status(409).json({
        error: 'Votre accès organisateur est déjà activé'
      });
    }

    if (req.user.role !== 'voter') {
      return res.status(403).json({ error: 'Action non autorisée' });
    }

    const current = await pool.query(
      `SELECT organizer_request_status
       FROM users WHERE id = $1`,
      [req.user.id]
    );

    const requestStatus = current.rows[0]?.organizer_request_status || 'none';

    if (requestStatus === 'pending') {
      return res.status(409).json({
        error: 'Votre demande est déjà en attente de validation'
      });
    }

    const result = await pool.query(`
      UPDATE users
      SET organizer_request_status = 'pending',
          organizer_requested_at = NOW(),
          organizer_reviewed_at = NULL,
          organizer_reviewed_by = NULL,
          updated_at = NOW()
      WHERE id = $1 AND role = 'voter'
      RETURNING id, full_name, email, role, country,
                organizer_request_status, organizer_requested_at
    `, [req.user.id]);

    if (!result.rows.length) {
      return res.status(409).json({
        error: 'Impossible de soumettre cette demande'
      });
    }

    const user = result.rows[0];
    let emailSent = false;

    try {
      emailSent = await sendOrganizerEmail(user, 'pending');
    } catch (error) {
      console.error('VOTIFY pending organizer email error:', error.message);
    }

    res.status(201).json({
      message: 'Votre demande a été envoyée à l’administration. Veuillez patienter pendant son examen.',
      user,
      emailSent
    });
  })
);

// STATUT DE LA DEMANDE ORGANISATEUR
app.get('/api/auth/organizer-request', authenticate,
  asyncHandler(async (req, res) => {
    const result = await pool.query(`
      SELECT organizer_request_status, organizer_requested_at,
             organizer_reviewed_at
      FROM users WHERE id = $1
    `, [req.user.id]);

    res.json({ request: result.rows[0] || null });
  })
);

// COMPÉTITIONS PUBLIQUES
app.get('/api/competitions', asyncHandler(async (req, res) => {
  const result = await pool.query(`
    SELECT c.id, c.title, c.description, c.country, c.cover_image,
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
    WHERE c.status IN ('published', 'closed') AND COALESCE(c.is_deleted, FALSE) = FALSE
    ORDER BY c.created_at DESC
  `);

  res.json({ competitions: result.rows });
}));

app.get('/api/competitions/:id', asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) {
    return res.status(400).json({ error: 'Identifiant invalide' });
  }

  const competition = await pool.query(`
    SELECT c.id, c.title, c.description, c.country, c.cover_image,
           c.start_at, c.end_at, c.status, c.vote_price, c.currency,
           c.jury_enabled, c.jury_public, c.jury_locked,
           u.full_name AS organizer_name
    FROM competitions c
    JOIN users u ON u.id = c.organizer_id
    WHERE c.id = $1 AND c.status IN ('published', 'closed') AND COALESCE(c.is_deleted, FALSE) = FALSE
  `, [req.params.id]);

  if (!competition.rows.length) {
    return res.status(404).json({ error: 'Compétition introuvable' });
  }

  const categories = await pool.query(`
    SELECT cat.id, cat.name, cat.status,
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
    GROUP BY cat.id, cat.name, cat.status
    ORDER BY cat.id
  `, [req.params.id]);

  res.json({
    competition: competition.rows[0],
    categories: categories.rows
  });
}));
// DÉTAIL PRIVÉ POUR L'ORGANISATEUR
app.get('/api/organizer/competitions/:id', authenticate,
  allowRoles('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({ error: 'Identifiant invalide' });
    }

    const competition = await canManageCompetition(req, req.params.id);

    if (competition === null) {
      return res.status(404).json({ error: 'Compétition introuvable' });
    }

    if (competition === false) {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    const categories = await pool.query(`
      SELECT cat.id, cat.name, cat.status,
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
      GROUP BY cat.id, cat.name, cat.status
      ORDER BY cat.id
    `, [req.params.id]);

    res.json({ competition, categories: categories.rows });
  })
);
// POINTS DU JURY AJOUTÉS PAR L'ORGANISATEUR / ADMINISTRATEUR
app.get('/api/organizer/competitions/:id/jury-points', authenticate,
  allowRoles('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({ error: 'Identifiant invalide' });
    }
    if (req.user.role !== 'admin') {
      const permission = await pool.query(
        `SELECT can_manage_jury_points FROM users WHERE id = $1`, [req.user.id]
      );
      if (!permission.rows[0]?.can_manage_jury_points) {
        return res.status(403).json({ error: 'L’administration ne vous a pas autorisé à saisir les points du jury.' });
      }
    }
    const competition = await canManageCompetition(req, req.params.id);
    if (competition === null) return res.status(404).json({ error: 'Compétition introuvable' });
    if (competition === false) return res.status(403).json({ error: 'Accès refusé' });

    const result = await pool.query(`
      SELECT ca.id AS candidate_id, ca.name AS candidate_name,
             cat.id AS category_id, cat.name AS category_name,
             COALESCE(p.points, 0)::numeric AS jury_points
      FROM categories cat
      JOIN candidates ca ON ca.category_id = cat.id
      LEFT JOIN organizer_jury_points p ON p.candidate_id = ca.id
      WHERE cat.competition_id = $1
      ORDER BY cat.id, ca.name
    `, [req.params.id]);
    res.json({ candidates: result.rows });
  })
);

app.patch('/api/organizer/candidates/:id/jury-points', authenticate,
  allowRoles('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({ error: 'Identifiant invalide' });
    }
    const points = Number(req.body.points);
    if (!Number.isFinite(points) || points < 0 || points > 100000000) {
      return res.status(400).json({ error: 'Nombre de points invalide' });
    }
    const candidate = await getCandidate(req.params.id);
    if (!candidate) return res.status(404).json({ error: 'Candidat introuvable' });
    if (req.user.role !== 'admin') {
      const permission = await pool.query(
        `SELECT can_manage_jury_points FROM users WHERE id = $1`, [req.user.id]
      );
      if (!permission.rows[0]?.can_manage_jury_points) {
        return res.status(403).json({ error: 'L’administration ne vous a pas autorisé à saisir les points du jury.' });
      }
    }
    const competition = await canManageCompetition(req, candidate.competition_id);
    if (competition === null) return res.status(404).json({ error: 'Compétition introuvable' });
    if (competition === false) return res.status(403).json({ error: 'Accès refusé' });

    const result = await pool.query(`
      INSERT INTO organizer_jury_points (candidate_id, points, updated_by, updated_at)
      VALUES ($1, $2, $3, NOW())
      ON CONFLICT (candidate_id)
      DO UPDATE SET points = EXCLUDED.points,
                    updated_by = EXCLUDED.updated_by,
                    updated_at = NOW()
      RETURNING candidate_id, points, updated_at
    `, [req.params.id, points, req.user.id]);
    res.json({ message: 'Points du jury enregistrés', jury: result.rows[0] });
  })
);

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
           (
             COALESCE(v.votes, 0) +
             COALESCE(j.points, 0) +
             COALESCE(m.points, 0)
           )::numeric AS total_votes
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
    LEFT JOIN organizer_jury_points m ON m.candidate_id = ca.id
    WHERE cat.competition_id = $1
    ORDER BY cat.id, total_votes DESC, ca.id ASC
  `, [req.params.id]);

  res.json({ results: result.rows });
}));

// ESPACE ORGANISATEUR
app.get('/api/organizer/competitions', authenticate,
  allowRoles('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    const result = await pool.query(`
      SELECT * FROM competitions
      WHERE organizer_id = $1 AND COALESCE(is_deleted, FALSE) = FALSE
      ORDER BY created_at DESC
    `, [req.user.id]);

    res.json({ competitions: result.rows });
  })
);


// STATISTIQUES FINANCIÈRES DE L'ORGANISATEUR
// Les performances restent détaillées par compétition.
// Le solde disponible est consolidé par organisateur ET par devise :
// la part de chaque compétition est additionnée, puis les retraits sont déduits une seule fois.
// Aucun paiement pending/failed/refunded ne crédite le solde disponible.
app.get('/api/organizer/dashboard', authenticate,
  allowRoles('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    const [competitionsResult, balancesResult] = await Promise.all([
      pool.query(`
        SELECT
          c.id,
          c.organizer_id,
          c.title,
          c.status,
          UPPER(COALESCE(c.currency, 'XOF')) AS currency,
          COUNT(v.id) FILTER (WHERE v.status = 'confirmed')::int
            AS confirmed_transactions,
          COALESCE(SUM(v.quantity) FILTER (WHERE v.status = 'confirmed'), 0)::bigint
            AS total_votes,
          COALESCE(SUM(v.amount) FILTER (WHERE v.status = 'confirmed'), 0)::numeric(18,2)
            AS gross_amount,
          ROUND(COALESCE(SUM(v.amount) FILTER (WHERE v.status = 'confirmed'), 0) * 0.80, 2)::numeric(18,2)
            AS available_amount,
          COUNT(v.id) FILTER (WHERE v.status = 'pending')::int
            AS pending_transactions,
          COALESCE(SUM(v.amount) FILTER (WHERE v.status = 'pending'), 0)::numeric(18,2)
            AS pending_gross_amount,
          ROUND(COALESCE(SUM(v.amount) FILTER (WHERE v.status = 'pending'), 0) * 0.80, 2)::numeric(18,2)
            AS pending_amount
        FROM competitions c
        LEFT JOIN vote_transactions v ON v.competition_id = c.id
        WHERE ($1 = 'admin' OR c.organizer_id = $2)
        GROUP BY c.id
        ORDER BY c.created_at DESC
      `, [req.user.role, req.user.id]),
      pool.query(`
        WITH organizer_revenue AS (
          SELECT
            c.organizer_id,
            UPPER(COALESCE(c.currency, 'XOF')) AS currency,
            COUNT(v.id) FILTER (WHERE v.status = 'confirmed')::int AS confirmed_transactions,
            COALESCE(SUM(v.quantity) FILTER (WHERE v.status = 'confirmed'), 0)::bigint AS total_votes,
            COALESCE(SUM(v.amount) FILTER (WHERE v.status = 'confirmed'), 0)::numeric(18,2) AS gross_amount,
            COALESCE(SUM(v.amount) FILTER (WHERE v.status = 'pending'), 0)::numeric(18,2) AS pending_gross_amount
          FROM competitions c
          LEFT JOIN vote_transactions v ON v.competition_id = c.id
          WHERE ($1 = 'admin' OR c.organizer_id = $2)
          GROUP BY c.organizer_id, UPPER(COALESCE(c.currency, 'XOF'))
        ),
        withdrawal_totals AS (
          SELECT
            organizer_id,
            UPPER(currency) AS currency,
            COALESCE(SUM(amount) FILTER (WHERE status IN ('pending','approved')), 0)::numeric(18,2) AS deducted_withdrawals
          FROM organizer_withdrawals
          GROUP BY organizer_id, UPPER(currency)
        )
        SELECT
          r.organizer_id,
          r.currency,
          r.confirmed_transactions,
          r.total_votes,
          r.gross_amount,
          ROUND(r.gross_amount * 0.20, 2)::numeric(18,2) AS platform_commission,
          ROUND(r.gross_amount * 0.80, 2)::numeric(18,2) AS organizer_share,
          COALESCE(w.deducted_withdrawals, 0)::numeric(18,2) AS deducted_withdrawals,
          GREATEST(
            ROUND(r.gross_amount * 0.80, 2) - COALESCE(w.deducted_withdrawals, 0),
            0
          )::numeric(18,2) AS available_amount,
          ROUND(r.pending_gross_amount * 0.80, 2)::numeric(18,2) AS pending_amount
        FROM organizer_revenue r
        LEFT JOIN withdrawal_totals w
          ON w.organizer_id = r.organizer_id AND w.currency = r.currency
        ORDER BY r.organizer_id, r.currency
      `, [req.user.role, req.user.id])
    ]);

    res.json({
      competitions: competitionsResult.rows,
      balances: balancesResult.rows
    });
  })
);

// ADMIN : vue consolidée des soldes organisateurs (même calcul que leur tableau de bord).
// Cette route est en lecture seule et ne modifie aucune transaction ni logique de vote.
app.get('/api/admin/organizer-balances', authenticate, allowRoles('admin'),
  asyncHandler(async (req, res) => {
    const result = await pool.query(`
      WITH organizer_revenue AS (
        SELECT c.organizer_id, UPPER(c.currency) AS currency,
          COUNT(v.id) FILTER (WHERE v.status='confirmed')::int AS confirmed_transactions,
          COALESCE(SUM(v.quantity) FILTER (WHERE v.status='confirmed'),0)::bigint AS total_votes,
          COALESCE(SUM(v.amount) FILTER (WHERE v.status='confirmed'),0)::numeric(18,2) AS gross_amount,
          COALESCE(SUM(v.amount) FILTER (WHERE v.status='pending'),0)::numeric(18,2) AS pending_gross_amount
        FROM competitions c
        LEFT JOIN vote_transactions v ON v.competition_id=c.id
        GROUP BY c.organizer_id, UPPER(c.currency)
      ), withdrawal_totals AS (
        SELECT organizer_id, UPPER(currency) AS currency,
          COALESCE(SUM(amount) FILTER (WHERE status='pending'),0)::numeric(18,2) AS pending_withdrawals,
          COALESCE(SUM(amount) FILTER (WHERE status='approved'),0)::numeric(18,2) AS approved_withdrawals
        FROM organizer_withdrawals
        GROUP BY organizer_id, UPPER(currency)
      )
      SELECT u.id AS organizer_id, u.full_name AS organizer_name, u.email AS organizer_email,
        u.country, COALESCE(r.currency, w.currency, 'XOF') AS currency,
        COALESCE(r.confirmed_transactions,0)::int AS confirmed_transactions,
        COALESCE(r.total_votes,0)::bigint AS total_votes,
        COALESCE(r.gross_amount,0)::numeric(18,2) AS gross_amount,
        ROUND(COALESCE(r.gross_amount,0)*0.20,2)::numeric(18,2) AS platform_commission,
        ROUND(COALESCE(r.gross_amount,0)*0.80,2)::numeric(18,2) AS organizer_share,
        COALESCE(w.pending_withdrawals,0)::numeric(18,2) AS pending_withdrawals,
        COALESCE(w.approved_withdrawals,0)::numeric(18,2) AS approved_withdrawals,
        GREATEST(ROUND(COALESCE(r.gross_amount,0)*0.80,2)
          - COALESCE(w.pending_withdrawals,0) - COALESCE(w.approved_withdrawals,0),0)::numeric(18,2) AS available_amount,
        ROUND(COALESCE(r.pending_gross_amount,0)*0.80,2)::numeric(18,2) AS pending_organizer_share
      FROM users u
      LEFT JOIN organizer_revenue r ON r.organizer_id=u.id
      LEFT JOIN withdrawal_totals w ON w.organizer_id=u.id AND (r.currency IS NULL OR w.currency=r.currency)
      WHERE u.role='organizer'
      ORDER BY u.full_name, currency
    `);
    res.json({ organizers: result.rows });
  })
);

// NOTIFICATIONS PERSONNELLES : visibles dans l'espace connecté.
app.get('/api/notifications', authenticate, asyncHandler(async (req, res) => {
  const result = await pool.query(
    `SELECT id, type, title, message, metadata, is_read, created_at
     FROM user_notifications WHERE user_id=$1
     ORDER BY created_at DESC LIMIT 30`,
    [req.user.id]
  );
  res.json({ notifications: result.rows });
}));

// RETRAITS ORGANISATEUR : minimum 3 000, validation obligatoire par l'administration
app.get('/api/organizer/withdrawals', authenticate, allowRoles('organizer'),
  asyncHandler(async (req, res) => {
    const result = await pool.query(`
      SELECT id, amount, currency, phone, status, admin_note, created_at, reviewed_at
      FROM organizer_withdrawals
      WHERE organizer_id = $1
      ORDER BY created_at DESC LIMIT 100
    `, [req.user.id]);
    res.json({ withdrawals: result.rows });
  })
);

app.post('/api/organizer/withdrawals', authenticate, allowRoles('organizer'),
  asyncHandler(async (req, res) => {
    const amount = Number(req.body.amount);
    const currency = clean(req.body.currency || 'XOF').toUpperCase();
    const phone = clean(req.body.phone);
    if (!Number.isFinite(amount) || amount < 3000) {
      return res.status(400).json({ error: 'Le montant minimum de retrait est de 3 000.' });
    }
    if (!/^\+?[0-9][0-9\s().-]{6,19}$/.test(phone)) {
      return res.status(400).json({ error: 'Numéro de téléphone invalide.' });
    }
    if (!/^[A-Z]{3,10}$/.test(currency)) {
      return res.status(400).json({ error: 'Devise invalide.' });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      // Sérialise les demandes de retrait d'un même organisateur.
      await client.query('SELECT pg_advisory_xact_lock($1::bigint)', [req.user.id]);
      const balance = await client.query(`
        SELECT ROUND(COALESCE(SUM(v.amount) FILTER (WHERE v.status='confirmed'),0)*0.80,2)
          - COALESCE((SELECT SUM(w.amount) FROM organizer_withdrawals w
                      WHERE w.organizer_id=$1 AND w.currency=$2
                        AND w.status IN ('pending','approved')),0) AS available
        FROM vote_transactions v
        JOIN competitions c ON c.id=v.competition_id
        WHERE c.organizer_id=$1 AND UPPER(c.currency)=$2
      `, [req.user.id, currency]);
      const available = Number(balance.rows[0]?.available || 0);
      if (amount > available) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: `Solde disponible insuffisant. Disponible : ${available.toLocaleString('fr-FR')} ${currency}.` });
      }
      const created = await client.query(`
        INSERT INTO organizer_withdrawals (organizer_id, amount, currency, phone)
        VALUES ($1,$2,$3,$4)
        RETURNING id, amount, currency, phone, status, created_at
      `, [req.user.id, amount, currency, phone]);
      await client.query('COMMIT');

      const withdrawal = created.rows[0];
      const reference = `VOTIFY-RET-${withdrawal.id}`;
      const notificationMessage = `Votre demande de retrait de ${moneyText(withdrawal.amount, withdrawal.currency)} est en attente de validation.`;
      await createUserNotification(req.user.id, 'withdrawal_pending',
        'Retrait en attente de validation', notificationMessage,
        { withdrawal_id: withdrawal.id, amount: withdrawal.amount, currency: withdrawal.currency, reference });

      sendVotifyEmail({ id: req.user.id, full_name: req.user.full_name, email: req.user.email },
        'withdrawal_pending', { ...withdrawal, reference }).catch(error =>
          console.error('E-mail de retrait en attente non envoyé :', error.message)
        );

      res.status(201).json({ message: 'Demande de retrait envoyée. Elle est en attente de validation par l’administration.', withdrawal });
    } catch (error) {
      await client.query('ROLLBACK').catch(() => {});
      throw error;
    } finally { client.release(); }
  })
);

// ADMIN : consultation et validation/refus des demandes de retrait
app.get('/api/admin/withdrawals', authenticate, allowRoles('admin'),
  asyncHandler(async (req, res) => {
    const result = await pool.query(`
      SELECT w.*, u.full_name AS organizer_name, u.email AS organizer_email
      FROM organizer_withdrawals w
      JOIN users u ON u.id=w.organizer_id
      ORDER BY CASE WHEN w.status='pending' THEN 0 ELSE 1 END, w.created_at DESC
      LIMIT 500
    `);
    res.json({ withdrawals: result.rows });
  })
);

app.patch('/api/admin/withdrawals/:id', authenticate, allowRoles('admin'),
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id) || !['approved','rejected'].includes(req.body.decision)) {
      return res.status(400).json({ error: 'Demande ou décision invalide.' });
    }
    const result = await pool.query(`
      UPDATE organizer_withdrawals
      SET status=$1, admin_note=$2, reviewed_by=$3, reviewed_at=NOW()
      WHERE id=$4 AND status='pending'
      RETURNING id, organizer_id, amount, currency, phone, status, reviewed_at
    `, [req.body.decision, clean(req.body.note) || null, req.user.id, req.params.id]);
    if (!result.rows.length) return res.status(404).json({ error: 'Demande introuvable ou déjà traitée.' });

    const withdrawal = result.rows[0];
    const ownerResult = await pool.query(
      `SELECT id, full_name, email FROM users WHERE id=$1`,
      [withdrawal.organizer_id]
    );
    const owner = ownerResult.rows[0];
    if (owner) {
      const approved = req.body.decision === 'approved';
      const type = approved ? 'withdrawal_approved' : 'withdrawal_rejected';
      const title = approved ? 'Retrait effectué avec succès' : 'Demande de retrait refusée';
      const notificationMessage = approved
        ? `Votre retrait de ${moneyText(withdrawal.amount, withdrawal.currency)} a été validé par l’administration.`
        : `Votre demande de retrait de ${moneyText(withdrawal.amount, withdrawal.currency)} a été refusée.`;
      const reference = `VOTIFY-RET-${withdrawal.id}`;
      await createUserNotification(owner.id, type, title, notificationMessage,
        { withdrawal_id: withdrawal.id, amount: withdrawal.amount, currency: withdrawal.currency, reference, note: withdrawal.admin_note });
      sendVotifyEmail(owner, type, { ...withdrawal, reference, note: withdrawal.admin_note }).catch(error =>
        console.error('E-mail de décision de retrait non envoyé :', error.message)
      );
    }

    res.json({ message: req.body.decision === 'approved' ? 'Retrait validé par l’administration.' : 'Demande de retrait refusée. Le solde est libéré.', withdrawal });
  })
);

app.post('/api/competitions', authenticate,
  allowRoles('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    const { title, description, country, startAt, endAt, votePrice, currency } = req.body;
    const coverImage = req.body.coverImage == null ? null : String(req.body.coverImage);
    if (coverImage && (
      coverImage.length > 5_500_000 ||
      !/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(coverImage)
    )) {
      return res.status(400).json({ error: 'Affiche invalide. Utilisez une image JPG, PNG ou WebP de 4 Mo maximum.' });
    }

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
         vote_price, currency, status, cover_image)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'draft', $9)
      RETURNING *
    `, [
      req.user.id, clean(title), clean(description) || null,
      clean(country) || null, startAt || null, endAt || null,
      price, clean(currency || 'XOF').toUpperCase(), coverImage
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
    if (b.coverImage != null && b.coverImage !== '' && (
      String(b.coverImage).length > 5_500_000 ||
      !/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(String(b.coverImage))
    )) {
      return res.status(400).json({ error: 'Affiche invalide. Utilisez une image JPG, PNG ou WebP de 4 Mo maximum.' });
    }
    const result = await pool.query(`
      UPDATE competitions SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        country = COALESCE($3, country),
        start_at = COALESCE($4, start_at),
        end_at = COALESCE($5, end_at),
        vote_price = COALESCE($6, vote_price),
        currency = COALESCE($7, currency),
        cover_image = COALESCE($8, cover_image)
      WHERE id = $9 RETURNING *
    `, [
      b.title === undefined ? null : clean(b.title),
      b.description === undefined ? null : clean(b.description),
      b.country === undefined ? null : clean(b.country),
      b.startAt === undefined ? null : b.startAt,
      b.endAt === undefined ? null : b.endAt,
      b.votePrice === undefined ? null : Number(b.votePrice),
      b.currency === undefined ? null : clean(b.currency).toUpperCase(),
      b.coverImage === undefined ? null : (
        b.coverImage === null || b.coverImage === '' ? null : String(b.coverImage)
      ),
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

// SUPPRESSION LOGIQUE : masque l'événement sans effacer les votes ni les paiements
app.delete('/api/competitions/:id', authenticate,
  allowRoles('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) return res.status(400).json({ error: 'Identifiant invalide.' });
    const comp = await canManageCompetition(req, req.params.id);
    if (comp === null) return res.status(404).json({ error: 'Événement introuvable.' });
    if (comp === false) return res.status(403).json({ error: 'Accès refusé.' });
    const result = await pool.query(
      `UPDATE competitions SET is_deleted = TRUE
       WHERE id = $1 AND COALESCE(is_deleted, FALSE) = FALSE RETURNING id`,
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Événement déjà supprimé.' });
    res.json({ success: true, message: 'Événement retiré de la liste. Les historiques sont conservés.' });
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

// PAUSE / REPRISE INDÉPENDANTE D'UNE CATÉGORIE
app.patch('/api/categories/:id/status', authenticate,
  allowRoles('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) return res.status(400).json({ error: 'Identifiant de catégorie invalide.' });
    const status = String(req.body.status || '').toLowerCase();
    if (!['active', 'paused'].includes(status)) return res.status(400).json({ error: 'Statut de catégorie invalide.' });
    const found = await pool.query('SELECT id, competition_id FROM categories WHERE id = $1', [req.params.id]);
    if (!found.rows.length) return res.status(404).json({ error: 'Catégorie introuvable.' });
    const comp = await canManageCompetition(req, found.rows[0].competition_id);
    if (comp === null) return res.status(404).json({ error: 'Événement introuvable.' });
    if (comp === false) return res.status(403).json({ error: 'Accès refusé.' });
    const updated = await pool.query(
      'UPDATE categories SET status = $1 WHERE id = $2 RETURNING id, name, status',
      [status, req.params.id]
    );
    res.json({ category: updated.rows[0] });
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
// MODIFIER UN CANDIDAT
app.patch('/api/candidates/:id', authenticate,
  allowRoles('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({ error: 'Identifiant invalide' });
    }

    const candidate = await getCandidate(req.params.id);

    if (!candidate) {
      return res.status(404).json({ error: 'Candidat introuvable' });
    }

    const comp = await canManageCompetition(
      req,
      candidate.competition_id
    );

    if (comp === null) {
      return res.status(404).json({ error: 'Compétition introuvable' });
    }

    if (comp === false) {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    const name = req.body.name === undefined
      ? null : clean(req.body.name);

    if (name !== null && !name) {
      return res.status(400).json({ error: 'Nom obligatoire' });
    }

    const biography = req.body.biography === undefined
      ? null : clean(req.body.biography);

    const photoUrl = req.body.photoUrl === undefined
      ? null : clean(req.body.photoUrl);

    const result = await pool.query(`
      UPDATE candidates SET
        name = COALESCE($1, name),
        biography = COALESCE($2, biography),
        photo_url = COALESCE($3, photo_url)
      WHERE id = $4
      RETURNING *
    `, [name, biography, photoUrl, req.params.id]);

    res.json({
      message: 'Candidat modifié avec succès',
      candidate: result.rows[0]
    });
  })
);
app.delete('/api/candidates/:id', authenticate,
  allowRoles('organizer', 'admin'),
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({ error: 'Identifiant invalide' });
    }

    const candidate = await getCandidate(req.params.id);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidat introuvable' });
    }

    const comp = await canManageCompetition(req, candidate.competition_id);
    if (comp === null) {
      return res.status(404).json({ error: 'Compétition introuvable' });
    }
    if (comp === false) {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const locked = await client.query(
        'SELECT id FROM candidates WHERE id = $1 FOR UPDATE',
        [req.params.id]
      );
      if (!locked.rows.length) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: 'Candidat introuvable' });
      }

      // On conserve intégralement l'historique dès qu'une transaction de vote existe.
      const votes = await client.query(
        'SELECT 1 FROM vote_transactions WHERE candidate_id = $1 LIMIT 1',
        [req.params.id]
      );
      if (votes.rows.length) {
        await client.query('ROLLBACK');
        return res.status(409).json({
          error: 'Ce candidat possède déjà un historique de votes et ne peut pas être supprimé.'
        });
      }

      // Nettoyage des évaluations éventuelles avant la suppression du candidat.
      await client.query('DELETE FROM jury_scores WHERE candidate_id = $1', [req.params.id]);
      await client.query('DELETE FROM organizer_jury_points WHERE candidate_id = $1', [req.params.id]);
      await client.query('DELETE FROM candidates WHERE id = $1', [req.params.id]);
      await client.query('COMMIT');
      return res.json({ message: 'Candidat supprimé avec succès.' });
    } catch (error) {
      await client.query('ROLLBACK').catch(() => {});
      throw error;
    } finally {
      client.release();
    }
  })
);

// PRÉPARATION DES VOTES : UNE SEULE ROUTE POUR LES MEMBRES ET LE PUBLIC
// Un membre connecté peut voter avec son compte. Un visiteur peut voter
// sans compte, à condition de fournir son nom.
const optionalAuthenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    req.user = null;
    return next();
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
    `SELECT id, full_name, email, role, country, preferred_language, status
     FROM users WHERE id = $1`,
    [payload.sub]
  );

  if (!result.rows.length || result.rows[0].status !== 'active') {
    return res.status(401).json({ error: 'Compte indisponible' });
  }

  req.user = result.rows[0];
  next();
});


// CINETPAY API V1 : comptes distincts par pays, confirmation uniquement via API officielle.
const cinetpayTokenCache = new Map();
const CINETPAY_COUNTRIES = {
  CF: { currency: 'XAF', name: 'Centrafrique' },
  GQ: { currency: 'XAF', name: 'Guinée équatoriale' },
  TD: { currency: 'XAF', name: 'Tchad' },
  NE: { currency: 'XOF', name: 'Niger' }
};

function cinetpayCredentials(country, cardPayment = false) {
  const suffix = String(country || '').toUpperCase();
  const apiKey = process.env[`CINETPAY_API_KEY_${suffix}`] ||
    (cardPayment ? process.env.CINETPAY_API_KEY : '');
  const apiPassword = process.env[`CINETPAY_API_PASSWORD_${suffix}`] ||
    (cardPayment ? process.env.CINETPAY_API_PASSWORD : '');
  if (!apiKey || !apiPassword) {
    throw new Error(`Identifiants CinetPay manquants pour ${suffix || 'le paiement carte'}.`);
  }
  return { apiKey, apiPassword, cacheKey: `${suffix}:${apiKey}` };
}

async function getCinetpayAccessToken(country, cardPayment = false) {
  const credentials = cinetpayCredentials(country, cardPayment);
  const cached = cinetpayTokenCache.get(credentials.cacheKey);
  if (cached && cached.expiresAt > Date.now() + 60000) return cached.token;

  const baseUrl = (process.env.CINETPAY_BASE_URL || 'https://api.cinetpay.co').replace(/\/+$/, '');
  const response = await fetch(`${baseUrl}/v1/oauth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ api_key: credentials.apiKey, api_password: credentials.apiPassword }),
    signal: AbortSignal.timeout(15000)
  });
  const responseText = await response.text();
  let payload = {};
  try {
    payload = responseText ? JSON.parse(responseText) : {};
  } catch (_) {
    // Ne jamais journaliser une réponse brute qui pourrait contenir des données sensibles.
    payload = { non_json_response: true };
  }

  const authData = payload.data && typeof payload.data === 'object'
    ? payload.data
    : payload;
  const accessToken = payload.access_token || authData.access_token || authData.token || null;

  if (!response.ok || !accessToken) {
    // Les réponses CinetPay peuvent placer le détail dans description/details/errors.
    // On journalise uniquement les champs de diagnostic, jamais les clés ni le mot de passe.
    const diagnostic = {
      country,
      httpStatus: response.status,
      code: payload.code ?? authData.code ?? null,
      message: payload.message ?? authData.message ?? null,
      description: payload.description ?? authData.description ?? null,
      error: typeof payload.error === 'string' ? payload.error :
        (typeof authData.error === 'string' ? authData.error : null),
      details: payload.details ?? authData.details ?? null,
      errors: payload.errors ?? authData.errors ?? null,
      responseFields: Object.keys(payload || {}).slice(0, 30),
      dataFields: Object.keys(authData || {}).slice(0, 30)
    };
    console.error('[CINETPAY AUTH] Échec authentification - diagnostic sans secrets', diagnostic);
    throw new Error(`Authentification CinetPay impossible (HTTP ${response.status}, code ${diagnostic.code ?? 'inconnu'}). Consultez les logs serveur.`);
  }
  const expiresIn = Math.max(60, Number(payload.expires_in) || 3600);
  cinetpayTokenCache.set(credentials.cacheKey, {
    token: accessToken,
    expiresAt: Date.now() + expiresIn * 1000
  });
  return accessToken;
}

async function getCinetpayPaymentStatus(merchantTransactionId, country, cardPayment = false) {
  const token = await getCinetpayAccessToken(country, cardPayment);
  const baseUrl = (process.env.CINETPAY_BASE_URL || 'https://api.cinetpay.co').replace(/\/+$/, '');
  const response = await fetch(`${baseUrl}/v1/payment/${encodeURIComponent(merchantTransactionId)}`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    signal: AbortSignal.timeout(15000)
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`Vérification CinetPay impossible (HTTP ${response.status}).`);
  return payload.data || payload;
}

async function applyCinetpayStatus(statusPayload, expectedVoteId = null) {
  const merchantId = String(statusPayload?.merchant_transaction_id || '').trim();
  const transactionId = String(statusPayload?.transaction_id || '').trim();
  if (!merchantId || !transactionId) {
    return { ok: false, httpStatus: 400, error: 'Réponse de statut CinetPay incomplète.' };
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(`
      SELECT id, quantity, amount, currency, charged_amount, charged_currency,
             payment_country, payment_provider, provider_reference, status
      FROM vote_transactions
      WHERE payment_provider='CINETPAY' AND provider_reference=$1
      FOR UPDATE
    `, [merchantId]);
    if (!result.rows.length) {
      await client.query('ROLLBACK');
      return { ok: false, httpStatus: 404, error: 'Transaction CinetPay introuvable.' };
    }

    const vote = result.rows[0];
    if (expectedVoteId && String(vote.id) !== String(expectedVoteId)) {
      await client.query('ROLLBACK');
      return { ok: false, httpStatus: 409, error: 'La transaction CinetPay ne correspond pas à ce vote.' };
    }
    if (vote.status === 'confirmed') {
      await client.query('COMMIT');
      return { ok: true, status: 'SUCCESS', payment_confirmed: true, already_confirmed: true,
        vote_id: vote.id, quantity: vote.quantity };
    }

    const status = String(statusPayload.status || '').toUpperCase();
    if (status === 'SUCCESS' || Number(statusPayload.code) === 100) {
      const paidAmount = Number(statusPayload.amount ?? vote.charged_amount ?? vote.amount);
      const paidCurrency = String(statusPayload.currency || vote.charged_currency || vote.currency).toUpperCase();
      const expectedAmount = Number(vote.charged_amount ?? vote.amount);
      const expectedCurrency = String(vote.charged_currency || vote.currency).toUpperCase();
      if (!Number.isSafeInteger(paidAmount) || paidAmount !== expectedAmount || paidCurrency !== expectedCurrency) {
        await client.query('ROLLBACK');
        console.error('[CINETPAY] Montant/devise non conformes', {
          voteId: vote.id, paidAmount, expectedAmount, paidCurrency, expectedCurrency
        });
        return { ok: false, httpStatus: 400, error: 'Montant ou devise CinetPay non conforme.' };
      }
      const updated = await client.query(`
        UPDATE vote_transactions
        SET status='confirmed', confirmed_at=COALESCE(confirmed_at,NOW()),
            provider_transaction_id=$2, charged_amount=$3, net_amount=$3, charged_currency=$4
        WHERE id=$1 AND status='pending'
        RETURNING id, quantity
      `, [vote.id, transactionId, paidAmount, paidCurrency]);
      await client.query('COMMIT');
      return { ok: true, status: 'SUCCESS', payment_confirmed: true,
        already_confirmed: !updated.rows.length, vote_id: vote.id, quantity: vote.quantity };
    }

    if (['FAILED', 'EXPIRED', 'CANCELLED', 'CANCELED'].includes(status) ||
        [2003, 2010, 2005].includes(Number(statusPayload.code))) {
      await client.query(`
        UPDATE vote_transactions SET status='failed', provider_transaction_id=$2
        WHERE id=$1 AND status='pending'
      `, [vote.id, transactionId]);
      await client.query('COMMIT');
      return { ok: true, status: 'FAILED', payment_confirmed: false,
        vote_id: vote.id, quantity: vote.quantity };
    }

    await client.query('COMMIT');
    return { ok: true, status: status || 'PENDING', payment_confirmed: false,
      vote_id: vote.id, quantity: vote.quantity };
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

app.get('/api/payments/cinetpay/:voteId/status', asyncHandler(async (req, res) => {
  const voteId = String(req.params.voteId || '');
  if (!/^\d+$/.test(voteId)) return res.status(400).json({ error: 'Identifiant de vote invalide.' });
  const found = await pool.query(`
    SELECT id, provider_reference, payment_country, payment_operator, status
    FROM vote_transactions WHERE id=$1 AND payment_provider='CINETPAY'
  `, [voteId]);
  if (!found.rows.length || !found.rows[0].provider_reference) {
    return res.status(404).json({ error: 'Paiement CinetPay introuvable.' });
  }
  if (found.rows[0].status === 'confirmed') {
    return res.json({ status: 'SUCCESS', payment_confirmed: true, vote_id: voteId });
  }
  if (found.rows[0].status === 'failed' || found.rows[0].status === 'refunded') {
    return res.json({ status: 'FAILED', payment_confirmed: false, vote_id: voteId });
  }
  const country = found.rows[0].payment_country;
  const canonical = await getCinetpayPaymentStatus(found.rows[0].provider_reference, country,
    String(found.rows[0].payment_operator || '').toUpperCase() === 'CARD');
  const outcome = await applyCinetpayStatus(canonical, voteId);
  if (!outcome.ok) return res.status(outcome.httpStatus || 400).json({ error: outcome.error });
  return res.json({ status: outcome.status, payment_confirmed: outcome.payment_confirmed,
    vote_id: outcome.vote_id, quantity: outcome.quantity });
}));

app.get('/api/webhooks/cinetpay', (req, res) => {
  // CinetPay peut sonder l'URL en GET pour vérifier son accessibilité.
  return res.status(200).send('OK');
});

app.post('/api/webhooks/cinetpay', asyncHandler(async (req, res) => {
  const merchantId = String(req.body?.merchant_transaction_id || '').trim();
  const transactionId = String(req.body?.transaction_id || '').trim();
  const notifyToken = String(req.body?.notify_token || '').trim();
  if (!merchantId || !transactionId || !notifyToken) {
    return res.status(400).json({ error: 'Notification CinetPay incomplète.' });
  }

  const found = await pool.query(`
    SELECT id, notify_token, payment_country, payment_operator
    FROM vote_transactions
    WHERE payment_provider='CINETPAY' AND provider_reference=$1
    LIMIT 1
  `, [merchantId]);
  if (!found.rows.length) return res.status(503).json({ error: 'Transaction inconnue. Nouvelle tentative requise.' });
  const expectedToken = String(found.rows[0].notify_token || '');
  const receivedBuffer = Buffer.from(notifyToken);
  const expectedBuffer = Buffer.from(expectedToken);
  if (!expectedToken || receivedBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(receivedBuffer, expectedBuffer)) {
    return res.status(403).json({ error: 'Jeton de notification CinetPay invalide.' });
  }

  // Le webhook n'est qu'un signal : le statut canonique est relu auprès de CinetPay.
  const canonical = await getCinetpayPaymentStatus(merchantId, found.rows[0].payment_country,
    String(found.rows[0].payment_operator || '').toUpperCase() === 'CARD');
  if (String(canonical.transaction_id || '') !== transactionId) {
    return res.status(409).json({ error: 'Identifiant de transaction CinetPay incohérent.' });
  }
  const outcome = await applyCinetpayStatus(canonical, found.rows[0].id);
  if (!outcome.ok) return res.status(outcome.httpStatus || 400).json({ error: outcome.error });
  return res.status(200).json({ received: true, confirmed: outcome.payment_confirmed, status: outcome.status });
}));


// Détection du réseau guinéen à partir des plages de numérotation attribuées.
// Orange : 620-629 ; MTN : 660, 661, 662, 664, 666 et 668.
function inferGuineaOperator(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  const national = digits.startsWith('224') ? digits.slice(3) : digits;
  if (!/^\d{9}$/.test(national)) return null;
  const prefix = national.slice(0, 3);
  if (/^62[0-9]$/.test(prefix)) return 'ORANGE';
  if (['660', '661', '662', '664', '666', '668'].includes(prefix)) return 'MTN';
  return null;
}

app.post('/api/votes/prepare', optionalAuthenticate,
  asyncHandler(async (req, res) => {
    const candidateId = req.body.candidateId;
    const quantity = Number(req.body.quantity);
    const voterName = clean(req.body.name || (req.user && req.user.full_name));
    const voterEmail = clean(req.body.email || (req.user && req.user.email)).toLowerCase();
    const paymentCountry = String(req.body.paymentCountry || '').trim().toUpperCase();
    const phone = clean(req.body.phone);
    const operator = clean(req.body.operator).toUpperCase();

    if (!validId(candidateId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10000 ||
        !voterName || voterName.length > 120 || voterEmail.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(voterEmail)) {
      return res.status(400).json({ error: 'Nom, adresse e-mail, candidat ou nombre de votes invalide' });
    }

    const candidateResult = await pool.query(`
      SELECT ca.id, cat.competition_id, cat.status AS category_status,
             comp.status AS competition_status, comp.vote_price, comp.currency,
             comp.start_at, comp.end_at
      FROM candidates ca
      JOIN categories cat ON cat.id = ca.category_id
      JOIN competitions comp ON comp.id = cat.competition_id
      WHERE ca.id = $1
    `, [candidateId]);
    const candidate = candidateResult.rows[0];
    if (!candidate || candidate.competition_status !== 'published') {
      return res.status(400).json({ error: 'Vote indisponible : la compétition n’est pas publiée ou est clôturée' });
    }
    if (candidate.category_status === 'paused') {
      return res.status(400).json({ error: 'Cette catégorie est temporairement en pause. Les votes sont suspendus.' });
    }
    const now = Date.now();
    if ((candidate.start_at && now < Date.parse(candidate.start_at)) ||
        (candidate.end_at && now > Date.parse(candidate.end_at))) {
      return res.status(400).json({ error: 'La période de vote est fermée' });
    }

    const amount = Number(candidate.vote_price) * quantity;
    const currency = String(candidate.currency || '').toUpperCase();
    if (!Number.isFinite(amount) || amount <= 0 || !/^[A-Z]{3}$/.test(currency)) {
      return res.status(400).json({ error: 'Montant ou devise de la compétition invalide' });
    }

    // Routage convenu VOTIFY :
    // CinetPay = Centrafrique, Guinée équatoriale, Tchad, Niger et cartes bancaires.
    // Monerails = Guinée uniquement. SASPAY = tous les autres pays.
    const paymentType = String(req.body.paymentType || 'MOBILE').trim().toUpperCase();
    const isCardPayment = paymentType === 'CARD';
    if (!['MOBILE', 'CARD'].includes(paymentType)) {
      return res.status(400).json({ error: 'Mode de paiement invalide.' });
    }

    const cinetpayCountry = Object.prototype.hasOwnProperty.call(CINETPAY_COUNTRIES, paymentCountry);
    const useCinetpay = isCardPayment || cinetpayCountry;

    if (useCinetpay) {
      const cinetpayCurrency = isCardPayment
        ? currency
        : CINETPAY_COUNTRIES[paymentCountry].currency;
      if (!['XOF', 'XAF', 'GNF', 'CDF'].includes(cinetpayCurrency)) {
        return res.status(400).json({ error: 'CinetPay accepte uniquement XOF, XAF, GNF ou CDF pour ce compte.' });
      }
      if (!Number.isSafeInteger(amount) || amount <= 0) {
        return res.status(400).json({ error: 'Le montant CinetPay doit être un nombre entier positif.' });
      }
      if (!isCardPayment && currency !== cinetpayCurrency) {
        return res.status(400).json({
          error: `La compétition doit être configurée en ${cinetpayCurrency} pour les paiements depuis ${CINETPAY_COUNTRIES[paymentCountry].name}.`
        });
      }
      const accountCountry = isCardPayment
        ? String(process.env.CINETPAY_CARD_ACCOUNT_COUNTRY || '').toUpperCase()
        : paymentCountry;
      if (!accountCountry) {
        return res.status(503).json({ error: 'Configurez CINETPAY_CARD_ACCOUNT_COUNTRY pour les paiements Visa/Mastercard.' });
      }
      let accessToken;
      try {
        accessToken = await getCinetpayAccessToken(accountCountry, isCardPayment);
      } catch (error) {
        console.error('[CINETPAY] Authentification impossible:', error.message);
        return res.status(503).json({ error: error.message });
      }

      const inserted = await pool.query(`
        INSERT INTO vote_transactions
          (voter_id,voter_name,voter_email,candidate_id,competition_id,quantity,amount,currency,
           payment_provider,status,charged_amount,charged_currency,payment_country)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'CINETPAY','pending',$7,$8,$9)
        RETURNING id,candidate_id,competition_id,quantity,amount,currency,status
      `, [req.user ? req.user.id : null, voterName, voterEmail, candidateId,
        candidate.competition_id, quantity, amount, currency, accountCountry]);
      const vote = inserted.rows[0];
      const merchantTransactionId = `VTY${vote.id}`;
      const publicUrl = (process.env.VOTIFY_PUBLIC_URL || 'https://votify.cc').replace(/\/+$/, '');
      const notifyUrl = process.env.CINETPAY_NOTIFY_URL ||
        `${(process.env.VOTIFY_API_URL || '').replace(/\/+$/, '')}/api/webhooks/cinetpay`;
      if (!/^https:\/\//i.test(notifyUrl) || notifyUrl.length > 120 ||
          !/^https:\/\//i.test(publicUrl) || publicUrl.length > 100) {
        await pool.query(`UPDATE vote_transactions SET status='failed' WHERE id=$1 AND status='pending'`, [vote.id]);
        return res.status(503).json({ error: 'Configurez une URL publique HTTPS CinetPay valide (CINETPAY_NOTIFY_URL et VOTIFY_PUBLIC_URL).' });
      }
      try {
        const firstName = voterName.split(/\s+/)[0] || voterName;
        const lastName = voterName.split(/\s+/).slice(1).join(' ') || firstName;
        const paymentResponse = await fetch(
          `${(process.env.CINETPAY_BASE_URL || 'https://api.cinetpay.co').replace(/\/+$/, '')}/v1/payment`,
          {
            method: 'POST',
            headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              currency: cinetpayCurrency,
              merchant_transaction_id: merchantTransactionId,
              amount,
              lang: 'fr',
              designation: `Vote VOTIFY - ${quantity} voix`,
              ...(isCardPayment ? { payment_method: 'CARD' } : {}),
              client_email: voterEmail,
              client_first_name: firstName,
              client_last_name: lastName,
              ...(isCardPayment ? {} : { client_phone_number: phone || undefined }),
              success_url: `${publicUrl}/?cinetpay=return&vote=${vote.id}`,
              failed_url: `${publicUrl}/?cinetpay=failed&vote=${vote.id}`,
              notify_url: notifyUrl
            }),
            signal: AbortSignal.timeout(20000)
          }
        );
        const paymentPayload = await paymentResponse.json().catch(() => ({}));
        if (!paymentResponse.ok || Number(paymentPayload.code) !== 200 ||
            !paymentPayload.payment_url || !paymentPayload.notify_token) {
          const details = paymentPayload.message || paymentPayload.error || `HTTP ${paymentResponse.status}`;
          throw new Error(typeof details === 'string' ? details : JSON.stringify(details));
        }
        await pool.query(`
          UPDATE vote_transactions
          SET provider_reference=$1, provider_transaction_id=$2, notify_token=$3,
              charged_amount=$4, charged_currency=$5, payment_operator=$7
          WHERE id=$6 AND status='pending'
        `, [merchantTransactionId, String(paymentPayload.transaction_id || ''),
          String(paymentPayload.notify_token), amount, cinetpayCurrency, vote.id,
          isCardPayment ? 'CARD' : 'MOBILE_MONEY']);
        const directStatus = String(paymentPayload.details?.status || '').toUpperCase();
        if (directStatus === 'SUCCESS') {
          const canonical = await getCinetpayPaymentStatus(merchantTransactionId, accountCountry, isCardPayment);
          const outcome = await applyCinetpayStatus(canonical, vote.id);
          if (!outcome.ok) throw new Error(outcome.error);
          return res.status(201).json({ message: 'Paiement CinetPay confirmé.', provider: 'CINETPAY',
            vote, payment_confirmed: outcome.payment_confirmed });
        }
        if (directStatus === 'FAILED') {
          await pool.query(`UPDATE vote_transactions SET status='failed' WHERE id=$1 AND status='pending'`, [vote.id]);
          return res.status(402).json({ error: paymentPayload.details?.message || 'Paiement CinetPay échoué.' });
        }
        if (paymentPayload.details?.must_be_redirected === true) {
          return res.status(201).json({
            message: 'Paiement CinetPay préparé.',
            provider: 'CINETPAY',
            vote,
            payment_url: paymentPayload.payment_url,
            merchant_transaction_id: merchantTransactionId
          });
        }
        return res.status(201).json({
          message: paymentPayload.details?.message || 'Paiement CinetPay en attente.',
          provider: 'CINETPAY', vote, payment_url: paymentPayload.payment_url,
          merchant_transaction_id: merchantTransactionId
        });
      } catch (error) {
        await pool.query(`UPDATE vote_transactions SET status='failed' WHERE id=$1 AND status='pending'`, [vote.id]);
        console.error('[CINETPAY] Initialisation échouée:', error.message);
        return res.status(502).json({ error: 'Impossible de démarrer le paiement CinetPay.', details: error.message });
      }
    }

    // Monerails : Guinée uniquement (GNF). Aucun autre pays n'est routé vers Monerails.
    if (paymentCountry === 'GN') {
      const chargedCurrency = 'GNF';
      const normalizedPhone = String(phone || '').replace(/\D/g, '');
      const normalizedPayerPhone = normalizedPhone.startsWith('224') ? normalizedPhone : `224${normalizedPhone}`;
      const detectedOperator = inferGuineaOperator(normalizedPayerPhone);
      if (!/^224\d{9}$/.test(normalizedPayerPhone) || !detectedOperator) {
        return res.status(400).json({
          error: 'Préfixe guinéen non reconnu pour Orange ou MTN. Vérifiez le numéro Mobile Money.'
        });
      }
      if (operator && operator !== detectedOperator) {
        console.warn('[MONERAILS] Opérateur corrigé selon le préfixe du numéro', {
          submittedOperator: operator,
          detectedOperator,
          phonePrefix: normalizedPayerPhone.slice(3, 6)
        });
      }
      if (currency !== 'XOF') {
        return res.status(400).json({ error: 'Les compétitions destinées à la Guinée doivent être tarifées en FCFA (XOF).' });
      }
      const apiKey = process.env.MONERAILS_API_KEY;
      if (!apiKey) return res.status(503).json({ error: 'Configuration Monerails manquante.' });
      const quote = await getXofToGnfRate();
      const chargedAmount = Math.ceil(amount * quote.rate);
      if (!Number.isSafeInteger(chargedAmount) || chargedAmount <= 0) {
        return res.status(400).json({ error: 'Montant à encaisser invalide.' });
      }
      const inserted = await pool.query(`
        INSERT INTO vote_transactions
          (voter_id,voter_name,voter_email,candidate_id,competition_id,quantity,amount,currency,
           payment_provider,status,charged_amount,charged_currency,payment_country,payer_phone,
           payment_operator,fx_rate,fx_rate_source,fx_rate_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'MONERAILS','pending',$9,$10,$11,$12,$13,$14,$15,$16::timestamptz)
        RETURNING id,candidate_id,competition_id,quantity,amount,currency,status,charged_amount,charged_currency
      `, [req.user ? req.user.id : null, voterName, voterEmail, candidateId, candidate.competition_id,
        quantity, amount, currency, chargedAmount, chargedCurrency, paymentCountry, normalizedPayerPhone,
        detectedOperator, quote.rate, quote.source, quote.date]);
      const vote = inserted.rows[0];
      const baseUrl = (process.env.MONERAILS_BASE_URL || 'https://api.monerails.com/v1').replace(/\/+$/, '');
      try {
        const paymentResponse = await fetch(`${baseUrl}/collections`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', Accept: 'application/json',
            'Idempotency-Key': `votify-vote-${vote.id}` },
          body: JSON.stringify({
            amount: chargedAmount, currency: chargedCurrency, country: paymentCountry,
            operator: detectedOperator, phone: normalizedPayerPhone, customer: { name: voterName },
            client_reference: `votify_vote_${vote.id}`
          }),
          signal: AbortSignal.timeout(20000)
        });
        const responseText = await paymentResponse.text();
        let payload = {};
        try { payload = responseText ? JSON.parse(responseText) : {}; }
        catch (_) { payload = { raw_response: responseText.slice(0, 2000) }; }
        const collection = payload.data || payload;
        if (!paymentResponse.ok || !collection.id) {
          const providerMessage = payload?.error?.message || payload?.message || payload?.detail || payload?.error || `HTTP ${paymentResponse.status}`;
          throw new Error(typeof providerMessage === 'string' ? providerMessage : JSON.stringify(providerMessage));
        }
        await pool.query(`UPDATE vote_transactions SET provider_reference=$1 WHERE id=$2 AND status='pending'`,
          [String(collection.id), vote.id]);
        return res.status(201).json({
          message: 'Demande Mobile Money envoyée. Validez le paiement sur votre téléphone.',
          provider: 'MONERAILS', vote, collection_id: collection.id,
          status: collection.status || 'pending', next_action: collection.next_action || null,
          ussd_code: collection.next_action?.ussd_code || null,
          payment_url: collection.url || collection.next_action?.url || null,
          failure_message: collection.failure_message || null,
          charged_amount: chargedAmount, charged_currency: chargedCurrency,
          amount_xof: amount, amount_gnf: chargedAmount, exchange_rate: quote.rate, rate_date: quote.date
        });
      } catch (error) {
        await pool.query(`UPDATE vote_transactions SET status='failed' WHERE id=$1 AND status='pending'`, [vote.id]);
        console.error('[MONERAILS] Initialisation échouée:', error.message);
        return res.status(502).json({ error: 'Impossible de démarrer le paiement Monerails.' });
      }
    }

    // SASPAY : tous les pays restants en paiement Mobile Money.
    const apiKey = process.env.SASPAY_API_KEY;
    const baseUrl = (process.env.SASPAY_BASE_URL || 'https://api.saspay.me/api/v1').replace(/\/+$/, '');
    if (!apiKey) return res.status(500).json({ error: 'Configuration SASPAY manquante' });
    const voteResult = await pool.query(`
      INSERT INTO vote_transactions
        (voter_id,voter_name,voter_email,candidate_id,competition_id,quantity,amount,currency,payment_provider,status,payment_country)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'SASPAY','pending',$9)
      RETURNING id,candidate_id,competition_id,quantity,amount,currency,voter_name,voter_email,status,created_at
    `, [req.user ? req.user.id : null, voterName, voterEmail, candidateId, candidate.competition_id,
      quantity, amount, currency, paymentCountry || null]);
    const vote = voteResult.rows[0];
    try {
      const paymentResponse = await fetch(`${baseUrl}/checkout-sessions/`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          amount: amount.toFixed(2), currency, customer_email: voterEmail, customer_name: voterName,
          description: `Vote VOTIFY - ${quantity} voix`, fee_charge_mode: 'DEDUCTED',
          metadata: { vote_id: String(vote.id), competition_id: String(candidate.competition_id),
            candidate_id: String(candidateId), voter_name: voterName, voter_email: voterEmail },
          ...(process.env.VOTIFY_RETURN_URL ? { return_url: process.env.VOTIFY_RETURN_URL } : {})
        }), signal: AbortSignal.timeout(20000)
      });
      const responseText = await paymentResponse.text();
      let paymentData;
      try { paymentData = responseText ? JSON.parse(responseText) : {}; }
      catch (_) { paymentData = { raw_response: responseText }; }
      const session = paymentData.data || paymentData;
      if (!paymentResponse.ok) {
        const details = session.message || session.error || session.detail || session.errors ||
          paymentData.message || paymentData.error || paymentData.detail || responseText || 'SASPAY a refusé le paiement';
        throw new Error(`HTTP ${paymentResponse.status}: ${typeof details === 'string' ? details : JSON.stringify(details)}`);
      }
      const sessionId = session.id || session.session_id;
      const checkoutUrl = session.checkout_url;
      if (!sessionId || !checkoutUrl || !/^https:\/\//i.test(checkoutUrl)) {
        throw new Error('Réponse SASPAY incomplète : identifiant ou lien de paiement absent');
      }
      await pool.query(`UPDATE vote_transactions SET provider_reference=$1 WHERE id=$2 AND status='pending'`,
        [String(sessionId), vote.id]);
      return res.status(201).json({ message: 'Paiement préparé', vote, checkout_url: checkoutUrl, provider: 'SASPAY' });
    } catch (error) {
      await pool.query(`UPDATE vote_transactions SET status='failed' WHERE id=$1 AND status='pending'`, [vote.id]);
      console.error('SASPAY checkout error:', error.message || JSON.stringify(error));
      return res.status(502).json({ error: 'Impossible de démarrer le paiement SASPAY.', details: error.message || 'Erreur SASPAY inconnue' });
    }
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


// DEMANDES D'ACCÈS ORGANISATEUR EN ATTENTE
app.get('/api/admin/organizer-requests', authenticate, allowRoles('admin'),
  asyncHandler(async (req, res) => {
    const result = await pool.query(`
      SELECT id, full_name, email, country, created_at,
             organizer_request_status, organizer_requested_at
      FROM users
      WHERE organizer_request_status = 'pending'
      ORDER BY organizer_requested_at ASC
    `);
    res.json({ requests: result.rows });
  })
);

// APPROUVER OU REFUSER UNE DEMANDE ORGANISATEUR
app.patch('/api/admin/organizer-requests/:id', authenticate, allowRoles('admin'),
  asyncHandler(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({ error: 'Identifiant invalide' });
    }

    const decision = req.body.decision;
    if (!['approved', 'rejected'].includes(decision)) {
      return res.status(400).json({
        error: 'Décision invalide : utilisez approved ou rejected'
      });
    }

    const result = await pool.query(`
      UPDATE users
      SET role = CASE WHEN $1 = 'approved' THEN 'organizer' ELSE role END,
          organizer_request_status = $1,
          organizer_reviewed_at = NOW(),
          organizer_reviewed_by = $2,
          updated_at = NOW()
      WHERE id = $3
        AND organizer_request_status = 'pending'
        AND role = 'voter'
      RETURNING id, full_name, email, role, country,
                organizer_request_status, organizer_requested_at,
                organizer_reviewed_at
    `, [decision, req.user.id, req.params.id]);

    if (!result.rows.length) {
      return res.status(404).json({
        error: 'Demande introuvable ou déjà traitée'
      });
    }

    const user = result.rows[0];
    let emailSent = false;

    try {
      emailSent = await sendOrganizerEmail(user, decision);
    } catch (error) {
      console.error('VOTIFY organizer decision email error:', error.message);
    }

    res.json({
      message: decision === 'approved'
        ? 'Demande approuvée. Accès organisateur activé.'
        : 'Demande refusée. Le compte membre reste actif.',
      user,
      emailSent
    });
  })
);

// LISTE DES UTILISATEURS
app.get('/api/admin/users', authenticate, allowRoles('admin'),
  asyncHandler(async (req, res) => {
    const result = await pool.query(`
      SELECT u.id, u.full_name, u.email, u.role, u.country, u.status,
             u.can_manage_jury_points, u.created_at,
             COALESCE((SELECT json_agg(us.service ORDER BY us.service)
                       FROM user_services us WHERE us.user_id = u.id AND us.enabled = TRUE), '[]'::json) AS services
      FROM users u ORDER BY u.created_at DESC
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
    const canManageJuryPoints = req.body.can_manage_jury_points;

    if (canManageJuryPoints !== undefined && typeof canManageJuryPoints !== 'boolean') {
      return res.status(400).json({ error: 'Permission jury invalide.' });
    }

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

    let previousJuryPermission = null;
    if (canManageJuryPoints !== undefined) {
      const previous = await pool.query(
        'SELECT role, can_manage_jury_points FROM users WHERE id = $1',
        [req.params.id]
      );
      if (!previous.rows.length) {
        return res.status(404).json({ error: 'Utilisateur introuvable' });
      }
      if (previous.rows[0].role !== 'organizer') {
        return res.status(400).json({ error: 'Cette autorisation concerne uniquement les organisateurs.' });
      }
      previousJuryPermission = Boolean(previous.rows[0].can_manage_jury_points);
    }

    const result = await pool.query(`
      UPDATE users SET
        role = COALESCE($1, role),
        status = COALESCE($2, status),
        can_manage_jury_points = COALESCE($3, can_manage_jury_points),
        updated_at = NOW()
      WHERE id = $4
      RETURNING id, full_name, email, role, country, status, can_manage_jury_points
    `, [role || null, status || null,
        canManageJuryPoints === undefined ? null : canManageJuryPoints,
        req.params.id]);

    if (!result.rows.length) {
      return res.status(404).json({ error: 'Utilisateur introuvable' });
    }

    if (canManageJuryPoints !== undefined && previousJuryPermission !== canManageJuryPoints) {
      await pool.query(`
        INSERT INTO jury_access_history (organizer_id, admin_id, enabled)
        VALUES ($1, $2, $3)
      `, [req.params.id, req.user.id, canManageJuryPoints]);
    }

    res.json({ user: result.rows[0] });
  })
);

// HISTORIQUE DES AUTORISATIONS D’ACCÈS À L’ESPACE JURY
app.get('/api/admin/jury-access-history', authenticate, allowRoles('admin'),
  asyncHandler(async (req, res) => {
    const result = await pool.query(`
      SELECT h.id, h.enabled, h.created_at,
             o.full_name AS organizer_name, o.email AS organizer_email,
             a.full_name AS admin_name, a.email AS admin_email
      FROM jury_access_history h
      JOIN users o ON o.id = h.organizer_id
      LEFT JOIN users a ON a.id = h.admin_id
      ORDER BY h.created_at DESC
      LIMIT 200
    `);
    res.json({ history: result.rows });
  })
);

// LISTE ADMIN DES COMPÉTITIONS
app.get('/api/admin/competitions', authenticate, allowRoles('admin'),
  asyncHandler(async (req, res) => {
    const result = await pool.query(`
      SELECT c.*, u.full_name AS organizer_name,
        COALESCE(v.total_votes, 0)::bigint AS total_votes,
        COALESCE(v.confirmed_amount, 0)::numeric AS confirmed_amount,
        COALESCE(ca.candidate_count, 0)::int AS candidate_count
      FROM competitions c
      JOIN users u ON u.id = c.organizer_id
      LEFT JOIN (
        SELECT competition_id,
          SUM(quantity) FILTER (WHERE status = 'confirmed') AS total_votes,
          SUM(amount) FILTER (WHERE status = 'confirmed') AS confirmed_amount
        FROM vote_transactions
        GROUP BY competition_id
      ) v ON v.competition_id = c.id
      LEFT JOIN (
        SELECT cat.competition_id, COUNT(cand.id) AS candidate_count
        FROM categories cat
        LEFT JOIN candidates cand ON cand.category_id = cat.id
        GROUP BY cat.competition_id
      ) ca ON ca.competition_id = c.id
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

