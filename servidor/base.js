import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
/** `ocupados` tiene llave (partido, lugar): la base impide que un lugar pertenezca a dos personas a la vez. */
const ESQUEMA = `
CREATE TABLE IF NOT EXISTS reservas (id TEXT PRIMARY KEY, partido TEXT NOT NULL, sesion TEXT NOT NULL, bloque TEXT NOT NULL,
  estado TEXT NOT NULL CHECK (estado IN ('activa','comprada','liberada','vencida')), vence TEXT NOT NULL, creada TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS i_reservas ON reservas (sesion, estado);
CREATE TABLE IF NOT EXISTS ordenes (id TEXT PRIMARY KEY, codigo TEXT NOT NULL UNIQUE, partido TEXT NOT NULL, bloque TEXT NOT NULL, nombre TEXT NOT NULL, correo TEXT NOT NULL,
  subtotal INTEGER NOT NULL, impuesto INTEGER NOT NULL, total INTEGER NOT NULL, creada TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS ocupados (partido TEXT NOT NULL, lugar TEXT NOT NULL, reserva TEXT REFERENCES reservas(id), orden TEXT REFERENCES ordenes(id), PRIMARY KEY (partido, lugar));
CREATE INDEX IF NOT EXISTS i_ocupados ON ocupados (reserva);
CREATE TABLE IF NOT EXISTS boletos (id TEXT PRIMARY KEY, orden TEXT NOT NULL REFERENCES ordenes(id), partido TEXT NOT NULL, lugar TEXT NOT NULL, precio INTEGER NOT NULL,
  codigo TEXT NOT NULL UNIQUE, estado TEXT NOT NULL CHECK (estado IN ('valido','usado')), usado TEXT);`;
export function abrirBase(archivo = ':memory:') {
  if (archivo !== ':memory:') fs.mkdirSync(path.dirname(archivo), { recursive: true });
  const db = new DatabaseSync(archivo); db.exec('PRAGMA foreign_keys = ON;'); if (archivo !== ':memory:') db.exec('PRAGMA journal_mode = WAL;'); db.exec(ESQUEMA); return db;
}
/** BEGIN IMMEDIATE toma el bloqueo de escritura al inicio: dos compras no pueden leer el mismo lugar libre. */
export function transaccion(db, fn) { db.exec('BEGIN IMMEDIATE'); try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } }
