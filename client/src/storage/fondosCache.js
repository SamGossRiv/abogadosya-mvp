import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * La API mostrada no tiene un GET para listar cuentas de fondos, así que cada
 * respuesta de POST/PATCH se guarda en una caché local. Si luego agregas
 * GET /cuentas-fondos, el servicio la fusiona automáticamente.
 *
 * `meta` guarda datos de display que la API no devuelve (nombres, teléfono).
 */
const KEY = 'abogadosya_cuentas_fondos_v1';

async function readAll() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

async function writeAll(all) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(all));
  } catch {}
}

export async function saveCuenta(cuenta, meta) {
  const all = await readAll();
  const prev = all[cuenta.id] || {};
  all[cuenta.id] = { ...prev, ...cuenta, meta: { ...(prev.meta || {}), ...(meta || {}) } };
  await writeAll(all);
  return all[cuenta.id];
}

export async function getCuenta(id) {
  const all = await readAll();
  return all[id] || null;
}

export async function listCuentasLocal() {
  return Object.values(await readAll());
}

export async function mergeRemote(list) {
  const all = await readAll();
  list.forEach((c) => {
    if (c && c.id != null) {
      const prev = all[c.id] || {};
      all[c.id] = { ...prev, ...c, meta: { ...(prev.meta || {}), ...(c.meta || {}) } };
    }
  });
  await writeAll(all);
}
