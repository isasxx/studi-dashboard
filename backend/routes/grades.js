const express = require('express');
const db = require('../db');

const router = express.Router();


/**
 * Rundet eine Zahl auf zwei Nachkommastellen.
 * @param {number} x Zahl
 * @returns {number} gerundete Zahl
 */
function round2(x) {
  return Math.round(x * 100) / 100;
}

/**
 * Berechnet den nach ECTS gewichteten Durchschnitt.
 * @param {Array<{grade: number, ects: number}>} entries benotete Einträge
 * @returns {number|null} Durchschnitt oder null ohne Einträge
 */
function weightedAverage(entries) {
  const ects = entries.reduce((sum, e) => sum + e.ects, 0);
  if (ects === 0) return null;
  const sum = entries.reduce((s, e) => s + e.grade * e.ects, 0);
  return round2(sum / ects);
}

/**
 * Prüft die Eingaben für eine Note und bereitet sie zum Speichern auf.
 * @param {object} body übermittelte Daten
 * @returns {{error: string}|{grade: number|null, passed: number}} Fehler oder geprüfte Daten
 */
function parseGrade(body) {
  const module = db.prepare('SELECT id FROM modules WHERE id = ?').get(Number(body.moduleId));
  if (!module) {
    return { error: 'Modul existiert nicht' };
  }
  if (body.attempt !== undefined && !(Number(body.attempt) >= 1 && Number(body.attempt) <= 4)) {
    return { error: 'attempt muss 1, 2, 3 oder 4 sein' };
  }

  if (body.grade === null || body.grade === undefined) {
    if (typeof body.passed !== 'boolean') {
      return { error: 'Ohne Note muss passed (true oder false) angegeben werden' };
    }
    return { grade: null, passed: body.passed ? 1 : 0 };
  }

  const grade = Number(body.grade);
  const hasTwoDecimals = Math.abs(Math.round(grade * 100) - grade * 100) < 1e-9;
  if (!Number.isFinite(grade) || grade < 1 || grade > 5 || !hasTwoDecimals) {
    return { error: 'grade muss eine Zahl von 1,0 bis 5,0 mit höchstens zwei Nachkommastellen sein' };
  }
  return { grade, passed: grade <= 4.0 ? 1 : 0 };
}

/**
 * Lädt alle Noten eines Nutzers mit den Daten des Moduls.
 * @param {number} userId ID des Nutzers
 * @returns {Array<object>} Noten
 */
function loadGrades(userId) {
  return db
    .prepare(
      `SELECT grades.*, modules.name AS moduleName, modules.semester, modules.ects
       FROM grades JOIN modules ON modules.id = grades.moduleId
       WHERE grades.userId = ?
       ORDER BY modules.semester, modules.name, grades.attempt`
    )
    .all(userId)
    .map(g => ({
      ...g,
      passed: Boolean(g.passed),
      graded: g.grade !== null,
      status: g.passed ? 'bestanden' : 'nicht bestanden'
    }));
}

/**
 * Liefert die Noten des Nutzers, optional gefiltert nach Semester und Status. GET /grades
 * @param {import('express').Request} req Anfrage
 * @param {import('express').Response} res Antwort
 */
router.get('/', (req, res) => {
  const { semester, status } = req.query;
  let grades = loadGrades(req.user.id);
  if (semester) grades = grades.filter(g => g.semester === Number(semester));
  if (status) grades = grades.filter(g => g.status === status);
  res.json(grades);
});

/**
 * Liefert Schnitt, ECTS Fortschritt und die nötige Note für einen Zielschnitt. GET /grades/summary
 * @param {import('express').Request} req Anfrage
 * @param {import('express').Response} res Antwort
 */
router.get('/summary', (req, res) => {
  const grades = loadGrades(req.user.id);
  const modules = db.prepare('SELECT * FROM modules').all();

  const passed = grades.filter(g => g.passed);
  const passedGraded = passed.filter(g => g.graded);
  const passedIds = new Set(passed.map(g => g.moduleId));

  const ectsDone = passed.reduce((sum, g) => sum + g.ects, 0);
  const ectsTotal = modules.reduce((sum, m) => sum + m.ects, 0);
  const openModules = modules.filter(m => !passedIds.has(m.id));
  const openEcts = openModules.reduce((sum, m) => sum + m.ects, 0);

  const summary = {
    average: weightedAverage(passedGraded),
    ectsDone,
    ectsTotal,
    progress: ectsTotal > 0 ? round2(ectsDone / ectsTotal) : 0,
    passedModules: passed.length,
    openModules: openModules.length
  };

  if (req.query.target !== undefined) {
    const target = Number(req.query.target);
    if (!(target >= 1.0 && target <= 4.0)) {
      return res.status(400).json({ error: 'target muss zwischen 1.0 und 4.0 liegen' });
    }
    if (openEcts === 0) {
      summary.goal = { target, required: null, reachable: summary.average !== null && summary.average <= target };
    } else {
      const gradedEcts = passedGraded.reduce((s, g) => s + g.ects, 0);
      const doneSum = passedGraded.reduce((s, g) => s + g.grade * g.ects, 0);
      const required = round2((target * (gradedEcts + openEcts) - doneSum) / openEcts);
      summary.goal = { target, required, reachable: required >= 1.0 };
    }
  }

  res.json(summary);
});

/**
 * Trägt eine Note ein. POST /grades
 * @param {import('express').Request} req Anfrage
 * @param {import('express').Response} res Antwort
 */
router.post('/', (req, res) => {
  const parsed = parseGrade(req.body);
  if (parsed.error) {
    return res.status(400).json({ error: parsed.error });
  }
  const { moduleId, attempt, date } = req.body;
  const info = db
    .prepare('INSERT INTO grades (userId, moduleId, grade, passed, attempt, date) VALUES (?, ?, ?, ?, ?, ?)')
    .run(req.user.id, Number(moduleId), parsed.grade, parsed.passed, Number(attempt) || 1, date ?? null);
  const created = loadGrades(req.user.id).find(g => g.id === info.lastInsertRowid);
  res.status(201).json(created);
});

/**
 * Ändert eine Note. PUT /grades/:id
 * @param {import('express').Request} req Anfrage
 * @param {import('express').Response} res Antwort
 */
router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM grades WHERE id = ? AND userId = ?').get(id, req.user.id);
  if (!existing) {
    return res.status(404).json({ error: 'Note nicht gefunden' });
  }
  const parsed = parseGrade(req.body);
  if (parsed.error) {
    return res.status(400).json({ error: parsed.error });
  }
  const { moduleId, attempt, date } = req.body;
  db.prepare(
    'UPDATE grades SET moduleId = ?, grade = ?, passed = ?, attempt = ?, date = ? WHERE id = ?'
  ).run(Number(moduleId), parsed.grade, parsed.passed, Number(attempt) || existing.attempt, date ?? existing.date, id);
  res.json(loadGrades(req.user.id).find(g => g.id === id));
});

/**
 * Löscht eine Note. DELETE /grades/:id
 * @param {import('express').Request} req Anfrage
 * @param {import('express').Response} res Antwort
 */
router.delete('/:id', (req, res) => {
  const info = db
    .prepare('DELETE FROM grades WHERE id = ? AND userId = ?')
    .run(Number(req.params.id), req.user.id);
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Note nicht gefunden' });
  }
  res.status(204).end();
});

module.exports = router;
