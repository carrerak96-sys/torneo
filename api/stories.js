import { api, base, dentro } from './_comun.js';
import { lee, respeta } from './_cuadro.js';
export default api({
  async GET(q, s) { if (!dentro(q)) return s.status(401).json({}); const { docs, ins } = await base('lee'); s.status(200).json({ docs, ins }); },
  async PUT(q, s) { if (!dentro(q)) return s.status(401).json({});
    const { clave, json, desde } = q.body || {}; if (!['futbol', 'voley', 'estilo'].includes(clave) || typeof json !== 'string' || json.length > 400000) return s.status(400).json({});
    let o; try { o = JSON.parse(json); } catch {} if (!o || typeof o !== 'object' || Array.isArray(o)) return s.status(400).json({});
    if (clave === 'estilo') return s.status(200).json(await base('guarda', { clave, json }));
    for (let i = 0; i < 5; i++) { const { doc, vivos } = await base('doc', { clave }), t = JSON.parse(json); let n = 0; if (Array.isArray(t.teams) && Array.isArray(t.slots)) { t.res ||= {}; n = respeta(t, vivos, Number.isFinite(desde) ? desde : 0, lee(doc?.json)); }
      const j = n ? JSON.stringify(t) : json, r = await base('guarda', { clave, json: j, v: doc?.v || 0 }); if (!r.conflicto) return s.status(200).json({ v: r.v, ...(n ? { json: j } : {}) }); }
    s.status(503).json({}); }
});
