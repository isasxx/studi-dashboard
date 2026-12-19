const STORAGE_KEY = 'auth';

/**
 * Liest die gespeicherten Zugangsdaten.
 * @returns {{email: string, password: string, name: string}|null} Zugangsdaten oder null
 */
export function getAuth() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

/**
 * Speichert die Zugangsdaten für die aktuelle Sitzung.
 * @param {{email: string, password: string, name: string}} auth Zugangsdaten
 */
export function setAuth(auth) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
}

/**
 * Löscht die gespeicherten Zugangsdaten.
 */
export function clearAuth() {
  sessionStorage.removeItem(STORAGE_KEY);
}

/**
 * Wandelt Text in Base64 um.
 * @param {string} text Text
 * @returns {string} Text in Base64
 */
function toBase64(text) {
  const bytes = new TextEncoder().encode(text);
  return btoa(String.fromCharCode(...bytes));
}

/**
 * Sendet eine Anfrage mit Basic Auth an das Backend.
 * @param {string} path Pfad des Endpoints
 * @param {{method?: string, body?: object}} [options] Methode und Body
 * @returns {Promise<any>} Antwort des Servers
 * @throws {Error} Fehlermeldung des Servers
 */
export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  const auth = getAuth();
  if (auth) {
    headers.Authorization = 'Basic ' + toBase64(`${auth.email}:${auth.password}`);
  }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch('/api' + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  if (response.status === 204) {
    return null;
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.error || `Fehler ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return data;
}
