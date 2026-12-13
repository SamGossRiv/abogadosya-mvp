export function formatBs(n) {
  const v = Number(n || 0);
  return `${Number.isInteger(v) ? v : v.toFixed(2)} BS.`;
}

export function normalize(s = '') {
  return String(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function passwordChecks(pw = '') {
  return {
    mayusculas: /[A-Z]/.test(pw),
    minusculas: /[a-z]/.test(pw),
    numeros: /\d/.test(pw),
    longitud: pw.length >= 8,
  };
}

export function parseMonto(text = '') {
  const n = Number(String(text).replace(',', '.').trim());
  return Number.isFinite(n) ? n : NaN;
}
