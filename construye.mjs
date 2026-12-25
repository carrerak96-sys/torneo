// Vercel ejecuta esto en cada subida: monta /public con las dos páginas y prepara las fotos de /fondos.
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
fs.rmSync('public', { recursive: true, force: true });
fs.cpSync('inscripcion', 'public', { recursive: true }); fs.cpSync('comun', 'public', { recursive: true });
fs.cpSync('clasificacion', 'public/clasificacion', { recursive: true }); fs.cpSync('marcador', 'public/marcador', { recursive: true }); fs.cpSync('stories', 'public/stories', { recursive: true, filter: f => !f.endsWith('arte.js') }); fs.cpSync('comun', 'public/stories', { recursive: true });
execFileSync(process.execPath, ['fondos.mjs', 'fondos', 'public/stories/fondos'], { stdio: 'inherit' });
execFileSync(process.execPath, ['imagenes.mjs', 'imagenes', 'logo', 'public/stories/imagenes'], { stdio: 'inherit' });
const pon = (f, js) => { const h = fs.readFileSync(f, 'utf8'); if (!h.includes('<meta charset="utf-8">')) throw new Error(f); fs.writeFileSync(f, h.replace('<meta charset="utf-8">', m => m + '\n<script>' + js + '</script>')); };
pon('public/index.html', fs.readFileSync('nube-inscripcion.js', 'utf8'));
pon('public/stories/index.html', fs.readFileSync('nube-stories.js', 'utf8'));
