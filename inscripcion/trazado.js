/* Convierte el escudo de una tinta en un único trazado con huecos reales, sin máscaras:
   Trazado(svg) -> d   (necesita clipper.js) */
window.Trazado = svg => {
  const C = window.ClipperLib, Z = 1000, TOL = .04, doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
  const P = (x, y) => ({ X: Math.round(x * Z), Y: Math.round(y * Z) });
  function aplana(d, k = 1, tx = 0, ty = 0) { // trazado SVG -> polígonos
    const out = []; let q = null, x = 0, y = 0, sx = 0, sy = 0, px, py, prev = '', i = 0;
    const tol = TOL / k, pon = (a, b) => { q.push(P(a * k + tx, b * k + ty)); x = a; y = b; };
    const cub = (a, b, c, e, f, g) => { const x0 = x, y0 = y, n = Math.min(64, Math.max(2, Math.ceil(Math.sqrt(.75 * Math.max(Math.hypot(x0 - 2 * a + c, y0 - 2 * b + e), Math.hypot(a - 2 * c + f, b - 2 * e + g)) / tol)))); for (let j = 1; j <= n; j++) { const t = j / n, u = 1 - t; pon(u * u * u * x0 + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * f, u * u * u * y0 + 3 * u * u * t * b + 3 * u * t * t * e + t * t * t * g); } };
    const cua = (a, b, f, g) => cub(x + (a - x) * 2 / 3, y + (b - y) * 2 / 3, f + (a - f) * 2 / 3, g + (b - g) * 2 / 3, f, g);
    const arc = (rx, ry, rot, la, sw, X, Y) => { rx = Math.abs(rx); ry = Math.abs(ry); if (!rx || !ry) return pon(X, Y); const f = rot * Math.PI / 180, co = Math.cos(f), si = Math.sin(f), dx = (x - X) / 2, dy = (y - Y) / 2, a = co * dx + si * dy, b = -si * dx + co * dy, l = a * a / rx / rx + b * b / ry / ry; if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
      const s = (la === sw ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * b * b - ry * ry * a * a) / (rx * rx * b * b + ry * ry * a * a))), cx1 = s * rx * b / ry, cy1 = -s * ry * a / rx, cx = co * cx1 - si * cy1 + (x + X) / 2, cy = si * cx1 + co * cy1 + (y + Y) / 2, t1 = Math.atan2((b - cy1) / ry, (a - cx1) / rx); let dt = Math.atan2((-b - cy1) / ry, (-a - cx1) / rx) - t1; if (sw && dt < 0) dt += 2 * Math.PI; if (!sw && dt > 0) dt -= 2 * Math.PI;
      const n = Math.max(2, Math.ceil(Math.abs(dt) / Math.acos(Math.max(0, 1 - tol / Math.max(rx, ry))) / 2)); for (let j = 1; j < n; j++) { const t = t1 + dt * j / n; pon(co * rx * Math.cos(t) - si * ry * Math.sin(t) + cx, si * rx * Math.cos(t) + co * ry * Math.sin(t) + cy); } pon(X, Y); };
    const num = () => { const re = /[\s,]*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)/iy; re.lastIndex = i; const m = re.exec(d); if (!m) throw new Error('Trazado: ' + d.slice(i, i + 20)); i = re.lastIndex; return +m[1]; };
    const flag = () => { while (/[\s,]/.test(d[i])) i++; return +d[i++]; };
    const sigue = () => { const re = /[\s,]*/y; re.lastIndex = i; re.exec(d); i = re.lastIndex; return i < d.length; };
    let op = '';
    while (sigue()) {
      if (/[a-z]/i.test(d[i])) op = d[i++]; else if (op === 'M') op = 'L'; else if (op === 'm') op = 'l';
      const r = op === op.toLowerCase(), X = v => r ? x + v : v, Y = v => r ? y + v : v, O = op.toUpperCase();
      if (O === 'Z') { x = sx; y = sy; q = null; prev = O; continue; }
      if (O === 'M') { const a = X(num()), b = Y(num()); out.push(q = []); pon(a, b); sx = a; sy = b; prev = O; continue; }
      if (!q) { out.push(q = []); pon(x, y); }
      if (O === 'L') pon(X(num()), Y(num())); else if (O === 'H') pon(X(num()), y); else if (O === 'V') pon(x, Y(num()));
      else if (O === 'C' || O === 'S') { const c = O === 'C' ? [X(num()), Y(num())] : /[CS]/.test(prev) ? [2 * x - px, 2 * y - py] : [x, y], e = [X(num()), Y(num())], f = [X(num()), Y(num())]; cub(...c, ...e, ...f); [px, py] = e; }
      else if (O === 'Q' || O === 'T') { const c = O === 'Q' ? [X(num()), Y(num())] : /[QT]/.test(prev) ? [2 * x - px, 2 * y - py] : [x, y], f = [X(num()), Y(num())]; cua(...c, ...f); [px, py] = c; }
      else if (O === 'A') { const a = num(), b = num(), c = num(), l = flag(), s = flag(); arc(a, b, c, l, s, X(num()), Y(num())); }
      prev = O;
    }
    return out.filter(p => p.length > 2);
  }
  const op = (tipo, a, b, fb = 1) => { const c = new C.Clipper(), r = new C.Paths(); if (a.length) c.AddPaths(a, C.PolyType.ptSubject, true); if (b.length) c.AddPaths(b, C.PolyType.ptClip, true); c.Execute(tipo, r, 1, fb); return r; };
  const { ctUnion: U, ctDifference: D, ctIntersection: I } = C.ClipType, id = u => doc.getElementById(/#([^)]+)/.exec(u)[1]);
  const cajas = {}; const caja = u => cajas[u] = cajas[u] || op(U, [], aplana(id(u).firstElementChild.getAttribute('d')));
  let tinta = [];
  const recorre = (n, clips) => { for (const e of n.children) { const at = k => e.getAttribute(k), cl = at('clip-path') ? [...clips, caja(at('clip-path'))] : clips; if (e.tagName === 'g') { recorre(e, cl); continue; } if (e.tagName === 'clipPath') continue;
    const m = /translate\(([-\d.]+) ([-\d.]+)\) scale\(([\d.]+)\)/.exec(at('transform') || ''), k = m ? +m[3] : 1, cx = +at('cx'), cy = +at('cy'), R = +at('r');
    const p = aplana(e.tagName === 'circle' ? `M${cx - R} ${cy}A${R} ${R} 0 1 1 ${cx + R} ${cy}A${R} ${R} 0 1 1 ${cx - R} ${cy}Z` : at('d'), k, m ? +m[1] : 0, m ? +m[2] : 0);
    const pinta = (g, col) => { for (const c of cl) g = op(I, g, c); tinta = op(col === '#fff' ? U : D, tinta, g); };
    const f = at('fill') !== 'none' && (() => pinta(op(U, [], p, at('fill-rule') === 'evenodd' ? 0 : 1), at('fill')));
    const t = at('stroke') && (() => { const o = new C.ClipperOffset(2, TOL * Z), r = new C.Paths(); o.AddPaths(p, C.JoinType.jtRound, C.EndType.etClosedLine); o.Execute(r, at('stroke-width') * k * Z / 2); pinta(r, at('stroke')); });
    for (const z of at('paint-order') ? [t, f] : [f, t]) if (z) z(); } };
  recorre(doc.querySelector('mask'), []);
  const n = v => +(v / Z).toFixed(2);
  return C.Clipper.CleanPolygons(tinta, 10).filter(p => p.length > 2 && Math.abs(C.Clipper.Area(p)) > 4e5).map(p => 'M' + p.map(a => n(a.X) + ' ' + n(a.Y)).join('L') + 'Z').join('');
};
