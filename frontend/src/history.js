// Lernverlauf im LocalStorage des Browsers (bleibt auch nach dem Schließen erhalten)
import { getAuth } from './api';

/**
 * Schlüssel für den Lernverlauf: pro Konto ein eigener, damit sich Konten im selben Browser nicht vermischen.
 * @returns {string} z. B. "learnHistory:demo@example.com"
 */
function storageKey() {
  return `learnHistory:${getAuth()?.email || ''}`;
}

/**
 * Liest den gesamten Lernverlauf (Read).
 * @returns {Array<{id: string, date: string, deckId: number, deckTitle: string, right: number, wrong: number}>}
 */
export function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(storageKey())) || [];
  } catch {
    return [];
  }
}

/**
 * Schreibt den Verlauf zurück in den LocalStorage.
 * @param {Array<object>} history
 */
function saveHistory(history) {
  try {
    localStorage.setItem(storageKey(), JSON.stringify(history));
  } catch {
    // Speicher voll oder gesperrt (z. B. privater Modus) – dann eben ohne Verlauf
  }
}

/**
 * Speichert das Ergebnis einer Lernrunde.
 * Pro Stapel und Tag gibt es einen Eintrag. Jede Karte zählt darin nur einmal, und zwar mit
 * ihrer letzten Antwort: Wer eine Karte erst falsch und beim Wiederholen richtig hat, hat sie richtig.
 * Gibt es den Eintrag schon, wird er aktualisiert (Update), sonst neu angelegt (Create).
 * @param {{deckId: number, deckTitle: string, results: Array<{cardId: number, known: boolean}>}} round
 */
export function addSession(round) {
  const history = getHistory();
  const today = new Date().toISOString().slice(0, 10);
  let entry = history.find(h => h.date === today && h.deckId === round.deckId);

  if (!entry) {
    entry = { id: crypto.randomUUID(), date: today, deckId: round.deckId };
    history.unshift(entry);
  }
  // Ältere Einträge ohne Karten-Liste werden neu begonnen
  if (!entry.cards) entry.cards = {};

  for (const r of round.results) {
    entry.cards[r.cardId] = r.known;
  }
  const answers = Object.values(entry.cards);
  entry.deckTitle = round.deckTitle;
  entry.right = answers.filter(known => known).length;
  entry.wrong = answers.length - entry.right;
  saveHistory(history);
}

/**
 * Löscht einen einzelnen Eintrag aus dem Verlauf (Delete).
 * @param {string} id
 */
export function deleteSession(id) {
  saveHistory(getHistory().filter(h => h.id !== id));
}
