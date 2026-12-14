import { FondosAPI } from "../api/endpoints";
import { MONTO_INICIAL_CUENTA } from "../config";
import {
  getCuenta,
  listCuentasLocal,
  mergeRemote,
  saveCuenta,
} from "../storage/fondosCache";

/** Cliente activa una cuenta de fondos con un abogado (POST /cuentas-fondos). */
export async function crearCuentaFondos(user, abogado) {
  const res = await FondosAPI.crear(abogado.abogado_id, MONTO_INICIAL_CUENTA);
  return saveCuenta(res.cuenta_fondos, {
    cliente_nombre: user.nombre_completo,
    abogado_nombre: abogado.titular,
    abogado_telefono: abogado.telefono,
  });
}

/** PATCH accion "depositar": el backend suma el monto al saldo retenido. */
export async function depositarFondos(id, monto) {
  const res = await FondosAPI.depositar(id, monto);
  return saveCuenta(res.cuenta_fondos);
}

/** PATCH accion "liberar": el saldo pasa a 0 y el estado a LIBERADO. */
export async function liberarFondos(id) {
  const res = await FondosAPI.liberar(id);
  return saveCuenta(res.cuenta_fondos);
}

export async function buscarCuentaExistente(user, abogadoId) {
  const all = await listCuentasLocal();
  return (
    all.find((c) => c.cliente_id === user.id && c.abogado_id === abogadoId) ||
    null
  );
}

/** Intenta sincronizar con el backend (si existe GET /cuentas-fondos) y filtra por rol. */
export async function cargarCuentas(user) {
  try {
    const remote = await FondosAPI.listar();
    const arr = Array.isArray(remote)
      ? remote
      : remote?.cuentas_fondos || remote?.cuentas || [];
    if (Array.isArray(arr) && arr.length) await mergeRemote(arr);
  } catch {
    // Endpoint no disponible: se usa la caché local.
  }
  const all = await listCuentasLocal();
  return all
    .filter((c) =>
      user.rol === "abogado"
        ? c.abogado_id === user.id
        : c.cliente_id === user.id,
    )
    .sort((a, b) => b.id - a.id);
}

export { getCuenta };
