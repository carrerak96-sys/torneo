import { api, base } from './_comun.js';
// Pública: solo nombres de equipo, escudos, cruces, horarios y resultados
const txt = (v, n) => typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, n) : '';
const torneo = j => { let t; try { t = JSON.parse(j); } catch {} if (!t || t.ex || !Array.isArray(t.teams) || !Array.isArray(t.slots)) return { title: txt(t?.title, 60), teams: [], slots: [null, null], res: {}, third: false };
  const res = {}; for (const [k, r] of Object.entries(t.res || {})) if (/^(\d+-\d+|3p)$/.test(k) && r) res[k] = { s: [0, 1].map(i => txt(r.s?.[i], 3)), w: r.w === 0 || r.w === 1 ? r.w : null, d: txt(r.d, 10), h: txt(r.h, 5), p: txt(r.p, 60) };
  return { title: txt(t.title, 60), third: !!t.third, slots: t.slots.map(x => x === null ? null : txt(x, 60)), res, teams: t.teams.map(x => ({ id: txt(x.id, 60), name: txt(x.name, 60), ...(x.corto != null ? { corto: txt(x.corto, 60) } : {}), ...(x.e && typeof x.e === 'object' ? { e: x.e } : {}) })) }; };
export default api({ async GET(q, s) { const { docs } = await base('lee');
  s.setHeader('Cache-Control', 'public, max-age=0, s-maxage=4'); s.status(200).json({ futbol: torneo(docs.futbol?.json), voley: torneo(docs.voley?.json) }); } });
