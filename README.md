# La Cueva: boletería en 3D del Estadio Ricardo Saprissa Aymá

Demostración de House Studio. No tiene relación con el Deportivo Saprissa: no cobra ni emite entradas reales.

## Abrirla

Necesita Node 22.13 o más nuevo.

```
npm install
npm run dev      # http://localhost:4370, con recarga automática
```

Para probarla como quedaría publicada:

```
npm run build
npm start
```

| Comando | Qué hace |
|---|---|
| `npm test` | Prueba reservas, cupos, compra, firma y consulta de boletos, con servidor y sin él |
| `npm run build:navegador` | Compila la versión sin servidor, la que se publica en Vercel |
| `npm run modelo` | Vuelve a generar el estadio (unos 15 segundos) |

## Cómo está hecha

- `compartido/`: medidas del estadio, bloques, partidos, precios y reglas de venta. Lo usan el generador, el servidor y la página, así que un bloque es el mismo en los tres.
- `modelo/`: programa que construye la geometría y calcula las sombras de contacto. Escribe en `public/modelo/`.
- `servidor/`: Express y SQLite. Asigna los asientos, los aparta 10 minutos, simula el pago y firma los boletos.
- `src/escena/`: Three.js. Luz, césped, butacas, cámara y selección sobre el modelo.
- `src/interfaz/`: pantallas en React.
- `src/datos/`: conexión con la boletería. `api.js` habla con el servidor; `navegador.js` la reemplaza en la versión sin servidor.

La base de demostración está en `datos-locales/`. Si se borra con el servidor apagado, se crea otra al arrancar.

## Dos formas de publicarla

**Demostración, en Vercel.** `vercel.json` usa `npm run build:navegador` y publica solo archivos. La boletería corre en el navegador de cada persona con las mismas reglas de venta:

- El nombre y el correo se guardan en ese navegador y no se envían a ningún lado.
- Cada quien ve su propia disponibilidad: dos personas podrían apartar el mismo asiento.
- «Mis entradas» solo encuentra compras hechas en ese mismo navegador.
- El código QR no lleva firma, así que no sirve para controlar un ingreso.

**Venta de verdad, con servidor.** `npm run build` y `npm start`. Asigna cada asiento una sola vez entre todas las personas y firma los boletos. Necesita Node y disco permanente.

## Variables del servidor

| Variable | Uso |
|---|---|
| `PORT` | Puerto (4370 si no se indica) |
| `SECRETO_BOLETOS` | Clave con la que se firman los códigos QR. Es obligatorio poner una propia |
| `BASE_DATOS` | Ruta del archivo SQLite |
| `MINUTOS_RESERVA`, `MAXIMO_POR_COMPRA` | 10 minutos y 6 entradas si no se indican |

## Qué es real y qué es aproximado

**Tomado de fuentes, consultadas el 27 de diciembre de 2026**

- Fechas, horas y rivales: calendario de saprissa.com. En la final, el calendario mostraba el rival «por definir»; Cartaginés sale del anuncio de la boletería oficial.
- Precios de la final: anuncio de la boletería oficial.
- Planta del estadio y calles: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), con licencia ODbL (`modelo/entorno-osm.json`), con medición sobre imagen satelital.
- Alturas: calculadas a partir de fotografías, con un error típico de 0,3 a 1,5 metros.

**Aproximado, hay que confirmarlo con el club**

- Cantidad de filas y numeración de asientos.
- Letras de los bloques de la grada este y ubicación del Club Morado (bloques F y G de la platea oeste).
- Capacidad: el modelo tiene 16.902 lugares; la publicada ronda los 21.397.
- Tonos exactos de color y paisaje lejano.

**Simulado**

- La disponibilidad de todos los partidos.
- Los precios de los demás partidos, marcados en pantalla como «Precio de demostración».
- El pago.

## Antes de vender entradas de verdad

- Permiso del club para usar su nombre y su identidad. El escudo y los patrocinadores no se reprodujeron.
- Una pasarela de pago real y los precios de cada partido.
- La versión con servidor, no la de Vercel.
- Quitar `noindex` de `index.html` y de `vercel.json`.

Generado por House Studio
