import { api, base, dentro } from './_comun.js';
export default api({
  async GET(q, s) { if (!dentro(q)) return s.status(401).json({}); s.status(200).json(await base('lee')); },
  async PUT(q, s) { if (!dentro(q)) return s.status(401).json({});
    const { clave, json } = q.body || {}; if (!['futbol', 'voley', 'estilo'].includes(clave) || typeof json !== 'string' || json.length > 400000) return s.status(400).json({});
    let o; try { o = JSON.parse(json); } catch {} if (!o || typeof o !== 'object' || Array.isArray(o)) return s.status(400).json({});
    s.status(200).json(await base('guarda', { clave, json })); }
});
