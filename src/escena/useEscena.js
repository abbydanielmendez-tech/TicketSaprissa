import { useEffect, useRef, useState } from 'react';
/** Carga la escena aparte para que la interfaz aparezca de inmediato, y corre el encuadre según lo que tape el panel. */
export function useEscena({ alPasar, alElegir }) {
  const lienzo = useRef(null), escena = useRef(null), fn = useRef({}); fn.current = { alPasar, alElegir }; const [lista, setLista] = useState(false), [progreso, setProgreso] = useState(0), [fallo, setFallo] = useState(false);
  useEffect(() => {
    let vivo = true, mira, obs; const nodo = lienzo.current;
    import('./escena.js').then(({ EscenaEstadio }) => { if (!vivo) return;
      try { escena.current = new EscenaEstadio(nodo, { movimientoReducido: matchMedia('(prefers-reduced-motion: reduce)').matches, alPasar: (id) => fn.current.alPasar?.(id), alElegir: (id) => fn.current.alElegir?.(id), alProgreso: (p) => vivo && setProgreso(p), alListo: () => vivo && setLista(true), alError: () => vivo && setFallo(true) }); if (import.meta.env.DEV) window.__escena = escena.current; } catch { setFallo(true); return; }
      const medir = () => { const p = document.querySelector('.panel'), w = innerWidth, h = innerHeight, e = escena.current; if (!e) return; if (document.querySelector('.paso-inicio')) return w > h ? e.desplazar(-0.17, 0.05) : e.desplazar(0, 0.17); if (!p || document.querySelector('.en-asiento') || p.classList.contains('ancho')) return e.desplazar(0, 0); const r = p.getBoundingClientRect(); return r.width > w * 0.8 ? e.desplazar(0, Math.min(0.32, (h - r.top) / h / 2 - 0.03)) : e.desplazar((w - r.left) / w / 2, 0); };
      obs = new ResizeObserver(medir); mira = new MutationObserver(() => { const p = document.querySelector('.panel'); obs.disconnect(); obs.observe(document.body); if (p) obs.observe(p); medir(); }); mira.observe(nodo.parentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); medir();
    }).catch(() => vivo && setFallo(true));
    return () => { vivo = false; mira?.disconnect(); obs?.disconnect(); escena.current?.destruir(); escena.current = null; setLista(false); };
  }, []);
  return { lienzo, escena, lista, progreso, fallo };
}
