const TZ = 'America/Costa_Rica', f = (o) => new Intl.DateTimeFormat('es-CR', { timeZone: TZ, ...o });
const dia = f({ day: 'numeric' }), mes = f({ month: 'long' }), mesCorto = f({ month: 'short' }), semana = f({ weekday: 'long' }), hora24 = f({ hour: 'numeric', hourCycle: 'h23' }), minuto = f({ minute: '2-digit' });
const mayus = (t) => t[0].toUpperCase() + t.slice(1);
export const miles = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const colones = (n) => `₡\u202F${miles(n)}`;
export function fecha(iso) { const d = new Date(iso), h = Number(hora24.format(d)), m = minuto.format(d).padStart(2, '0'); return { dia: dia.format(d), mes: mesCorto.format(d).replace('.', ''), larga: `${mayus(semana.format(d))} ${dia.format(d)} de ${mes.format(d)}`, hora: `${h % 12 || 12}:${m}\u00a0${h < 12 ? 'a.\u00a0m.' : 'p.\u00a0m.'}`, noche: h >= 18 }; }
export const quedan = (n) => (n <= 0 ? 'Agotado' : n === 1 ? 'Queda 1' : `Quedan ${miles(n)}`);
export const entradas = (n) => `${n} ${n === 1 ? 'entrada' : 'entradas'}`;
export const reloj = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const nombreBloque = (b) => (b.tipo === 'palco' ? `sector ${b.nombre.toLowerCase()}` : `bloque ${b.nombre}`);
export const lugarTexto = (l) => (!l.numerada ? 'Sin asiento asignado' : l.palco ? `Palco ${l.palco}, fila ${l.fila}, asiento ${l.asiento}` : `Fila ${l.fila}, asiento ${l.asiento}`);
