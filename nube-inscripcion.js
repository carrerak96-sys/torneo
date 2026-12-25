
window.NUBE_INSCRIBE = async r => {
  const { svg, fecha, ...d } = r;
  const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
  try { const x = await fetch('/api/inscripcion', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d), signal: c.signal }); if (!x.ok) throw new Error(x.status); return true; } finally { clearTimeout(t); }
};
