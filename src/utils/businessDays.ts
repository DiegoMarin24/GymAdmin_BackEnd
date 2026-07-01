/**
 * Utilidades para el calculo de dias habiles (lunes a viernes) entre fechas.
 * Se usan para informar al usuario cuantos dias habiles le quedan de su
 * membresia, sin contar sabados ni domingos.
 */

/** Retorna true si la fecha cae en sabado o domingo */
function esFinDeSemana(fecha: Date): boolean {
  const dia = fecha.getDay(); // 0 = domingo, 6 = sabado
  return dia === 0 || dia === 6;
}

/**
 * Cuenta los dias habiles (lun-vie) entre `desde` (inclusive) y `hasta` (inclusive).
 * Si `hasta` es anterior a `desde`, retorna 0.
 */
export function contarDiasHabilesEntre(desde: Date, hasta: Date): number {
  const inicio = new Date(desde);
  const fin = new Date(hasta);
  inicio.setHours(0, 0, 0, 0);
  fin.setHours(0, 0, 0, 0);

  if (fin < inicio) return 0;

  let contador = 0;
  const cursor = new Date(inicio);
  while (cursor <= fin) {
    if (!esFinDeSemana(cursor)) contador++;
    cursor.setDate(cursor.getDate() + 1);
  }
  return contador;
}

/**
 * Calcula los dias habiles restantes de una membresia a partir de hoy.
 * Si la membresia ya vencio, retorna 0.
 */
export function diasHabilesRestantes(fechaFin: Date): number {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const fin = new Date(fechaFin);
  fin.setHours(0, 0, 0, 0);

  if (fin < hoy) return 0;
  return contarDiasHabilesEntre(hoy, fin);
}

/** Calcula los dias calendario restantes (puede ser negativo si ya vencio) */
export function diasCalendarioRestantes(fechaFin: Date): number {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const fin = new Date(fechaFin);
  fin.setHours(0, 0, 0, 0);

  const msPorDia = 1000 * 60 * 60 * 24;
  return Math.round((fin.getTime() - hoy.getTime()) / msPorDia);
}
