import { request } from "./client";

export const AuthAPI = {
  // POST /auth/login -> { access_token, token_type, usuario: { id, username, nombre_completo, rol } }
  login: (username, password) =>
    request("/auth/login", {
      method: "POST",
      body: { username, password },
      auth: false,
    }),

  // POST /auth/register -> { id, username, nombre_completo, rol }
  register: (username, nombre_completo, password) =>
    request("/auth/register", {
      method: "POST",
      body: { username, nombre_completo, password },
      auth: false,
    }),

  // GET /auth/me -> { id, username, nombre_completo, rol }
  me: () => request("/auth/me"),

  // PATCH /auth/password -> { mensaje }
  changePassword: ({ password_actual, nueva_password, confirmar_password }) =>
    request("/auth/password", {
      method: "PATCH",
      body: { password_actual, nueva_password, confirmar_password },
    }),

  // PATCH /auth/username -> { mensaje, username }
  changeUsername: (nuevo_username) =>
    request("/auth/username", { method: "PATCH", body: { nuevo_username } }),
};

export const BancariosAPI = {
  // GET /abogados/datos-bancarios -> [ { id, abogado_id, abogado_username, banco, numero_cuenta, tipo_cuenta, titular, telefono } ]
  // (abogado: sus datos | cliente: lista usada por el buscador)
  list: () => request("/abogados/datos-bancarios"),

  // POST -> 201 { mensaje, datos_bancarios }
  create: (data) =>
    request("/abogados/datos-bancarios", { method: "POST", body: data }),

  // PATCH -> { mensaje, datos_bancarios }
  update: (data) =>
    request("/abogados/datos-bancarios", { method: "PATCH", body: data }),
};

export const FondosAPI = {
  // POST /cuentas-fondos -> 201 { mensaje, cuenta_fondos }
  crear: (abogado_id, cantidad_retenida) =>
    request("/cuentas-fondos", {
      method: "POST",
      body: { abogado_id, cantidad_retenida },
    }),

  // PATCH /cuentas-fondos/{id} { accion: "depositar", cantidad_retenida } -> { mensaje, cuenta_fondos }
  depositar: (id, cantidad_retenida) =>
    request(`/cuentas-fondos/${id}`, {
      method: "PATCH",
      body: { accion: "depositar", cantidad_retenida },
    }),

  // PATCH /cuentas-fondos/{id} { accion: "liberar" } -> { mensaje, cuenta_fondos }
  liberar: (id) =>
    request(`/cuentas-fondos/${id}`, {
      method: "PATCH",
      body: { accion: "liberar" },
    }),
  getCuenta: (id) => request(`/cuentas-fondos/${id}`),

  // Se intenta y, si no existe, la app usa la caché local.
  listar: () => request("/cuentas-fondos"),
};
