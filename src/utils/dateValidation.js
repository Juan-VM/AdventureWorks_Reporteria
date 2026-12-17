/**
 * Valida que una cadena tenga formato YYYY-MM-DD y represente una fecha real del calendario.
 * @param {unknown} value
 * @returns {boolean}
 */
function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() + 1 === month &&
    parsed.getUTCDate() === day
  );
}

/**
 * Valida el rango de fechas recibido por HTTP.
 * @param {unknown} fechaInicio
 * @param {unknown} fechaFin
 * @returns {{ ok: true, fechaInicio: string, fechaFin: string } | { ok: false, error: string }}
 */
function validateDateRange(fechaInicio, fechaFin) {
  if (!isValidDate(fechaInicio) || !isValidDate(fechaFin)) {
    return {
      ok: false,
      error: 'Use fechaInicio y fechaFin en formato YYYY-MM-DD.'
    };
  }
  if (fechaInicio > fechaFin) {
    return {
      ok: false,
      error: 'La fecha inicial no puede ser posterior a la fecha final.'
    };
  }
  return { ok: true, fechaInicio, fechaFin };
}

module.exports = { isValidDate, validateDateRange };
