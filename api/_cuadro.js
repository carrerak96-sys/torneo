// El mismo cálculo del cuadro que usa la app de Stories
function calc(t){
  const n=t.teams.length, R=Math.log2(t.slots.length), rounds=[];
  for(let r=0;r<R;r++){const list=[];
    for(let m=0;m<t.slots.length/2**(r+1);m++){
      const k=r+'-'+m, x=t.res[k]||{}, a=r?rounds[r-1][2*m].win:t.slots[2*m], b=r?rounds[r-1][2*m+1].win:t.slots[2*m+1];
      const bye=r===0&&n>1&&(!a||!b), w=bye?(a?0:1):(a&&b&&(x.w===0||x.w===1)?x.w:null);
      list.push({k,r,m,a,b,bye,w,win:w===null?null:[a,b][w],lose:w===null||bye?null:[a,b][1-w],s:x.s||['',''],d:'',h:'',p:''});
    }rounds.push(list)}
  let third=null;
  if(t.third&&R>1){const [p,q]=rounds[R-2],x=t.res['3p']||{},w=p.lose&&q.lose&&(x.w===0||x.w===1)?x.w:null;
    third={k:'3p',r:R-1,m:1,a:p.lose,b:q.lose,w,win:w===null?null:[p.lose,q.lose][w],s:x.s||['',''],d:'',h:'',p:''}}
  return{rounds,third,R};
}
const RN={1:'Final',2:'Semifinales',4:'Cuartos',8:'Octavos',16:'Dieciseisavos'}, RS={...RN,2:'Semis',16:'16avos'}, R1={...RN,2:'Semifinal'};
const roundName=(c,r,o=RN)=>o[c.rounds[r].length];
const inRound=(c,r)=>[...c.rounds[r].filter(m=>!m.bye),...(r===c.R-1&&c.third?[c.third]:[])];
const find=(c,k)=>k==='3p'?c.third:c.rounds.flat().find(m=>m.k===k);
function clearNext(t,k){ // si cambia quién pasa, se limpian los resultados que dependían de ello
  if(k==='3p')return 0; let [r,m]=k.split('-').map(Number),n=0;const R=Math.log2(t.slots.length);
  const wipe=q=>{const x=t.res[q];if(x&&(x.w!=null||x.s?.some(v=>v!==''))){n++;delete x.w;delete x.s}};
  if(r<=R-2)wipe('3p'); while(++r<R){m>>=1;wipe(r+'-'+m)} return n;
}

const txt = (v, n) => typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, n) : '';
export const lee = j => { let t; try { t = JSON.parse(j); } catch {} return t && !t.ex && Array.isArray(t.teams) && Array.isArray(t.slots) ? { ...t, res: t.res || {} } : null; };
// Lo que puede verse fuera: nombres, escudos, cruces y resultados
export const publico = t => { const res = {}; for (const [k, r] of Object.entries(t?.res || {})) if (/^(\d+-\d+|3p)$/.test(k) && r) res[k] = { s: [0, 1].map(i => txt(r.s?.[i], 3)), w: r.w === 0 || r.w === 1 ? r.w : null };
  return { title: txt(t?.title, 60), third: !!t?.third, slots: t ? t.slots.map(x => x === null ? null : txt(x, 60)) : [null, null], res, teams: (t?.teams || []).map(x => ({ id: txt(x.id, 60), name: txt(x.name, 60), ...(x.corto != null ? { corto: txt(x.corto, 60) } : {}), ...(x.e && typeof x.e === 'object' ? { e: x.e } : {}) })) }; };
export const partido = (t, k) => { const m = t && find(calc(t), k); return m && m.a && m.b && !m.bye ? m : null; };
export function partidos(t) { if (!t || t.teams.length < 2) return []; const c = calc(t), eq = id => { const x = t.teams.find(q => q.id === id); return { id, name: txt(x?.name, 60), corto: x?.corto, e: x?.e }; };
  return c.rounds.flatMap((_, r) => inRound(c, r).filter(m => m.a && m.b).map(m => ({ k: m.k, r, ronda: m.k === '3p' ? 'Tercer puesto' : roundName(c, r), a: eq(m.a), b: eq(m.b), s: m.s, w: m.w }))); }
// ¿Se ha jugado ya algo que dependa de este partido?
export function siguiente(t, k) { if (k === '3p') return false; let [r, m] = k.split('-').map(Number); const R = Math.log2(t.slots.length), hay = q => { const x = t.res[q]; return !!x && (x.w != null || !!x.s?.some(v => v !== '')); };
  if (t.third && r === R - 2 && hay('3p')) return true; return r < R - 1 && hay((r + 1) + '-' + (m >> 1)); }
export function pon(t, k, s, w) { const x = t.res[k] = { ...(t.res[k] || {}), s: s.map(String) }, antes = x.w ?? null; if (w === null) delete x.w; else x.w = w; if (w !== null && antes !== null && antes !== w) clearNext(t, k); return t; }
// Al guardar desde Stories no se pisa lo que el marcador haya anotado después de la última lectura
export function respeta(t, vivos, desde, ahora) { let n = 0; if (!ahora) return 0;
  for (const v of vivos.filter(v => v.ver > desde).sort((a, b) => a.k < b.k ? -1 : 1)) { const m = partido(t, v.k), h = partido(ahora, v.k); if (!m || !h || m.a !== h.a || m.b !== h.b) continue;
    if (JSON.stringify([m.s.map(String), m.w]) !== JSON.stringify([h.s.map(String), h.w])) { pon(t, v.k, h.s, h.w); n++; } } return n; }
