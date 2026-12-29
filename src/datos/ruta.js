import { useSyncExternalStore } from 'react';
const leer = () => location.hash.replace(/^#\/?/, '');
const oir = (f) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); };
/** Rutas: "", "partido/:id", "partido/:id/:bloque", "compra" y "boletos". El botón Atrás del navegador funciona en cada paso. */
export function useRuta() { const [a, b, c] = useSyncExternalStore(oir, leer).split('/'); if (a === 'partido' && b) return c ? { paso: 'bloque', partido: b, bloque: c } : { paso: 'estadio', partido: b }; return a === 'compra' || a === 'boletos' ? { paso: a } : { paso: 'inicio' }; }
export function ir(r, reemplazar = false) { const h = `#/${r}`; if (h === location.hash) return; if (reemplazar) { history.replaceState(null, '', h); dispatchEvent(new HashChangeEvent('hashchange')); } else location.hash = h; }
