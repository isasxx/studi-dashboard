const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const db = require('../db');

const CACHE_MS = 10 * 60 * 1000;
const verified = new Map();

/**
 * Berechnet einen Fingerabdruck aus Passwort und gespeichertem Hash.
 * @param {string} password Passwort aus der Anfrage
 * @param {string} passwordHash gespeicherter Hash des Nutzers
 * @returns {Buffer} SHA256 Fingerabdruck
 */
function fingerprint(password, passwordHash) {
  return crypto.createHash('sha256').update(`${password}:${passwordHash}`).digest();
}

/**
 * Prüft das Passwort zuerst im Zwischenspeicher und sonst mit bcrypt.
 * @param {{id: number, passwordHash: string}} user Nutzer aus der Datenbank
 * @param {string} password Passwort aus der Anfrage
 * @returns {boolean} true bei korrektem Passwort
 */
function checkPassword(user, password) {
  const token = fingerprint(password, user.passwordHash);
  const cached = verified.get(user.id);
  if (cached && cached.expires > Date.now() && crypto.timingSafeEqual(cached.token, token)) {
    return true;
  }
  if (!bcrypt.compareSync(password, user.passwordHash)) {
    return false;
  }
  verified.set(user.id, { token, expires: Date.now() + CACHE_MS });
  return true;
}

/**
 * Prüft die Anmeldung per HTTP Basic Auth und speichert den angemeldeten Nutzer in req.user.
 * @param {import('express').Request} req Anfrage
 * @param {import('express').Response} res Antwort
 * @param {import('express').NextFunction} next Aufruf des nächsten Handlers
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Basic ')) {
    return unauthorized(res);
  }

  const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
  const separator = decoded.indexOf(':');
  const email = decoded.slice(0, separator);
  const password = decoded.slice(separator + 1);

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !checkPassword(user, password)) {
    return unauthorized(res);
  }

  req.user = { id: user.id, email: user.email, name: user.name };
  next();
}

/**
 * Antwortet mit Status 401 und dem Header WWW Authenticate.
 * @param {import('express').Response} res Antwort
 */
function unauthorized(res) {
  res.set('WWW-Authenticate', 'Basic realm="Studi-Dashboard"');
  res.status(401).json({ error: 'Nicht angemeldet oder falsche Zugangsdaten' });
}

module.exports = requireAuth;
