import { API_URL } from '../config';

let token = null;
let onUnauthorized = null;

export const setToken = (t) => {
  token = t;
};
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

function extractMessage(data, status) {
  if (data && typeof data === 'object') {
    const d = data.detail ?? data.mensaje ?? data.message;
    if (typeof d === 'string') return d;
    if (Array.isArray(d)) {
      return d.map((x) => x.msg || JSON.stringify(x)).join('\n');
    }
  }
  if (typeof data === 'string' && data) return data;
  return `Error del servidor (${status}).`;
}

export async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (e) {
    throw new ApiError(
      'No se pudo conectar con el servidor. Verifica tu conexión y la URL de la API.',
      0
    );
  } finally {
    clearTimeout(timer);
  }

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    if (res.status === 401 && auth && onUnauthorized) onUnauthorized();
    throw new ApiError(extractMessage(data, res.status), res.status, data);
  }
  return data;
}
