// Prepara el logotipo, los balones, la copa y las llamas. En Vercel se ejecuta solo en cada subida.
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp';
const [ent = 'imagenes', dl = 'logo', sal = 'stories/imagenes'] = process.argv.slice(2), lista = {};
fs.rmSync(sal, { recursive: true, force: true }); fs.mkdirSync(sal, { recursive: true });
const ID = f => path.parse(f).name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'imagen';
const hay = d => fs.existsSync(d) ? fs.readdirSync(d).filter(f => /\.(png|webp|svg|avif|jpe?g)$/i.test(f)).sort((a, b) => a.localeCompare(b, 'es', { numeric: true })) : [];
async function abre(f, lado) { // los SVG se amplían para que salgan nítidos
  let o = {}; if (/\.svg$/i.test(f)) { const m = await sharp(f).metadata(); o = { density: Math.min(2400, Math.max(72, 72 * lado / Math.max(m.width, m.height))) }; }
  return sharp(f, o).rotate(); }
async function guarda(im, id, max) { const b = await im.resize(max, max, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 88, alphaQuality: 100 }).toBuffer({ resolveWithObject: true });
  fs.writeFileSync(`${sal}/${id}.webp`, b.data); await sharp(b.data).resize(160, 160, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 80 }).toFile(`${sal}/${id}-mini.webp`); return +(b.info.height / b.info.width).toFixed(4); }
const recorta = async im => { const b = await im.ensureAlpha().png().toBuffer(); try { return sharp(await sharp(b).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 4 }).toBuffer()); } catch { return sharp(b); } };
for (const t of ['balon-futbol', 'balon-voley', 'copa', 'llamas-balon', 'llamas-copa', 'llamas-suelo']) { lista[t] = [];
  for (const f of hay(`${ent}/${t}`)) try {
    const id = ID(f), p = `${ent}/${t}/${f}`; if (lista[t].some(x => x.id === id)) { console.log('Nombre repetido, se salta:', p); continue; }
    let im = await abre(p, 1700);
    if (t.startsWith('llamas') && !(await sharp(p).metadata()).hasAlpha) { const g = await im.grayscale().negate().raw().toBuffer({ resolveWithObject: true }); // sin transparencia: lo oscuro es la llama
      im = sharp({ create: { width: g.info.width, height: g.info.height, channels: 3, background: '#000' } }).joinChannel(await sharp(g.data, { raw: g.info }).extractChannel(0).raw().toBuffer(), { raw: { ...g.info, channels: 1 } }).png(); im = sharp(await im.toBuffer()); }
    if (t !== 'llamas-balon' && t !== 'llamas-copa') im = await recorta(im);
    lista[t].push({ id, r: await guarda(im, `${t}--${id}`, t.startsWith('llamas') ? 1640 : 1300) });
  } catch (e) { console.log('No se puede leer, se salta:', `${t}/${f}`, e.message); } }
for (const f of hay(dl)) try { const m = /-(crema|negro|rojo)$/.exec(ID(f)), k = m ? m[1] : 'base'; if (lista.logo?.[k]) { console.log('Ya hay logotipo para', k, '- se salta:', f); continue; }
  const r = await guarda(await recorta(await abre(`${dl}/${f}`, 1300)), `logo--${k}`, 1200); (lista.logo ??= {})[k] = r;
} catch (e) { console.log('No se puede leer, se salta:', f, e.message); }
fs.writeFileSync(`${sal}/lista.json`, JSON.stringify(lista)); console.log('Imágenes:', Object.entries(lista).map(([k, v]) => k + ' ' + (Array.isArray(v) ? v.length : Object.keys(v).length)).join(', '));
