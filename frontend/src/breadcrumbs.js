// Zusätzliche Einträge für die Brotkrumen, die eine Seite selbst setzen kann,
// z. B. den Kurs im Stundenplan oder den Stapel im Lernmodus.
import { reactive } from 'vue';

/**
 * insert: Einträge zwischen der übergeordneten Seite und der aktuellen Seite
 *         (z. B. Übersicht › Stapel › **Statistik** › Lernmodus)
 * append: Einträge nach der aktuellen Seite
 *         (z. B. Übersicht › Stundenplan › **Informatik › 3. Semester › Kurs B**)
 * Jeder Eintrag: { title: string, to?: string } – mit "to" wird er ein Link.
 */
export const crumbExtra = reactive({ insert: [], append: [] });

/**
 * Setzt die zusätzlichen Brotkrumen der aktuellen Seite. Leere Titel werden weggelassen.
 * @param {{insert?: Array<{title: string, to?: string}>, append?: Array<{title: string, to?: string}>}} extra
 */
export function setBreadcrumb({ insert = [], append = [] } = {}) {
  crumbExtra.insert = insert.filter(c => c.title);
  crumbExtra.append = append.filter(c => c.title);
}
