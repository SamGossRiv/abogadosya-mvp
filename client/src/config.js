import { Platform } from "react-native";
// put here your local IP machine, e.g. 192.168.0.10
const LAN_HOST = "192.168.0.4";

const HOST =
  LAN_HOST || Platform.select({ android: "10.0.2.2", default: "127.0.0.1" });

export const API_URL = `http://${HOST}:8000/api`;

// Datos de la empresa que administra los fondos (se muestran en las pantallas).
export const EMPRESA = {
  banco: "BANCO SOL",
  nombre: "AbogadosYA",
  nit: "10265790 02 4",
};

// Monto con el que se crea la cuenta de fondos al "activarla". El depósito real
// se hace después con PATCH /cuentas-fondos/{id} { accion: "depositar" }.
// Si tu backend exige un monto > 0 al crear, cambia este valor.
export const MONTO_INICIAL_CUENTA = 0.0;

export const BANCOS = [
  "BANCO SOL",
  "BCP",
  "Banco Unión",
  "Banco Mercantil Santa Cruz",
  "Banco Nacional de Bolivia",
  "Banco Ganadero",
  "Banco Económico",
  "Banco BISA",
  "Banco Fortaleza",
  "Banco FIE",
];

export const TIPOS_CUENTA = ["Caja de Ahorro", "Cuenta Corriente"];

// "CI asociado" aparece solo de lectura en el diseño y la API no lo expone.
export const CI_ASOCIADO_DEMO = "6667777";

// Botones inferiores del login.
export const CONTACTO = {
  telefono: "tel:+59144000000", // TODO: reemplazar por el número real
  mapa: "https://maps.google.com/?q=Cochabamba,Bolivia", // TODO: dirección real de la sucursal
};
