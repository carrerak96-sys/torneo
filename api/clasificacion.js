import { api, base } from './_comun.js';
import { lee, partido, publico } from './_cuadro.js';
// Pública: solo nombres de equipo, escudos, cruces y resultados
export default api({ async GET(q, s) { const { docs, vivos } = await base('lee'), o = {};
  for (const d of ['futbol', 'voley']) { const t = lee(docs[d]?.json), p = publico(t);
    for (const v of vivos) if (v.d === d && v.estado === 'juego' && v.t > 0) { const m = partido(t, v.k); if (m && m.w === null && m.a === v.a && m.b === v.b) p.res[v.k] = { s: [String(v.ga), String(v.gb)], w: null, vivo: { min: Math.floor(v.t / 6e4), run: v.run } }; }
    o[d] = p; }
  s.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3'); s.status(200).json(o); } });
