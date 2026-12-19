const express = require('express');
const ical = require('node-ical');
const db = require('../db');
const courses = require('../courses');

const router = express.Router();

const REFRESH_MINUTES = Number(process.env.TIMETABLE_REFRESH_MINUTES) || 30;
const MAX_AGE_MS = REFRESH_MINUTES * 60 * 1000;

/**
 * Sucht den Kurs zu einer gespeicherten Stundenplanadresse.
 * @param {string} url Adresse der Kalenderdatei
 * @returns {object|null} Kurs oder null
 */
function courseForUrl(url) {
  const course = courses.find(c => c.url === url);
  if (!course) return null;
  const { url: _url, ...publicData } = course;
  return publicData;
}

/**
 * Lädt die Kalenderdatei von der HWR herunter.
 * @param {string} url Adresse der Kalenderdatei
 * @returns {Promise<string>} Inhalt der Kalenderdatei
 * @throws {Error} HWR nicht erreichbar oder keine Kalenderdatei
 */
async function downloadIcs(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (response.status === 404) {
    throw Object.assign(new Error('Dieser Kurs existiert nicht'), { notFound: true });
  }
  if (!response.ok) {
    throw new Error(`Der HWR-Server antwortet mit Fehler ${response.status}`);
  }
  const text = await response.text();
  if (!text.includes('BEGIN:VCALENDAR')) {
    throw Object.assign(new Error('Dieser Kurs existiert nicht'), { notFound: true });
  }
  return text;
}

/**
 * Liest den Text aus einem Feld der Kalenderdatei.
 * @param {string|{val: string}|undefined} value Feld der Kalenderdatei
 * @returns {string} Text des Feldes
 */
function text(value) {
  if (!value) return '';
  return typeof value === 'object' ? String(value.val ?? '') : String(value);
}

/**
 * Zerlegt den Titel eines HWR Termins in Art, Modulnummer, Modulname, Lehrende, Raum und Hinweis.
 * @param {string} summary Titel des Termins
 * @param {string} location Ort des Termins
 * @returns {{type: string, code: string, title: string, lecturer: string, room: string, note: string}} Teile des Termins
 */
function parseHwrSummary(summary, location) {
  const cleanRoom = value => value.replace(/^CL:\s*/, '').trim();
  const parts = summary.split(';').map(part => part.trim());

  if (parts.length < 3) {
    return { type: '', code: '', title: summary, lecturer: '', room: cleanRoom(location), note: '' };
  }

  const [type, name, lecturer = '', room = '', note = ''] = parts;
  const match = name.match(/^([A-Z]+\d+)\s*-\s*(.+)$/);
  return {
    type,
    code: match ? match[1] : '',
    title: match ? match[2] : name,
    lecturer,
    room: cleanRoom(room || location),
    note
  };
}

/**
 * Liest alle Termine eines Zeitraums aus der Kalenderdatei.
 * @param {string} ics Inhalt der Kalenderdatei
 * @param {Date} from Beginn des Zeitraums
 * @param {Date} to Ende des Zeitraums
 * @returns {Array<object>} Termine
 */
function eventsInRange(ics, from, to) {
  const calendar = ical.sync.parseICS(ics);
  const events = [];
  for (const entry of Object.values(calendar)) {
    if (entry.type !== 'VEVENT') continue;
    for (const instance of ical.expandRecurringEvent(entry, { from, to })) {
      events.push({
        start: instance.start.toISOString(),
        end: instance.end.toISOString(),
        ...parseHwrSummary(text(instance.summary || entry.summary), text(entry.location))
      });
    }
  }
  return events.sort((a, b) => a.start.localeCompare(b.start));
}

/**
 * Speichert Adresse und Inhalt des Stundenplans eines Nutzers.
 * @param {number} userId ID des Nutzers
 * @param {string} url Adresse der Kalenderdatei
 * @param {string} ics Inhalt der Kalenderdatei
 */
function saveTimetable(userId, url, ics) {
  db.prepare(
    `INSERT INTO timetables (userId, url, ics, fetchedAt) VALUES (?, ?, ?, ?)
     ON CONFLICT(userId) DO UPDATE SET url = excluded.url, ics = excluded.ics, fetchedAt = excluded.fetchedAt`
  ).run(userId, url, ics, new Date().toISOString());
}

/**
 * Lädt alle gespeicherten Stundenpläne neu von der HWR.
 * @returns {Promise<number>} Anzahl der aktualisierten Stundenpläne
 */
async function refreshAll() {
  const timetables = db.prepare('SELECT userId, url FROM timetables').all();
  let updated = 0;
  for (const t of timetables) {
    try {
      saveTimetable(t.userId, t.url, await downloadIcs(t.url));
      updated++;
    } catch {
    }
  }
  return updated;
}

/**
 * Startet die regelmäßige Aktualisierung der Stundenpläne im Hintergrund.
 * @returns {NodeJS.Timeout} Timer der Aktualisierung
 */
function startAutoRefresh() {
  const timer = setInterval(refreshAll, MAX_AGE_MS);
  timer.unref();
  return timer;
}

/**
 * Liefert alle auswählbaren Kurse. GET /timetable/courses
 * @param {import('express').Request} req Anfrage
 * @param {import('express').Response} res Antwort
 */
router.get('/courses', (req, res) => {
  res.json(courses.map(({ url, ...course }) => course));
});

/**
 * Liefert die Termine des gewählten Kurses für einen Zeitraum. GET /timetable
 * @param {import('express').Request} req Anfrage
 * @param {import('express').Response} res Antwort
 */
router.get('/', async (req, res) => {
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const { from, to } = req.query;
  if (!datePattern.test(from || '') || !datePattern.test(to || '')) {
    return res.status(400).json({ error: 'from und to müssen im Format JJJJ-MM-TT angegeben werden' });
  }

  const saved = db.prepare('SELECT * FROM timetables WHERE userId = ?').get(req.user.id);
  if (!saved) {
    return res.json({ configured: false, events: [] });
  }

  let ics = saved.ics;
  let fetchedAt = saved.fetchedAt;
  let stale = false;

  const tooOld = Date.now() - new Date(saved.fetchedAt).getTime() > MAX_AGE_MS;
  if (tooOld || req.query.refresh === 'true') {
    try {
      ics = await downloadIcs(saved.url);
      saveTimetable(req.user.id, saved.url, ics);
      fetchedAt = new Date().toISOString();
    } catch {
      stale = true;
    }
  }

  try {
    const events = eventsInRange(ics, new Date(from), new Date(to));
    res.json({ configured: true, course: courseForUrl(saved.url), fetchedAt, stale, events });
  } catch {
    res.status(500).json({ error: 'Der gespeicherte Stundenplan konnte nicht gelesen werden' });
  }
});

/**
 * Wählt einen Kurs aus und lädt dessen Stundenplan. PUT /timetable
 * @param {import('express').Request} req Anfrage
 * @param {import('express').Response} res Antwort
 */
router.put('/', async (req, res) => {
  const course = courses.find(c => c.id === req.body.courseId);
  if (!course) {
    return res.status(400).json({ error: 'Diesen Kurs gibt es nicht' });
  }

  let ics;
  try {
    ics = await downloadIcs(course.url);
    ical.sync.parseICS(ics);
  } catch (e) {
    if (e.notFound) {
      return res.status(404).json({ error: e.message });
    }
    return res.status(502).json({ error: `Stundenplan konnte nicht geladen werden: ${e.message}` });
  }

  saveTimetable(req.user.id, course.url, ics);
  res.json({ configured: true, course: courseForUrl(course.url), fetchedAt: new Date().toISOString() });
});

module.exports = router;
module.exports.startAutoRefresh = startAutoRefresh;
