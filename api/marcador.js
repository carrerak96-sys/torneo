import { api, base, dentro } from './_comun.js';
import { lee, partido, partidos, pon, publico, siguiente } from './_cuadro.js';
const yo = q => { const a = q.headers['x-aparato']; return /^[a-z0-9]{16,40}$/.test(a || '') ? a : null; };
const fuera = (v, a) => ({ ga: v.ga, gb: v.gb, t: v.t, run: v.run, mio: v.aparato === a, libre: !v.aparato, quieto: v.quieto });
const num = v => Number.isInteger(v) && v >= 0 && v <= 999 ? v : null;
// Escribe el resultado en el cuadro sin pisar lo que se guarde a la vez desde Stories
async function escribe(d, v, w) { for (let i = 0; i < 6; i++) { const { doc } = await base('doc', { clave: d }), t = lee(doc?.json), m = partido(t, v.k); if (!m || m.a !== v.a || m.b !== v.b) return false;
  const r = await base('guarda', { clave: d, json: JSON.stringify(pon(t, v.k, [v.ga, v.gb], w)), v: doc.v }); if (!r.conflicto) { await base('vivo_ver', { d, k: v.k, ver: r.v }); return true; } } throw new Error('ocupado'); }
export default api({
  async GET(q, s) { if (!dentro(q)) return s.status(401).json({}); const a = yo(q), { docs, vivos } = await base('lee'), o = {};
    for (const d of ['futbol', 'voley']) { const t = lee(docs[d]?.json); o[d] = { title: publico(t).title, lista: partidos(t).map(p => { const v = vivos.find(x => x.d === d && x.k === p.k && x.a === p.a.id && x.b === p.b.id && x.estado === 'juego'); return { ...p, ...(p.w === null && v ? { vivo: fuera(v, a) } : {}), ...(p.w !== null ? { reabre: !siguiente(t, p.k) } : {}) }; }) }; }
    s.status(200).json(o); },
  async POST(q, s) { if (!dentro(q)) return s.status(401).json({}); const a = yo(q), { op, d, k, ga, gb, t: ms, run, w, relevo, reabre } = q.body || {};
    if (!a || !['futbol', 'voley'].includes(d) || !/^(\d+-\d+|3p)$/.test(k || '')) return s.status(400).json({});
    const { doc } = await base('doc', { clave: d }), t = lee(doc?.json), m = partido(t, k); if (!m) return s.status(409).json({ por: 'cambiado' });
    if (op === 'toma') {
      if (m.w !== null && (!reabre || siguiente(t, k))) return s.status(409).json({ por: 'terminado' });
      const r = await base('vivo_toma', { d, k, a: m.a, b: m.b, ga: num(+m.s[0]) || 0, gb: num(+m.s[1]) || 0, aparato: a, relevo: relevo === true });
      if (!r.ok) return s.status(423).json(fuera(r.vivo, a));
      if (m.w !== null) await escribe(d, r.vivo, null);
      return s.status(200).json(fuera(r.vivo, a)); }
    if (num(ga) === null || num(gb) === null || !Number.isFinite(ms) || ms < 0 || ms > 864e5) return s.status(400).json({});
    const mismo = m.s[0] === String(ga) && m.s[1] === String(gb);
    if (m.w !== null) return op === 'fin' && mismo ? s.status(200).json({ ok: true }) : s.status(409).json({ por: 'terminado' });
    const gana = ga > gb ? 0 : gb > ga ? 1 : w === 0 || w === 1 ? w : null; if (op === 'fin' && gana === null) return s.status(400).json({});
    if (!['guarda', 'sal', 'fin'].includes(op)) return s.status(400).json({});
    const r = await base('vivo_pon', { d, k, ga, gb, t: Math.round(ms), run: op !== 'fin' && run === true, aparato: a, estado: op === 'fin' ? 'final' : 'juego', suelta: op !== 'guarda' });
    if (!r.ok) return s.status(423).json({}); if (r.vivo.a !== m.a || r.vivo.b !== m.b) return s.status(409).json({ por: 'cambiado' });
    if (op === 'fin' || (!mismo && (ms > 0 || ga || gb)) || (ms > 0 && m.s[0] === '')) if (!await escribe(d, r.vivo, op === 'fin' ? gana : null)) return s.status(409).json({ por: 'cambiado' });
    s.status(200).json({ ok: true }); }
});
