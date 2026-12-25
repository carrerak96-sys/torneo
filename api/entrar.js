import { api, base, contrasena, cuenta, quien, sesion } from './_comun.js';
export default api({ async POST(q, s) {
  const yo = 'e|' + quien(q);
  if (await cuenta(yo, 15) >= 8 || await cuenta('e', 60) >= 200) return s.status(429).json({});
  if (!contrasena(q.body?.clave)) { await base('apunta', { clave: yo }); await base('apunta', { clave: 'e' }); return s.status(401).json({}); }
  s.setHeader('Set-Cookie', sesion()); s.status(200).json({ ok: true });
} });
