// Prepara las fotos de fondo. En Vercel se ejecuta solo al subir: basta con dejar imágenes verticales en /fondos.
// Si el nombre empieza por "futbol" o "voley", la foto solo sale en ese deporte.
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp';
const [ent = 'fondos', sal = 'stories/fondos'] = process.argv.slice(2), lista = [];
fs.rmSync(sal, { recursive: true, force: true }); fs.mkdirSync(sal, { recursive: true });
for (const f of fs.readdirSync(ent).filter(f => /\.(png|jpe?g|webp|avif)$/i.test(f)).sort((a, b) => a.localeCompare(b, 'es', { numeric: true }))) {
  const id = path.parse(f).name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'foto' + lista.length;
  if (lista.some(x => x.id === id)) { console.log('Nombre repetido, se salta:', f); continue; }
  try {
  const im = sharp(path.join(ent, f)).rotate().resize(1080, 1920, { fit: 'cover' }).grayscale();
  await im.clone().resize(810, 1440).webp({ quality: 62 }).toFile(`${sal}/${id}.webp`);
  await im.clone().resize(135, 240).normalise().webp({ quality: 70 }).toFile(`${sal}/${id}-mini.webp`);
  const d = /^(futbol|voley)/.exec(id); lista.push({ id, ...(d ? { deporte: d[1] } : {}) });
  } catch (e) { console.log('No se puede leer, se salta:', f, e.message); }
}
fs.writeFileSync(`${sal}/lista.json`, JSON.stringify(lista)); if (fs.existsSync(`${ent}/degradados.json`)) { JSON.parse(fs.readFileSync(`${ent}/degradados.json`, 'utf8')); fs.copyFileSync(`${ent}/degradados.json`, `${sal}/degradados.json`); }
console.log(lista.length + ' fondos');
