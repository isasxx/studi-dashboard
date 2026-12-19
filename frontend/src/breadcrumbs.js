import { reactive } from 'vue';

export const crumbExtra = reactive({ insert: [], append: [] });

/**
 * Setzt die zusätzlichen Einträge der Brotkrumen für die aktuelle Seite.
 * @param {{insert?: Array<{title: string, to?: string}>, append?: Array<{title: string, to?: string}>}} extra zusätzliche Einträge
 */
export function setBreadcrumb({ insert = [], append = [] } = {}) {
  crumbExtra.insert = insert.filter(c => c.title);
  crumbExtra.append = append.filter(c => c.title);
}
