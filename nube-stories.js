
/* Conecta Stories con la base de datos compartida. */
if (!/\/$|\.html$/.test(location.pathname)) location.replace(location.pathname + '/' + location.hash);
window.NUBE = (() => {
  const doc = {}, visto = {}, desde = {}, docs = {}; let ins = null, insJ = '', dentro, listo = new Promise(r => dentro = r), caja = null;
  const pide = (u, m = 'GET', b) => fetch(u, { method: m, cache: 'no-store', headers: b ? { 'content-type': 'application/json' } : {}, body: b && JSON.stringify(b) });
  const da = k => doc[k] && docs[k] !== undefined && doc[k]({ exists: docs[k] !== null, data: () => ({ json: docs[k] }), leido: () => { const q = k.split('/')[1]; desde[q] = visto[q] || 0; }, metadata: { fromCache: false } });
  const daIns = () => ins && ins({ docs: JSON.parse(insJ).map(i => ({ id: i.id, data: () => i })), metadata: { fromCache: false } });
  function entra() {
    if (caja) return; const pon = () => {
      caja = document.createElement('dialog'); caja.id = 'puerta';
      caja.innerHTML = '<form><h1>Stories del torneo</h1><label>Contraseña<input type="password" name="c" autocomplete="current-password" required autofocus></label><p role="alert"></p><button>Entrar</button></form>';
      const st = document.createElement('style'); st.textContent = '#puerta{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;padding:24px;background:#FF002C;color:#F3F3E8;box-sizing:border-box}#puerta[open]{display:grid;place-items:center}#puerta form{width:min(100%,340px);display:grid;gap:16px}#puerta h1{font:800 52px/.95 Thunder,Impact,sans-serif;margin:0;color:inherit}#puerta label{display:grid;gap:6px;font-weight:700;color:inherit}#puerta input{font-size:18px;padding:13px;border:0;border-radius:8px;background:#F3F3E8;color:#000;width:100%;box-sizing:border-box}#puerta button{font-size:17px;font-weight:700;padding:14px;border:0;border-radius:8px;background:#000;color:#F3F3E8;min-height:48px}#puerta p{margin:0;min-height:1.4em;font-weight:700;color:inherit}#puerta :focus-visible{outline:3px solid #000;outline-offset:2px}';
      document.head.append(st); document.body.append(caja); caja.addEventListener('cancel', e => e.preventDefault()); caja.showModal();
      caja.querySelector('form').addEventListener('submit', async e => { e.preventDefault(); e.stopPropagation(); const f = e.target, b = f.querySelector('button'), p = f.querySelector('p'); b.disabled = true; p.textContent = '';
        try { const r = await pide('/api/entrar', 'POST', { clave: f.c.value }); if (r.ok) { caja.close(); caja.remove(); caja = null; await mira(); } else p.textContent = r.status === 401 ? 'Esa contraseña no es.' : r.status === 429 ? 'Demasiados intentos. Prueba dentro de un rato.' : 'No se ha podido entrar. Prueba otra vez.'; } catch { p.textContent = 'No hay conexión. Prueba otra vez.'; }
        b.disabled = false; });
    }; document.body ? pon() : addEventListener('DOMContentLoaded', pon);
  }
  async function mira() {
    const r = await pide('/api/stories'); if (r.status === 401) return entra(); if (!r.ok) return;
    const d = await r.json(); dentro();
    for (const k of ['futbol', 'voley', 'estilo']) { const x = d.docs[k]; if (!x) { if (docs['torneo/' + k] === undefined) { docs['torneo/' + k] = null; da('torneo/' + k); } continue; } if (x.v > (visto[k] || 0)) { visto[k] = x.v; docs['torneo/' + k] = x.json; da('torneo/' + k); } }
    const j = JSON.stringify(d.ins); if (j !== insJ) { insJ = j; daIns(); }
  }
  const ronda = () => { if (!document.hidden && !caja) mira().catch(() => {}); };
  mira().catch(() => {}); setInterval(ronda, 8000); addEventListener('visibilitychange', ronda);
  return listo.then(() => ({ refresca: mira,
    doc: k => ({ onSnapshot: f => { doc[k] = f; queueMicrotask(() => da(k)); }, set: async v => {
      const q = k.split('/')[1], r = await pide('/api/stories', 'PUT', { clave: q, json: v.json, desde: desde[q] || 0 }); if (r.status === 401) entra(); if (!r.ok) throw new Error(r.status);
      const { v: n, json: j } = await r.json(); if (n > (visto[q] || 0)) { visto[q] = n; docs[k] = j || v.json; if (j) da(k); else desde[q] = n; } } }),
    collection: () => ({ onSnapshot: f => { ins = f; if (insJ) queueMicrotask(daIns); } })
  }));
})();
