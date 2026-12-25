import { api, base, cuenta, quien } from './_comun.js';
const txt = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '';
const CAMPOS = ['forma', 'borde', 'div', 'rayas', 'n', 'simbolo', 'disco', 'ini', 'anio', 'remate', 'adorno', 'texto', 'sitio', 'gama', 'combo'];
export default api({ async POST(q, s) {
  const b = q.body || {}, e = {}, d = { id: b.id, deporte: b.deporte, equipo: txt(b.equipo, 40), responsable: txt(b.responsable, 120), correo: txt(b.correo, 200), telefono: txt(b.telefono, 20).replace(/[\s.\-()]/g, ''), escudo: e };
  for (const k of CAMPOS) { const v = b.escudo?.[k]; if (typeof v === 'string') e[k] = txt(v, 40); else if (typeof v === 'boolean' || Number.isFinite(v)) e[k] = v; }
  e.gama = 'tinta';
  if (!/^[a-z0-9]{8,40}$/.test(d.id || '') || !['futbol', 'voley', 'ambos'].includes(d.deporte) || !d.equipo || d.responsable.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.correo) || !/^\+?\d{9,17}$/.test(d.telefono) || b.acepta !== true || !e.forma) return s.status(400).json({});
  const yo = 'i|' + quien(q); if (await cuenta(yo, 60) >= 20) return s.status(429).json({});
  await base('apunta', { clave: yo }); const r = await base('inscribe', d); s.status(r.ok ? 200 : 503).json({ ok: r.ok });
} });
