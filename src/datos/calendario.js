import { descargar } from './exportar.js';
const t = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
/** Archivo .ics con el partido, para el calendario del teléfono. */
export function agregarAlCalendario(p, orden) { const a = new Date(p.fecha), b = new Date(a.getTime() + 2 * 3600e3); descargar(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//House Studio//Boleteria//ES', 'BEGIN:VEVENT', `UID:${orden.codigo}@boleteria.demo`, `DTSTAMP:${t(new Date())}`, `DTSTART:${t(a)}`, `DTEND:${t(b)}`, `SUMMARY:Saprissa vs ${p.rival}`, 'LOCATION:Estadio Ricardo Saprissa Aymá\\, Tibás', `DESCRIPTION:Compra de demostración ${orden.codigo}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')], { type: 'text/calendar' }), `saprissa-${p.id}.ics`); }
