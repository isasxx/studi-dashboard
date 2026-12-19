import { getAuth } from './api';

/**
 * Liefert den Schlüssel für den Lernverlauf des angemeldeten Kontos.
 * @returns {string} Schlüssel im LocalStorage
 */
function storageKey() {
  return `learnHistory:${getAuth()?.email || ''}`;
}

/**
 * Liest den Lernverlauf.
 * @returns {Array<{id: string, date: string, deckId: number, deckTitle: string, right: number, wrong: number}>} Einträge des Lernverlaufs
 */
export function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(storageKey())) || [];
  } catch {
    return [];
  }
}

/**
 * Speichert den Lernverlauf im LocalStorage.
 * @param {Array<object>} history Einträge des Lernverlaufs
 */
function saveHistory(history) {
  try {
    localStorage.setItem(storageKey(), JSON.stringify(history));
  } catch {
  }
}

/**
 * Speichert das Ergebnis einer Lernrunde im Lernverlauf.
 * @param {{deckId: number, deckTitle: string, results: Array<{cardId: number, known: boolean}>}} round Ergebnis der Runde
 */
export function addSession(round) {
  const history = getHistory();
  const today = new Date().toISOString().slice(0, 10);
  let entry = history.find(h => h.date === today && h.deckId === round.deckId);

  if (!entry) {
    entry = { id: crypto.randomUUID(), date: today, deckId: round.deckId };
    history.unshift(entry);
  }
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
 * Löscht einen Eintrag aus dem Lernverlauf.
 * @param {string} id ID des Eintrags
 */
export function deleteSession(id) {
  saveHistory(getHistory().filter(h => h.id !== id));
}
