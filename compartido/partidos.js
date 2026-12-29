/**
 * Partidos de local en el Ricardo Saprissa.
 * Fechas, horas y rivales: calendario oficial de saprissa.com, consultado el 27 de diciembre de 2026.
 * `preciosOficiales`: solo la final tiene precios publicados. Los demás usan esa misma tabla ajustada como DEMOSTRACIÓN.
 * La disponibilidad de todos los partidos es simulada: `demanda` va de 0 a 1.
 */
export const FUENTE_CALENDARIO = 'https://saprissa.com/calendario';
export const CONSULTADO = '2026-12-27';
export const PARTIDOS = [
  { id: 'final-apertura-2026', fecha: '2027-01-03T16:00:00-06:00', rival: 'Cartaginés', siglas: 'CSC', torneo: 'Apertura 2026', instancia: 'Gran Final, partido de vuelta', preciosOficiales: true, factor: 1, demanda: 0.9,
    nota: 'El calendario del club todavía muestra el rival como «por definir». Cartaginés es el que aparece en el anuncio de la boletería oficial.' },
  { id: 'herediano-31-ene', fecha: '2027-01-31T16:00:00-06:00', rival: 'Herediano', siglas: 'CSH', torneo: 'Clausura 2027', instancia: 'Fase regular', factor: 0.6, demanda: 0.62 },
  { id: 'chivas-2-feb', fecha: '2027-02-02T20:00:00-06:00', rival: 'Chivas', siglas: 'GDL', torneo: 'Copa de Campeones Concacaf', instancia: 'Primera ronda', factor: 0.8, demanda: 0.78, nota: 'El calendario oficial no indica el estadio. Se muestra aquí por ser partido de local.' },
  { id: 'inter-san-carlos-14-feb', fecha: '2027-02-14T16:00:00-06:00', rival: 'Inter San Carlos', siglas: 'ISC', torneo: 'Clausura 2027', instancia: 'Fase regular', factor: 0.45, demanda: 0.34 },
  { id: 'alajuelense-28-feb', fecha: '2027-02-28T16:00:00-06:00', rival: 'Alajuelense', siglas: 'LDA', torneo: 'Clausura 2027', instancia: 'Clásico nacional', factor: 0.8, demanda: 0.84 },
  { id: 'cartagines-14-mar', fecha: '2027-03-14T16:00:00-06:00', rival: 'Cartaginés', siglas: 'CSC', torneo: 'Clausura 2027', instancia: 'Fase regular', factor: 0.5, demanda: 0.4 },
  { id: 'escorpiones-4-abr', fecha: '2027-04-04T16:00:00-06:00', rival: 'Escorpiones de Belén', siglas: 'ESC', torneo: 'Clausura 2027', instancia: 'Fase regular', factor: 0.45, demanda: 0.22 },
  { id: 'sporting-21-abr', fecha: '2027-04-21T20:00:00-06:00', rival: 'Sporting', siglas: 'SFC', torneo: 'Clausura 2027', instancia: 'Fase regular', factor: 0.45, demanda: 0.26 },
  { id: 'san-carlos-25-abr', fecha: '2027-04-25T16:00:00-06:00', rival: 'San Carlos', siglas: 'ADSC', torneo: 'Clausura 2027', instancia: 'Fase regular', factor: 0.45, demanda: 0.24 },
  { id: 'puntarenas-9-may', fecha: '2027-05-09T16:00:00-06:00', rival: 'Puntarenas', siglas: 'PFC', torneo: 'Clausura 2027', instancia: 'Fase regular', factor: 0.45, demanda: 0.18 },
];
export const PARTIDO = Object.fromEntries(PARTIDOS.map((p) => [p.id, p]));
export const precioDe = (partido, base) => Math.round((base * partido.factor) / 500) * 500;
export const MAXIMO_POR_COMPRA = 6;
export const MINUTOS_RESERVA = 10;
