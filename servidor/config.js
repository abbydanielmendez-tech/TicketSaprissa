import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MAXIMO_POR_COMPRA, MINUTOS_RESERVA } from '../compartido/partidos.js';
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const produccion = process.env.NODE_ENV === 'production';
if (produccion && !process.env.SECRETO_BOLETOS) console.warn('Falta SECRETO_BOLETOS: los boletos se firman con la clave de demostración.');
export const config = {
  raiz, puerto: Number(process.env.PORT) || 4370, base: process.env.BASE_DATOS || path.join(raiz, 'datos-locales', 'boleteria.db'),
  minutosReserva: Number(process.env.MINUTOS_RESERVA) || MINUTOS_RESERVA, maximo: Number(process.env.MAXIMO_POR_COMPRA) || MAXIMO_POR_COMPRA,
  secreto: process.env.SECRETO_BOLETOS || 'solo-para-demostracion', dist: path.join(raiz, 'dist'),
};
