export const PLAN_WIDTH = 2220;
export const PLAN_HEIGHT = 1372;

export const BUILDINGS = [
  { id: '1', label: [800, 572], info: ['Mensa (Erdgeschoss)', 'Cafeteria (1. Obergeschoss)'] },
  { id: '6A', label: [665, 782], info: ['Infothek (Raum 0.23)'] },
  { id: '6B', label: [625, 890], info: ['Bibliothek (Raum 171)'] },
  { id: '6C', label: [433, 1050], info: [] },
  { id: '5', label: [100, 1120], info: [] },
  { id: '14', label: [1475, 825], info: [] }
];

/**
 * Ermittelt das Haus aus einer Raumangabe.
 * @param {string} room Raumangabe
 * @returns {string|null} Hausnummer oder null
 */
export function buildingFromRoom(room) {
  const match = String(room || '').trim().match(/^(\d+[A-Za-z]?)\./);
  if (!match) return null;
  const id = match[1].toUpperCase();
  return BUILDINGS.some(b => b.id === id) ? id : null;
}
