const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const db = require('../db');

// bcrypt ist absichtlich langsam (Schutz gegen das Durchprobieren von Passwörtern).
// Damit nicht jede einzelne Anfrage darauf warten muss, merkt sich der Server für
// 10 Minuten, dass diese Zugangsdaten schon geprüft wurden – nur im Arbeitsspeicher,
// und nur als Hash, nie das Passwort selbst.
const CACHE_MS = 10 * 60 * 1000;
const verified = new Map(); // userId -> { token, expires }

/**
 * Fingerabdruck aus Passwort und gespeichertem Hash. Ändert sich das Passwort,
 * passt der Fingerabdruck nicht mehr und es wird wieder mit bcrypt geprüft.
 * @param {string} password
 * @param {string} passwordHash
 * @returns {Buffer}
 */
function fingerprint(password, passwordHash) {
  return crypto.createHash('sha256').update(`${password}:${passwordHash}`).digest();
}

/**
 * Prüft das Passwort: erst im Zwischenspeicher, sonst mit bcrypt.
 * @param {{id: number, passwordHash: string}} user
 * @param {string} password
 * @returns {boolean}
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
 * Prüft die Anmeldung per HTTP Basic Auth.
 * Erwartet den Header "Authorization: Basic <base64(email:passwort)>".
 * Bei Erfolg steht der angemeldete Nutzer danach in req.user, sonst antwortet sie mit 401.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next - ruft den eigentlichen Endpoint auf
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Basic ')) {
    return unauthorized(res);
  }

  // "Basic ZGVtb0BleGFtcGxlLmNvbTpkZW1vMTIzNA==" -> "demo@example.com:demo1234"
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
 * Antwortet mit 401 Unauthorized.
 * @param {import('express').Response} res
 */
function unauthorized(res) {
  res.set('WWW-Authenticate', 'Basic realm="Studi-Dashboard"');
  res.status(401).json({ error: 'Nicht angemeldet oder falsche Zugangsdaten' });
}

module.exports = requireAuth;
