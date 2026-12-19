/**
 * Formatiert eine Note mit Komma.
 * @param {number|null} grade Note
 * @returns {string} formatierte Note
 */
export function formatGrade(grade) {
  if (grade === null || grade === undefined) return '–';
  const text = grade.toFixed(2);
  return (text.endsWith('0') ? text.slice(0, -1) : text).replace('.', ',');
}
