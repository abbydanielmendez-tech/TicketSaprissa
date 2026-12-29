import http from 'node:http';
import express from 'express';
import { config } from './config.js';
import { abrirBase } from './base.js';
import { crearApi, crearApp } from './app.js';
const db = abrirBase(config.base);
if (process.argv.includes('--desarrollo')) { // un solo puerto: la API y Vite comparten servidor
  const { createServer } = await import('vite'); const app = express(), servidor = http.createServer(app); app.use('/api', crearApi({ db, config }));
  const vite = await createServer({ root: config.raiz, appType: 'spa', server: { middlewareMode: true, hmr: { server: servidor } } }); app.use(vite.middlewares); servidor.listen(config.puerto, () => console.log(`Boletería en http://localhost:${config.puerto}`));
} else crearApp({ db, config }).listen(config.puerto, () => console.log(`Boletería en http://localhost:${config.puerto}`));
