/* Motor de escudos. No depende de la página: con la ficha de un escudo devuelve su SVG.
   Escudo.svg(ficha)   -> texto SVG (las letras van en trazados, no necesita tipografía)
   Escudo.nombre(ficha)-> { cabe, alto }  si el nombre se lee en esa forma y ese sitio
   La app de Stories puede usar este mismo archivo con fuente.js y simbolos.js. */
window.Escudo = (() => {
  /* ---------- Colores: cámbialos aquí ---------- */
  const TINTAS = { R: '#FF002C', B: '#F3F3E8', K: '#000000', W: '#FFFFFF', G: '#BDBDBD', H: '#6A6A6A' };
  // a y b: fondo · s: símbolo · h: filo del símbolo · f y t: banda y letras · l: contorno
  // En «tinta» solo hay 1 (tinta) y 0 (hueco transparente)
  const GAMAS = {
    tinta: ['a=0 b=1 s=1 h=0 f=1 t=0 l=1', 'a=1 b=0 s=0 h=1 f=0 t=1 l=1', 'a=0 b=1 s=1 h=0 f=0 t=1 l=1',
      'a=1 b=0 s=0 h=1 f=1 t=0 l=1', 'a=1 b=0 s=1 h=0 f=0 t=1 l=1', 'a=0 b=1 s=0 h=1 f=1 t=0 l=1'],
    torneo: ['a=R b=K s=B h=K f=B t=K l=K', 'a=R b=B s=K h=B f=K t=B l=K', 'a=K b=R s=B h=K f=R t=B l=K',
      'a=B b=R s=K h=B f=K t=B l=K', 'a=K b=B s=R h=K f=R t=B l=K', 'a=B b=K s=R h=B f=K t=B l=K'],
    neutro: ['a=W b=K s=K h=W f=K t=W l=K', 'a=K b=W s=W h=K f=W t=K l=K', 'a=G b=W s=K h=W f=K t=W l=K',
      'a=K b=H s=W h=K f=W t=K l=K', 'a=W b=G s=K h=W f=K t=W l=K', 'a=H b=K s=W h=K f=W t=K l=K'],
  };
  for (const g in GAMAS) GAMAS[g] = GAMAS[g].map(c => Object.fromEntries(c.split(' ').map(p => p.split('='))));

  /* ---------- Formas (lienzo de 400 × 480, simétricas) ---------- */
  const FORMAS = {
    clasico: ['Clásico', 'M32 36 L368 36 L368 240 C368 345 292 418 200 462 C108 418 32 345 32 240 Z'],
    redondo: ['Redondo abajo', 'M32 40 L368 40 L368 280 C368 385 290 452 200 452 C110 452 32 385 32 280 Z'],
    picos: ['Tres picos', 'M30 70 Q120 74 200 22 Q280 74 370 70 L370 250 C370 350 290 420 200 462 C110 420 30 350 30 250 Z'],
    heraldico: ['Heráldico', 'M52 26 Q126 52 200 26 Q274 52 348 26 L384 88 C352 140 380 190 376 246 C370 350 290 412 200 464 C110 412 30 350 24 246 C20 190 48 140 16 88 Z'],
    circulo: ['Círculo', 'M200 48 C306 48 392 134 392 240 C392 346 306 432 200 432 C94 432 8 346 8 240 C8 134 94 48 200 48 Z'],
    ovalo: ['Óvalo', 'M200 18 C288.4 18 360 117.4 360 240 C360 362.6 288.4 462 200 462 C111.6 462 40 362.6 40 240 C40 117.4 111.6 18 200 18 Z'],
    ancho: ['Óvalo ancho', 'M200 104 C304.9 104 390 164.9 390 240 C390 315.1 304.9 376 200 376 C95.1 376 10 315.1 10 240 C10 164.9 95.1 104 200 104 Z'],
    apuntado: ['Apuntado', 'M26 44 L374 44 C380 210 326 372 200 462 C74 372 20 210 26 44 Z'],
    tallado: ['Tallado', 'M76 32 L324 32 C324 66 342 86 378 88 L378 250 C378 350 296 416 200 462 C104 416 22 350 22 250 L22 88 C58 86 76 66 76 32 Z'],
    ondulado: ['Ondulado', 'M24 40 Q112 84 200 40 Q288 84 376 40 L366 256 C362 356 286 420 200 462 C114 420 38 356 34 256 Z'],
    hexagono: ['Hexágono', 'M200 16 L384 122 L384 358 L200 464 L16 358 L16 122 Z'],
    octogono: ['Octógono', 'M126 44 L274 44 L388 158 L388 322 L274 436 L126 436 L12 322 L12 158 Z'],
    rombo: ['Rombo', 'M176 26 Q200 6 224 26 L384 216 Q402 240 384 264 L224 454 Q200 474 176 454 L16 264 Q-2 240 16 216 Z'],
    cuadrado: ['Cuadrado', 'M84 50 L316 50 Q378 50 378 112 L378 368 Q378 430 316 430 L84 430 Q22 430 22 368 L22 112 Q22 50 84 50 Z'],
    banderin: ['Banderín', 'M38 26 L362 26 L362 458 L200 384 L38 458 Z'],
    bandera: ['Bandera', 'M14 100 L386 100 L386 380 L14 380 Z'],
    pua: ['Púa', 'M78 34 L322 34 Q396 34 376 106 C350 226 290 376 226 446 Q200 474 174 446 C110 376 50 226 24 106 Q4 34 78 34 Z'],
    libre: ['Sin marco', 'M8 30 L392 30 L392 452 L8 452 Z'],
  };
  const AROS = { circulo: [192, 192], ovalo: [160, 222], ancho: [190, 136] }; // formas que admiten el nombre alrededor
  const BORDES = { fino: 'Fino', grueso: 'Grueso', doble: 'Doble' };
  const DIVISIONES = {
    liso: ['Liso', ''],
    mitades: ['Mitades', 'M200 -20H460V500H200Z'],
    suelo: ['Arriba y abajo', 'M-60 250H460V500H-60Z'],
    diagonal: ['Diagonal', 'M-60 540L460 -60V540Z'],
    cuartos: ['Cuartos', 'M200 -20H460V240H200ZM-60 240H200V500H-60Z'],
    banda: ['Banda', 'M-60 30L70 -60L460 390V540H370Z'],
    galon: ['Galón', 'M200 170L460 390V540L200 320L-60 540V390Z'],
    pico: ['Pico', 'M-60 -20H460L200 330Z'],
    cruz: ['Cruz', 'M160 -20H240V200H460V280H240V500H160V280H-60V200H160Z'],
    aspa: ['Aspa', 'M-24 -20H64L200 164L336 -20H424L244 224L460 516V540H380L200 296L20 540H-60V516L156 224Z'],
    losange: ['Rombo', 'M200 40L350 240L200 440L50 240Z'],
    cuartel: ['Cuartel', 'M-60 -20H200V240H-60Z'],
    ondas: ['Ondas', null],
    rombos: ['Rombos', null],
    centro: ['Franja central', 'M135 -20H265V500H135Z'],
    rayos: ['Rayos', null],
    damero: ['Damero', null],
  };
  { let r = '', d = ''; const C = 200, D = 225;
    for (let i = 0; i < 12; i++) { const p = k => [C + 600 * Math.cos(k * Math.PI / 12), D + 600 * Math.sin(k * Math.PI / 12)].map(Math.round).join(' '); r += `M${C} ${D}L${p(2 * i - .5)}L${p(2 * i + .5)}Z`; }
    for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) if ((x + y) % 2) d += `M${-10 + x * 70} ${10 + y * 80}h70v80h-70z`;
    let o = '', z = ''; for (let i = 0; i < 4; i++) { const y = 262 + i * 58, w = s => { let q = ''; for (let k = 0; k < 5; k++) q += `q${s * 26} ${-24 * s} ${s * 52} 0t${s * 52} 0`; return q; }; o += `M-60 ${y}${w(1)}v28${w(-1)}z`; }
    for (let y = -1; y < 9; y++) for (let x = -1; x < 9; x++) if ((x + y) % 2) z += `M${x * 40 + 64} ${y * 62 - 38}l40 62-40 62-40-62z`;
    DIVISIONES.ondas[1] = o; DIVISIONES.rombos[1] = z; DIVISIONES.rayos[1] = r; DIVISIONES.damero[1] = d; }
  const RAYAS = { no: 'Sin rayas', vertical: 'Verticales', horizontal: 'Horizontales', diagonal: 'Diagonales' };
  const SITIOS = { arriba: 'Arriba', centro: 'En medio', abajo: 'Abajo', aro: 'Alrededor', cinta: 'Cinta abajo', cintaa: 'Cinta arriba', cintas: 'Dos cintas', no: 'Sin nombre' };
  const REMATES = { no: 'Nada', e1: '1 estrella', e2: '2 estrellas', e3: '3 estrellas', corona: 'Corona', aguila: 'Águila' };
  const ADORNOS = { no: 'Ninguno', estrella: 'Estrella', 'soccer-ball': 'Balón de fútbol', 'volleyball-ball': 'Balón de vóley' };
  const CORONA = ['queen-crown', 21, 59, 468, 366, 118], AGUILA = ['eagle-emblem', 18, 22, 476, 468, 168];
  const MINIMO = 28; // alto de letra por debajo del cual el nombre no se lee (el escudo mide 480)

  /* ---------- Geometría ---------- */
  const N = v => Math.round(v * 10) / 10;
  const geo = {};
  function forma(id) {
    if (geo[id]) return geo[id];
    const P = [], t = FORMAS[id][1].match(/[MLQCZ]|-?[\d.]+/g); let i = 0, x, y, op;
    const n = () => +t[i++];
    while (i < t.length) {
      op = t[i++]; if (op === 'Z') break;
      if (op === 'M') P.push([x = n(), y = n()]);
      else { const c = [[x, y]]; for (let k = { L: 1, Q: 2, C: 3 }[op]; k--;) c.push([n(), n()]);
        for (let s = 1; s <= 24; s++) { let q = c; const u = s / 24; while (q.length > 1) q = q.slice(1).map((b, j) => [q[j][0] + (b[0] - q[j][0]) * u, q[j][1] + (b[1] - q[j][1]) * u]); P.push(q[0]); }
        [x, y] = c[c.length - 1]; }
    }
    P.push(P[0]);
    const cruce = (v, e) => { const o = 1 - e, r = []; for (let j = 1; j < P.length; j++) { const a = P[j - 1], b = P[j]; if ((a[e] <= v) !== (b[e] <= v)) r.push(a[o] + (b[o] - a[o]) * (v - a[e]) / (b[e] - a[e])); } return r; };
    const ys = P.map(p => p[1]), xs = P.map(p => p[0]);
    const alto = x => { const r = cruce(x + .01, 0); return r.length ? [Math.min(...r), Math.max(...r)] : null; };
    const lado = y => { const r = cruce(y + .01, 1); return r.length ? Math.min(...r) : 200; };
    return geo[id] = { P, alto, lado, y0: Math.min(...ys), y1: Math.max(...ys), x0: Math.min(...xs), x1: Math.max(...xs) };
  }

  // Hueco para el nombre. map(u, v) lleva un punto del renglón (u: 0-1 a lo ancho, v: 0 arriba, 1 abajo) a su sitio en el escudo.
  function hueco(id, sitio, H, m, anio) {
    const F = forma(id);
    if (sitio === 'aro') { // anillo: arriba el nombre; abajo, la segunda mitad o el año
      if (!AROS[id]) return null;
      const rx = AROS[id][0] - m * .8, ry = AROS[id][1] - m * .8, ix = rx - H - m * .7, iy = ry - H - m * .7; if (Math.min(ix, iy) < 40) return null;
      const S = [0], K = 240, px = f => (rx - H / 2) * Math.sin(f), py = f => (ry - H / 2) * Math.cos(f);
      for (let i = 1; i <= K; i++) { const a = Math.PI * 2 * (i - 1) / K, b = Math.PI * 2 * i / K; S.push(S[i - 1] + Math.hypot(px(b) - px(a), py(b) - py(a))); }
      const tot = S[K], giro = s => { const v = Math.floor(s / tot); s -= v * tot; let a = 0, b = K; while (b - a > 1) { const c = a + b >> 1; S[c] <= s ? a = c : b = c; } return Math.PI * 2 * (v + (a + (s - S[a]) / (S[b] - S[a])) / K); };
      const punto = (s, off) => { const f = giro(s); return [200 + (rx - off) * Math.sin(f), 240 - (ry - off) * Math.cos(f)]; };
      return { n: anio ? 1 : 2, ix, iy, tot, punto, H, linea: (i, n) => { const arco = tot * (i && anio ? .17 : anio ? .58 : n > 1 ? .39 : .62);
        return { W: arco, H, alto: () => H, map: (u, v) => i ? punto(tot / 2 - (u - .5) * arco, H - v * H) : punto((u - .5) * arco, v * H) }; } };
    }
    const fila = (T, B, x0, i, n, curvo) => { const W = 400 - 2 * x0, g = n > 1 ? .14 / n : 0, p = (1 - g * (n - 1)) / n, v0 = i * (p + g), X = u => x0 + u * W;
      let s = 0; for (let k = 0; k <= 10; k++) s += B(X(k / 10)) - T(X(k / 10));
      return { W, H: s / 11 * p, curvo, alto: u => (B(X(u)) - T(X(u))) * p, map: (u, v) => { const x = X(u), a = T(x); return [x, a + (v0 + v * p) * (B(x) - a)]; } }; };
    if (sitio.startsWith('cinta')) {
      const hace = (c, s) => { const k = x => s * 24 * ((x - 200) / 200) ** 2; return { T: x => c - H / 2 + k(x), B: x => c + H / 2 + k(x) }; };
      const ab = Math.min(372, F.y1 - 62), ar = F.y0 + 74, C = [], tapas = [];
      if (sitio !== 'cinta') { C.push(hace(ar, 1)); tapas.push([-99, ar + H / 2 + 24]); }
      if (sitio !== 'cintaa') { C.push(hace(ab, -1)); tapas.push([ab - H / 2 - 24, 600]); }
      return sitio === 'cintas' ? { n: anio ? 1 : 2, min: anio ? 1 : 2, tapas, cintas: C, linea: i => fila(C[i].T, C[i].B, 24, 0, 1, true) } : { n: 3, tapas, cintas: C, linea: (i, n) => fila(C[0].T, C[0].B, 24, i, n, true) };
    }
    let T, B, x0, curvo = true, tapa;
    if (sitio === 'centro') {
      const c = F.y0 + (F.y1 - F.y0) * (id === 'pua' ? .52 : F.y1 - F.y0 < 300 ? .5 : .67), a = c - H / 2, b = c + H / 2; x0 = 0; for (let y = a - 4; y <= b + 4; y += 6) x0 = Math.max(x0, F.lado(y) + m);
      T = () => a; B = () => b; curvo = false; tapa = [a - m * .7, b + m * .7];
    } else {
      const up = sitio === 'arriba', yb = up ? F.y0 + H + m : F.y1 - H - m;
      T = up ? x => F.alto(x)[0] + m : () => yb; B = up ? () => yb : x => F.alto(x)[1] - m;
      const h = x => F.alto(x) ? B(x) - T(x) : 0; let max = 0; for (let x = 200; x > 0; x -= 4) max = Math.max(max, h(x));
      const ok = x => h(x) >= max * .64 && h(x) > 14 && [0, .5, 1].every(v => F.lado(T(x) + v * h(x)) + m * .8 <= x);
      x0 = 200; if (!ok(200)) return null; while (x0 > 4 && ok(x0 - 3)) x0 -= 3;
      const rec = [T(x0), T(110), T(200), B(x0), B(110), B(200)]; curvo = Math.max(...rec.slice(0, 3)) - Math.min(...rec.slice(0, 3)) > 1 || Math.max(...rec.slice(3)) - Math.min(...rec.slice(3)) > 1;
      tapa = up ? [-99, yb + m * .7] : [yb - m * .7, 600];
    }
    if (400 - 2 * x0 < 40) return null;
    return { n: 3, tapas: [tapa], banda: tapa, linea: (i, n) => fila(T, B, x0, i, n, curvo) };
  }

  /* ---------- Letras de anchura variable ---------- */
  const Q = () => window.FUENTE_ESCUDO;
  const mez = (v, s) => s <= 1 ? v[0] + (v[1] - v[0]) * s : v[1] + (v[2] - v[1]) * (s - 1);
  function limpia(t) {
    return [...String(t || '').toLocaleUpperCase('es').replace(/\s+/g, ' ')].map(c => Q().g[c] ? c : (c.normalize('NFD')[0] in Q().g ? c.normalize('NFD')[0] : '')).join('').trim();
  }
  const ALTAS = /[ÁÉÍÓÚÜÑÀÈÌÒÙÂÊÎÔÛÄËÏÖ]/;
  function ancho(t, s) { let w = 0; for (let i = 0; i < t.length; i++) { w += mez(Q().g[t[i]][0], s); const k = Q().k[t[i] + t[i + 1]]; if (k) w += mez(k, s); } return w / Q().cap; } // en altos de mayúscula
  function parte(ws, n) { // reparte las palabras en n renglones parecidos
    if (n === 1) return [ws.join(' ')]; let best = null, bw = 1e9;
    for (let i = 1; i <= ws.length - n + 1; i++) { const r = [ws.slice(0, i).join(' '), ...parte(ws.slice(i), n - 1)], w = Math.max(...r.map(t => ancho(t, 0))); if (w < bw) bw = w, best = r; }
    return best;
  }
  function renglon(t, L) { // elige la anchura de letra que llena el hueco sin deformarla
    const ac = ALTAS.test(t) ? .27 : 0; let cap = L.H / (1 + ac), s, k = 1, tr = 0, w0 = ancho(t, 0) * cap;
    if (w0 > L.W) { s = 0; const e = L.W / w0; if (e < .93) { k = e / .93; cap *= k; } w0 = L.W; }
    else { let a = 0, b = 2; if (ancho(t, 2) * cap <= L.W) a = 2; else for (let i = 0; i < 14; i++) { const c = (a + b) / 2; ancho(t, c) * cap > L.W ? b = c : a = c; }
      s = a; w0 = ancho(t, s) * cap; if (t.length > 1) { tr = Math.min((L.W - w0) / (t.length - 1), cap * .06); w0 += tr * (t.length - 1); } }
    const u = w0 / L.W / 2, borde = Math.min(L.alto(.5 - u), L.alto(.5)) / L.H;
    return { t, s, k, tr, cap, ac, w: w0, ve: cap * Math.min(1, borde * 1.12) };
  }
  const memo = new Map();
  const margen = c => c.forma === 'libre' ? 6 : c.borde === 'doble' ? 30 : 20;
  const anioDe = c => String(c.anio || '').replace(/\D/g, '').slice(0, 4);
  function encaja(c) {
    const t = limpia(c.texto), an = c.sitio === 'aro' || c.sitio === 'cintas' ? anioDe(c) : '', key = [c.forma, c.sitio, margen(c), an, t].join('|'); if (memo.has(key)) return memo.get(key);
    const ws = t.split(' '), lim = { arriba: [44, 150], centro: [40, 170], abajo: [70, 170], cinta: [34, 88], cintaa: [34, 88], cintas: [34, 74], aro: [36, 60] }[c.sitio];
    const busca = an => { let best = null; if (t && lim) for (let H = lim[0]; H <= lim[1]; H += 6) {
      const h = hueco(c.forma, c.sitio, H, margen(c), an); if (!h) continue;
      for (let n = h.min || 1; n <= Math.min(h.n, ws.length); n++) {
        if (n === 1 && H > 104 && c.sitio !== 'abajo') continue;
        const rs = parte(ws, n).map((x, i) => renglon(x, h.linea(i, n))), ve = Math.min(...rs.map(r => r.ve)), nota = ve - H * .24 - (n - 1) * 3;
        if (!best || (ve >= MINIMO) > (best.ve >= MINIMO) || (ve >= MINIMO) === (best.ve >= MINIMO) && (ve >= MINIMO ? nota > best.nota : ve > best.ve)) best = { H, n, rs, ve, nota, h, an };
      }
    }
      if (best && an) best.rs = [...best.rs, renglon(an, best.h.linea(1, best.n))]; return best; };
    let best = busca(an); if (an && !(best && best.ve >= MINIMO)) best = busca('') || best; // si con el año no se lee, manda el nombre
    if (memo.size > 1500) memo.clear(); memo.set(key, best); return best;
  }
  function letras(e) {
    const { g, k, cap } = Q(); let out = '';
    e.rs.forEach((r, i) => {
      const L = e.h.linea(i, e.n), W = L.W, nat = ancho(r.t, r.s) * r.cap + r.tr * (r.t.length - 1), sq = Math.min(1, r.w / nat); let x = (W - Math.min(nat, r.w)) / 2;
      const z = r.cap / cap, alto = r.cap * (1 + r.ac), vb = .5 + alto / L.H / 2;
      const pt = (px, py) => { const p = L.map((x + px * z * sq) / W, vb - py * z / L.H); return N(p[0]) + ' ' + N(p[1]); };
      const curvo = L.curvo !== false;
      [...r.t].forEach((ch, j) => {
        const G = g[ch], n = q => { const a = G[2][q], b = G[3][q], c = G[4][q]; return r.s <= 1 ? a + (b - a) * r.s : b + (c - b) * (r.s - 1); };
        let q = 0, cx, cy, sx, sy;
        const recta = (a, b) => { const m = curvo ? Math.max(1, Math.ceil(Math.hypot(a - cx, b - cy) * z / 16)) : 1; for (let s = 1; s <= m; s++) out += 'L' + pt(cx + (a - cx) * s / m, cy + (b - cy) * s / m); cx = a; cy = b; };
        for (const op of G[1]) {
          if (op === 'M') { cx = sx = n(q++); cy = sy = n(q++); out += 'M' + pt(cx, cy); }
          else if (op === 'L') recta(n(q++), n(q++));
          else if (op === 'Q') { const a = n(q++), b = n(q++), c = n(q++), d = n(q++);
            if (curvo) { const a1 = (cx + a) / 2, b1 = (cy + b) / 2, a2 = (a + c) / 2, b2 = (b + d) / 2; out += 'Q' + pt(a1, b1) + ' ' + pt((a1 + a2) / 2, (b1 + b2) / 2) + 'Q' + pt(a2, b2) + ' ' + pt(c, d); } else out += 'Q' + pt(a, b) + ' ' + pt(c, d);
            cx = c; cy = d; }
          else { if (cx !== sx || cy !== sy) recta(sx, sy); out += 'Z'; }
        }
        const kk = k[ch + r.t[j + 1]]; x += ((mez(G[0], r.s) + (kk ? mez(kk, r.s) : 0)) * z + r.tr) * sq;
      });
    });
    return out;
  }

  /* ---------- Dibujo ---------- */
  function sitioSimbolo(F, tapas, m, desde = -99) { // el mayor círculo libre dentro de la forma
    let best = [200, 240, 0];
    for (let y = Math.max(F.y0 + 16, desde); y < F.y1 - 16; y += 4) { if (tapas.some(([a, b]) => y > a && y < b)) continue;
      let d = 999; for (const [a, b] of tapas) d = Math.min(d, Math.abs(y - a) - 8, Math.abs(y - b) - 8); for (const p of F.P) d = Math.min(d, Math.hypot(p[0] - 200, p[1] - y) - m + 4); if (d > best[2] + .5) best = [200, y, d]; }
    return best;
  }
  function sitioAnio(F, tapas, m, w, cap, abajo) { // el año va lo más abajo (o arriba) que quepa
    const ok = y => { const l = [y - cap / 2, y + cap / 2]; return l.every(v => F.lado(v) + m <= 200 - w) && [200 - w, 200].every(x => { const a = F.alto(x); return a && l[0] >= a[0] + m * .7 && l[1] <= a[1] - m * .7; }) && !tapas.some(([a, b]) => l[1] > a - 5 && l[0] < b + 5); };
    for (let i = 0; i < 200; i++) { const y = abajo ? F.y1 - i * 3 : F.y0 + i * 3; if (y < F.y0 || y > F.y1) return null; if (tapas.some(([a, b]) => abajo ? y < b && b < 590 : y > a && a > -90)) return null; if (ok(y)) return y; } return null;
  }
  const plano = (t, cx, cy, W, H) => { const L = { W, H, curvo: false, alto: () => H, map: (u, v) => [cx + (u - .5) * W, cy + (v - .5) * H] }; return letras({ n: 1, rs: [renglon(t, L)], h: { linea: () => L } }); };
  const estrella = (cx, cy, r) => { let d = ''; for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .42 : r, a = Math.PI * i / 5; d += (i ? 'L' : 'M') + N(cx + q * Math.sin(a)) + ' ' + N(cy - q * Math.cos(a)); } return d + 'Z'; };
  const NEXOS = /^(DE|DEL|LA|LAS|LOS|EL|CON|Y|A|EN)$/;
  function iniciales(t) { const w = limpia(t).split(' ').filter(Boolean), v = w.filter(x => !NEXOS.test(x)); return (v.length > 1 ? v : w).map(x => x[0]).join('').slice(0, 3); }
  let serie = 0;
  const simbolos = {}; const simbolo = id => { if (!simbolos._) { for (const c in window.SIMBOLOS) for (const s of window.SIMBOLOS[c]) simbolos[s[0]] = s; simbolos._ = 1; } return simbolos[id]; };
  function rayas(c, F) {
    if (c.rayas === 'no') return ''; const n = c.n, v = c.rayas === 'vertical', a = v ? F.x0 : F.y0, u = ((v ? F.x1 : F.y1) - a) / (2 * n + 1); let d = '';
    if (c.rayas === 'diagonal') { const w = 640 / (2 * n + 1); for (let i = 0; i < n; i++) { const x = -330 + (2 * i + 1) * w * 1.25; d += `M${N(x)} 500L${N(x + w * 1.25)} 500L${N(x + w * 1.25 + 330)} -20L${N(x + 330)} -20Z`; } return d; }
    for (let i = 0; i < n; i++) { const p = N(a + (2 * i + 1) * u); d += v ? `M${p} -20h${N(u)}v540h${N(-u)}z` : `M-60 ${p}h520v${N(u)}h-520z`; } return d;
  }
  function svg(c, o = {}) {
    const F = forma(c.forma), d = FORMAS[c.forma][1], libre = c.forma === 'libre', p = GAMAS[c.gama][c.combo] || GAMAS[c.gama][0], una = c.gama === 'tinta', tz = { ...TINTAS, ...o.tintas, 1: '#fff', 0: '#000' }, K = k => tz[p[k]], id = 'e' + (++serie), m = margen(c);
    const e = c.sitio === 'no' ? null : encaja(c), pinta = e && (e.ve >= MINIMO || o.siempre) ? e : null;
    const fuera = c.borde === 'grueso' ? 18 : 11, corte = p.f === p.l ? K('t') : K('l');
    let s = libre ? '' : `<path d="${d}" fill="${K('l')}" stroke="${K('l')}" stroke-width="${fuera * 2}" stroke-linejoin="round"/><g clip-path="url(#${id})"><path fill="${K('a')}" d="M-60-20H460V500H-60z"/>`;
    const div = libre ? '' : DIVISIONES[c.div][1], ra = libre ? '' : rayas(c, F), halo = !libre && (div || ra || p.s === p.a);
    const tapas = pinta && pinta.h.tapas ? [...pinta.h.tapas] : [], filoH = k => halo ? ` stroke="${K('h')}" stroke-width="${N((una ? 22 : 18) / k)}" stroke-linejoin="round" paint-order="stroke"` : '', colS = libre ? (una ? K('l') : c.gama === 'torneo' ? tz.R : K('l')) : K('s');
    const icono = (id, cx, cy, L, col, f) => { const y = simbolo(id), z = L / 512; return `<path transform="translate(${N(cx - L / 2)} ${N(cy - L / 2)}) scale(${z.toFixed(4)})" fill="${col}"${f ? filoH(z) : ''} d="${y[2]}"/>`; };
    if (ra && div) s += `<clipPath id="${id}d"><path d="${div}"/></clipPath><path clip-path="url(#${id}d)" fill="${K('b')}" d="${ra}"/>`;
    else if (ra || div) s += `<path fill="${K('b')}" d="${ra || div}"/>`;
    let banda = '', filo2 = o.filo ? `<path d="${d}" fill="none" stroke="${o.filo}" stroke-width="${fuera * 2 + 18}" stroke-linejoin="round"/>` : '';
    if (libre);
    else if (pinta && c.sitio === 'aro') { const { ix, iy, tot, punto, H } = pinta.h, q = (a, b) => `M200 ${N(240 - b)}A${N(a)} ${N(b)} 0 1 0 200 ${N(240 + b)}A${N(a)} ${N(b)} 0 1 0 200 ${N(240 - b)}Z`;
      s += `<path fill="${K('f')}" fill-rule="evenodd" d="M-20 0H420V480H-20Z${q(ix, iy)}"/><path d="${q(ix, iy)}" fill="none" stroke="${corte}" stroke-width="7"/>`;
      for (const l of [-1, 1]) { const [x, y] = punto(l * tot * (pinta.an ? .345 : pinta.n > 1 ? .25 : .38), H / 2); s += c.adorno in ADORNOS && c.adorno !== 'no' ? c.adorno === 'estrella' ? `<path fill="${K('t')}" d="${estrella(x, y, H * .4)}"/>` : icono(c.adorno, x, y, H * .82, K('t')) : `<path fill="${K('t')}" d="M${N(x - 7)} ${N(y)}l7-7 7 7-7 7z"/>`; } }
    else if (pinta && pinta.h.banda) { const [a, b] = pinta.h.banda, y0 = Math.max(a, -20), y1 = Math.min(b, 500); s += `<path fill="${K('f')}" d="M-60 ${N(y0)}H460V${N(y1)}H-60z"/>`; for (const y of [y0, y1]) if (y > F.y0 && y < F.y1) s += `<path fill="${corte}" d="M-60 ${N(y - 4)}h520v8h-520z"/>`; }
    if (libre); else if (una) for (const [w, q] of c.borde === 'doble' ? [[38, 0], [28, 1], [16, 0]] : [[14, 0]]) s += `<path d="${d}" fill="none" stroke="${tz[q]}" stroke-width="${w}"/>`;
    else if (c.borde === 'doble') s += `<path d="${d}" fill="none" stroke="${K('l')}" stroke-width="26"/><path d="${d}" fill="none" stroke="${tz[c.gama === 'neutro' ? 'W' : 'B']}" stroke-width="18"/>`;
    if (!libre) s += '</g>';
    if (pinta && pinta.h.cintas && !libre) for (const { T, B } of pinta.h.cintas) { const q = 14, arco = (f, y, i, z) => { const P = []; for (let k = 0; k <= 16; k++) { const x = i + (z - i) * k / 16; P.push(N(x) + ' ' + N(f(x) + y)); } return P; };
      const cola = z => { const X = x => z < 0 ? x : 400 - x, a = T(8) - q + 20, b = B(8) + q + 20; return `M${X(52)} ${N(a + 4)}L${X(-20)} ${N(a - 6)}L${X(0)} ${N((a + b) / 2 - 4)}L${X(-20)} ${N(b - 6)}L${X(52)} ${N(b + 4)}Z`; };
      const filo = p.f === p.l ? K('t') : K('l'), gr = una && p.f === '1' ? 13 : 7, cuerpo = `M${arco(T, -q, 6, 394).join('L')}L${arco(B, q, 394, 6).join('L')}Z`;
      if (o.filo) filo2 += `<path d="${cola(-1)}${cola(1)}${cuerpo}" fill="none" stroke="${o.filo}" stroke-width="25" stroke-linejoin="round"/>`;
      banda += [cola(-1) + cola(1), cuerpo].map(x => `<path d="${x}" fill="${K('f')}" stroke="${filo}" stroke-width="${gr}" stroke-linejoin="round"/>`).join(''); }
    // Año suelto
    const an = anioDe(c); if (an && !libre && c.sitio !== 'aro' && c.sitio !== 'cintas') { const cap = 34, w = ancho(an, 1) * cap / 2 + 4, y = sitioAnio(F, tapas, m, w, cap, !['abajo', 'cinta'].includes(c.sitio));
      if (y) { tapas.push(['abajo', 'cinta'].includes(c.sitio) ? [-99, y + cap / 2] : [y - cap / 2, 600]); s += `<path fill="${colS}"${filoH(1)} d="${plano(an, 200, y, w * 2, cap)}"/>`; } }
    // Símbolo o iniciales
    const ini = c.simbolo === 'iniciales' ? limpia(c.ini || iniciales(c.texto)).replace(/ /g, '').slice(0, 3) : '';
    if (ini || simbolo(c.simbolo)) { let [cx, cy, r] = pinta && pinta.h.ix ? [200, 240, Math.min(pinta.h.ix, pinta.h.iy) - 10] : sitioSimbolo(F, tapas, m); r = Math.min(r, 160); if (r > 18) {
      const disco = c.disco && !libre, col = disco ? K('t') : colS, k = disco ? .77 : 1;
      if (disco) s += `<path d="M${cx - N(r)} ${cy}a${N(r)} ${N(r)} 0 1 1 ${N(r) * 2} 0a${N(r)} ${N(r)} 0 1 1 ${-N(r) * 2} 0z" fill="${K('f')}" stroke="${corte}" stroke-width="7"/>`;
      if (ini) { const [W, H] = [[1.15, 1.5], [1.65, 1.25], [1.85, 1.02]][ini.length - 1]; s += `<path fill="${col}"${disco ? '' : filoH(1)} d="${plano(ini, cx, cy, W * r * k, H * r * k)}"/>`; }
      else s += icono(c.simbolo, cx, cy, r * 1.62 * k, col, !disco); } }
    // Adorno bajo la banda central
    if (!libre && pinta && c.sitio === 'centro' && c.adorno in ADORNOS && c.adorno !== 'no') { const b = pinta.h.banda[1]; let [cx, cy, r] = sitioSimbolo(F, [...tapas, [-99, b]], m - 4, b); r = Math.min(r, 46); if (r > 13) s += c.adorno === 'estrella' ? `<path fill="${colS}"${filoH(1)} d="${estrella(cx, cy, r * .95)}"/>` : icono(c.adorno, cx, cy, r * 1.8, colS, true); }
    s += banda; if (pinta) s += `<path fill="${libre ? K('l') : K('t')}" d="${letras(pinta)}"/>`;
    // Remate por encima de la forma
    let alto = -8; const borde = libre ? 0 : fuera, techo = x => F.alto(x)[0] - borde, kr = una ? K('l') : c.gama === 'torneo' ? tz.R : K('l');
    if (/^e[123]$/.test(c.remate)) for (const x of [[200], [170, 230], [144, 200, 256]][c.remate[1] - 1]) { const y = Math.min(techo(x), techo(200) + 22) - 12 - 21; alto = Math.min(alto, y - 34); s += `<path fill="${kr}" d="${estrella(x, y, 26)}"/>`; }
    else if (c.remate === 'corona' || c.remate === 'aguila') { const [id, bx, by, bw, bh, W] = c.remate === 'corona' ? CORONA : AGUILA, z = W / bw, y = Math.min(techo(200), techo(200 - W * .3)) - 9 - bh * z; alto = Math.min(alto, y - 12); s += `<path transform="translate(${N(200 - (bx + bw / 2) * z)} ${N(y - by * z)}) scale(${z.toFixed(4)})" fill="${kr}" d="${simbolo(id)[2]}"/>`; }
    const vh = 488 - alto + (o.filo ? 24 : 0), vw = vh * 460 / 496, vb = [N(200 - vw / 2), N(alto - (o.filo ? 12 : 0)), N(vw), N(vh)].join(' ');
    const et = String(o.titulo || 'Escudo').replace(/[&<>"]/g, x => '&#' + x.charCodeAt() + ';');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${o.lado ? ` width="${Math.round(o.lado * 460 / 496)}" height="${o.lado}"` : ''} role="img" aria-label="${et}"><clipPath id="${id}"><path d="${d}"/></clipPath>${una ? `<mask id="${id}m" maskUnits="userSpaceOnUse" x="-200" y="-250" width="800" height="800">${s}</mask><path mask="url(#${id}m)" fill="${o.tinta || TINTAS.K}" d="M-200-250H600V550H-200z"/>` : filo2 + s}</svg>`;
  }
  const nombre = c => { if (c.sitio === 'no') return { cabe: true, alto: 0 }; const e = encaja(c); return { cabe: !!e && e.ve >= MINIMO, alto: e ? e.ve : 0 }; };
  const sitios = f => f === 'libre' ? ['abajo', 'arriba', 'no'] : ['arriba', 'centro', 'abajo', ...(AROS[f] ? ['aro'] : []), 'cinta', 'cintaa', 'cintas', 'no'];
  function mejorSitio(c) { // el sitio donde más grande se lee; la cinta y "sin nombre" quedan de reserva
    let b = null, bv = 0; for (const s of sitios(c.forma)) { if (s === 'no') continue; const n = nombre({ ...c, sitio: s }), v = n.alto * (s.startsWith('cinta') ? .7 : s === 'aro' ? 1.5 : 1); if (n.cabe && v > bv) bv = v, b = s; } return b || 'no';
  }
  // La misma ficha con otro nombre: si ya no se lee en su sitio, lo pasa a donde mejor se lea
  const conNombre = (c, texto) => { const r = { ...c, texto }; if (r.sitio !== 'no' && limpia(texto) && !(sitios(r.forma).includes(r.sitio) && nombre(r).cabe)) r.sitio = mejorSitio(r); return r; };
  // Comprueba una ficha guardada antes de dibujarla
  const hay = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
  function sanea(c) { if (!c || !hay(FORMAS, c.forma)) return null; return { forma: c.forma, borde: hay(BORDES, c.borde) ? c.borde : 'fino', div: hay(DIVISIONES, c.div) ? c.div : 'liso', rayas: hay(RAYAS, c.rayas) ? c.rayas : 'no',
    n: Math.min(7, Math.max(1, Math.round(+c.n) || 3)), simbolo: c.simbolo === 'iniciales' || simbolo(c.simbolo) ? c.simbolo : '', ini: String(c.ini || '').slice(0, 3), anio: anioDe(c), remate: hay(REMATES, c.remate) ? c.remate : 'no', adorno: hay(ADORNOS, c.adorno) ? c.adorno : 'no', disco: !!c.disco, texto: String(c.texto || '').slice(0, 40), sitio: hay(SITIOS, c.sitio) ? c.sitio : 'arriba', gama: hay(GAMAS, c.gama) ? c.gama : 'torneo', combo: Math.min(5, Math.max(0, Math.round(+c.combo) || 0)) }; }
  return { svg, conNombre, sanea, nombre, sitios, mejorSitio, limpia, simbolo, iniciales, REMATES, ADORNOS, TINTAS, GAMAS, FORMAS, BORDES, DIVISIONES, RAYAS, SITIOS };
})();
