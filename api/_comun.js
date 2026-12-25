import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
const { SUPABASE_URL, SUPABASE_CLAVE, TORNEO_LLAVE, TORNEO_FIRMA, STORIES_CONTRASENA } = process.env;
export async function base(op, d = {}) {
  const r = await fetch(SUPABASE_URL + '/rest/v1/rpc/torneo_api', { method: 'POST', headers: { apikey: SUPABASE_CLAVE, 'content-type': 'application/json' }, body: JSON.stringify({ p_llave: TORNEO_LLAVE, p_op: op, p_d: d }) });
  if (!r.ok) { console.error('base', op, r.status); throw new Error('base'); } return r.json();
}
const firma = t => createHmac('sha256', TORNEO_FIRMA).update(t).digest('hex');
const igual = (a, b) => { const h = x => createHash('sha256').update(String(x)).digest(); return timingSafeEqual(h(a), h(b)); };
export const contrasena = c => !!STORIES_CONTRASENA && typeof c === 'string' && igual(c, STORIES_CONTRASENA);
// La sesión dura 30 días y deja de valer si se cambia la contraseña
const sello = f => firma('sesion|' + f + '|' + STORIES_CONTRASENA);
export const sesion = () => { const f = Date.now() + 30 * 864e5; return `__Host-torneo=${f}.${sello(f)}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Strict`; };
export function dentro(q) { const m = /(?:^|;\s*)__Host-torneo=(\d+)\.([0-9a-f]{64})/.exec(q.headers.cookie || ''); return !!m && !!STORIES_CONTRASENA && +m[1] > Date.now() && igual(m[2], sello(m[1])); }
// Cada dirección se guarda cifrada, solo para contar intentos
export const quien = q => firma('ip|' + (q.headers['x-real-ip'] || String(q.headers['x-forwarded-for'] || '').split(',')[0].trim() || '?')).slice(0, 24);
export const cuenta = async (clave, min) => (await base('cuenta', { clave, min })).n;
export function api(metodos) { return async (q, s) => {
  s.setHeader('Cache-Control', 'no-store'); const f = metodos[q.method]; if (!f) return s.status(405).json({});
  if (q.method !== 'GET' && !/^application\/json/.test(q.headers['content-type'] || '')) return s.status(415).json({});
  try { await f(q, s); } catch (e) { console.error(e.message); if (!s.headersSent) s.status(500).json({}); } }; }
