/* ============================================================
   iso-core.js — Motor isométrico basado en Colorfigures (April Zhu, licencia MIT)
   https://april-zhu.com/colorfigures
   Optimizado para Learn Ingeniería Industrial:
   - Renderizado a 60 FPS (suspende filtro #hand durante movimiento y usa camOnly)
   - Zoom interactivo (− 100% +, Ctrl/Cmd+rueda, pinch táctil) y paneo al hacer zoom
   - Encuadre amplio (~25-30% más grande), montaje en contenedor, Rayos X y Etiquetas
   ============================================================ */

/* ---------- palettes ---------- */
const PALS = {
  mustard: { l:'#f4b829', m:'#d49c1f', d:'#4e4a18', es:'Mostaza' },
  tomato:  { l:'#ef6a4c', m:'#cf5038', d:'#4a2219', es:'Tomate' },
  mint:    { l:'#93d3b0', m:'#71b693', d:'#1f4034', es:'Menta' },
  cobalt:  { l:'#76a0e2', m:'#5a82c6', d:'#1c2948', es:'Cobalto' },
  blush:   { l:'#f3a6bb', m:'#d8869c', d:'#4b2430', es:'Rosa' },
};
const METAL   = { l:'#eef0f0', m:'#c6ccce', d:'#8f989b' };
const CLEAR   = { l:'#e4f2f4', m:'#c4dfe4', d:'#97b9c0' };
const CERAMIC = { l:'#fbfaf3', m:'#e3e0d2', d:'#bdb8a6' };
const DARK    = { l:'#55504a', m:'#3d3935', d:'#272421' };
const INK = '#231e16';
const SHADOW = '#41538f';

/* ---------- projection (x = depth toward viewer-right, y = toward viewer-left, z = up) ---------- */
const C = Math.cos(Math.PI/6), S = Math.sin(Math.PI/6);
let OX = 0, OY = 0;
let VIEW = 0, RC = [0, 0], RCZ = 0;
const VIEW_NAMES = ['frente', 'lateral izq.', 'atrás', 'lateral der.'];
const TURNS = [0, 2];
const YAW0 = 45, PITCH0 = Math.atan(1/Math.SQRT2) * 180/Math.PI, CAM_K = Math.sqrt(1.5);
let YAW = YAW0, PITCH = PITCH0, CAM_R, CAM_U, CAM_V, CAM_D;
const camBasis = (yaw, pitch) => {
  const t = yaw*Math.PI/180, p = pitch*Math.PI/180, ct = Math.cos(t), st = Math.sin(t), cp = Math.cos(p), sp2 = Math.sin(p);
  return { R:[st,-ct,0], U:[-sp2*ct,-sp2*st,cp], V:[cp*ct,cp*st,sp2] };
};
const CAM_B0 = camBasis(YAW0, PITCH0);
let CAM_LIM = null;
function setCam(yaw, pitch){
  YAW = CAM_LIM == null ? yaw : Math.max(YAW0 - CAM_LIM, Math.min(YAW0 + CAM_LIM, yaw));
  PITCH = CAM_LIM == null ? Math.max(6, Math.min(78, pitch)) : Math.max(15, Math.min(62, pitch));
  const b = camBasis(YAW, PITCH);
  CAM_R = b.R; CAM_U = b.U; CAM_V = b.V; CAM_D = CAM_U.map(v => -v);
}
setCam(YAW0, PITCH0);
const camDot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const rotV = n => { const r = camDot(n,CAM_R), u = camDot(n,CAM_U), v = camDot(n,CAM_V); return [0,1,2].map(i => CAM_B0.R[i]*r + CAM_B0.U[i]*u + CAM_B0.V[i]*v); };
const yawTurn = ([x,y]) => { const t = (YAW - YAW0)*Math.PI/180, c = Math.cos(t), s = Math.sin(t); return [x*c - y*s, x*s + y*c]; };
const rotXY = (x,y) => [x, y];
const P0 = (x,y,z) => [(x-y)*C + OX, (x+y)*S - z + OY];
const P  = (x,y,z) => {
  const q = [x-RC[0], y-RC[1], z-RCZ];
  return [CAM_K*camDot(q,CAM_R) + (RC[0]-RC[1])*C + OX, CAM_K*camDot(q,CAM_D) + (RC[0]+RC[1])*S - RCZ + OY];
};
const Dv = (x,y,z) => [CAM_K*camDot([x,y,z],CAM_R), CAM_K*camDot([x,y,z],CAM_D)];
const depthOf = p => camDot(p, CAM_V);
const boxMid = b => [0,1,2].map(k => (b[0][k] + b[1][k]) / 2);
const sepOrder = (p, q) => {
  if (!p.box || !q.box) return 0;
  for (let k = 0; k < 3; k++){
    if (p.box[1][k] <= q.box[0][k] + 1e-6) return CAM_V[k] >= 0 ? -1 : 1;
    if (q.box[1][k] <= p.box[0][k] + 1e-6) return CAM_V[k] >= 0 ? 1 : -1;
  }
  return 0;
};
const byDepth = parts => parts.filter(Boolean).sort((p,q) => sepOrder(p,q) || (depthOf(p.at || boxMid(p.box)) - depthOf(q.at || boxMid(q.box)))).map(p => p.svg).join('');
const nearHalf = () => [YAW - 90, YAW + 90], farHalf = () => [YAW + 90, YAW + 270];
const openShell = (A, B, colour, contents = '') => loft(A, B, colour, true) + contents + loft(A, B, colour);
const f  = v => v.toFixed(1);
const pd = (pts, close=true) => 'M' + pts.map(p => { const q = P(p[0],p[1],p[2]); return f(q[0])+' '+f(q[1]); }).join('L') + (close ? 'Z' : '');
const sp = pts => 'M' + pts.map(q => f(q[0])+' '+f(q[1])).join('L') + 'Z';

/* ---------- 2D shapes in a plane's (u,v) coords ---------- */
const arcUV  = (cu,cv,r,a0,a1,n=7) => { const o=[]; for (let i=0;i<=n;i++){ const a=(a0+(a1-a0)*i/n)*Math.PI/180; o.push([cu+r*Math.cos(a), cv+r*Math.sin(a)]); } return o; };
const rrUV   = (u0,v0,u1,v1,r,n=7) => r <= 0 ? rectUV(u0,v0,u1,v1) : [...arcUV(u1-r,v0+r,r,-90,0,n), ...arcUV(u1-r,v1-r,r,0,90,n), ...arcUV(u0+r,v1-r,r,90,180,n), ...arcUV(u0+r,v0+r,r,180,270,n)];
const rectUV = (u0,v0,u1,v1) => [[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
const ellUV  = (cu,cv,ru,rv,n=24) => Array.from({length:n}, (_,i) => { const a=i/n*2*Math.PI; return [cu+ru*Math.cos(a), cv+rv*Math.sin(a)]; });
const PX = x => ([u,v]) => [x,u,v];
const PY = y => ([u,v]) => [u,y,v];
const PZ = z => ([u,v]) => [u,v,z];
const on = (plane, uv) => uv.map(plane);

/* ---------- vectors + shading ---------- */
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const norm=a=>{ const l=Math.hypot(...a)||1; return a.map(v=>v/l); };
const avg=ps=>ps.reduce((s,p)=>[s[0]+p[0]/ps.length,s[1]+p[1]/ps.length,s[2]+p[2]/ps.length],[0,0,0]);
const vis = n => { const r = rotV(n); return r[0]+r[1]+r[2] > 1e-6; };
const facing = vis;
const SHADOW_K = 0.85, AZ_MIN = 20, AZ_MAX = 160;
const SHADOW_LEN = 0.45;
let L = [0,0,1], SH = [0,0];
function setLight(deg){ const a=deg*Math.PI/180; SH=[SHADOW_K*Math.cos(a), SHADOW_K*Math.sin(a)]; L=norm([-SH[0],-SH[1],1]); }
const LIN = norm([.6,.2,1]);
const SOFT = .18;
const step3 = (d, hi, lo, m) => {
  const ss = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a)/(b - a))); return k*k*(3 - 2*k); };
  const a = ss(hi - SOFT, hi + SOFT, d), b = ss(lo - SOFT, lo + SOFT, d);
  return a >= 1 ? m.l : b <= 0 ? m.d : a > 0 ? mix(m.m, m.l, a) : b < 1 ? mix(m.d, m.m, b) : m.m;
};
const tone  = (n,m) => step3(dot(rotV(n),L),   -.15, -.45, m);
const toneI = (n,m) => step3(dot(rotV(n),LIN),  .6,   .05, m);
const mix = (a,b,t) => '#' + [1,3,5].map(i => Math.round(parseInt(a.substr(i,2),16)*(1-t) + parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');
const matOf = hex => ({ l:hex, m:mix(hex,'#000000',.16), d:mix(hex,'#000000',.42) });
const ease = t => t<.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2;

/* ---------- drawing primitives ---------- */
const ink   = (d,w=1.0) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const fill  = (d,c,extra='') => `<path d="${d}" fill="${c}" ${extra}/>`;
const face  = (d,c) => `<path d="${d}" fill="${c}" stroke="${c}" stroke-width=".7" stroke-linejoin="round"/>`;
const shape = (pts,c,w=.9) => fill(pd(pts),c) + (w ? ink(pd(pts),w) : '');
const line  = (pts,w=.9) => ink(pd(pts,false),w);
function loft(A, B, colour, flip=false){
  const n=A.length, cen=avg(A.concat(B)); let s='';
  for (let i=0;i<n;i++){
    const a0=A[i], a1=A[(i+1)%n], b1=B[(i+1)%n], b0=B[i];
    let nr = norm(cross(sub(a1,a0), sub(b0,a0)));
    if (!isFinite(nr[0])) continue;
    if (dot(nr, sub(avg([a0,a1,b1,b0]), cen)) < 0) nr = nr.map(v=>-v);
    if (flip) nr = nr.map(v=>-v);
    if (vis(nr)) s += face(pd([a0,a1,b1,b0]), colour(nr));
  }
  return s;
}
function hull(pts){
  pts = pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]); const lo=[], up=[];
  for (const p of pts){ while(lo.length>=2 && cr(lo[lo.length-2],lo[lo.length-1],p)<=0) lo.pop(); lo.push(p); }
  for (const p of pts.reverse()){ while(up.length>=2 && cr(up[up.length-2],up[up.length-1],p)<=0) up.pop(); up.push(p); }
  lo.pop(); up.pop(); return lo.concat(up);
}
const hullInk = (pts3, w=1.4) => {
  const h = hull(pts3.map(p=>P(...p))); let a = 0, per = 0;
  for (let i = 0; i < h.length; i++){ const p = h[i], q = h[(i+1) % h.length]; a += p[0]*q[1] - q[0]*p[1]; per += Math.hypot(q[0]-p[0], q[1]-p[1]); }
  const thick = per ? Math.abs(a) / per / (INK_K * INK_REF_VB) : 0;
  return ink(sp(h), Math.min(w, .9 + 20*thick));
};
function box(x0,y0,z0,x1,y1,z1,m,shade=toneI,w=.9){
  const F = [
    [[0,1,0],  [[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]]],
    [[1,0,0],  [[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]]],
    [[0,-1,0], [[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]]],
    [[-1,0,0], [[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]]],
    [[0,0,1],  [[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]]]
  ];
  return F.filter(([n]) => vis(n)).map(([n,q]) => shape(q, shade(n,m), w)).join('');
}
function extrude(profileUV, x0, x1, m, shade=tone){ return loft(on(PX(x0),profileUV), on(PX(x1),profileUV), n=>shade(n,m)); }
function cyl(x,y,z0,z1,r,m,shade=toneI,w=1.2,n=24){
  const A=on(PZ(z0),ellUV(x,y,r,r,n)), B=on(PZ(z1),ellUV(x,y,r,r,n));
  return loft(A,B,nr=>shade(nr,m)) + fill(pd(B),shade([0,0,1],m)) + hullInk([...A,...B],w) + ink(pd(B),w*.8);
}
function cylX(x0,x1,y,z,r,m,shade=toneI,w=1.1,n=20){
  const A=on(PX(x0),ellUV(y,z,r,r,n)), B=on(PX(x1),ellUV(y,z,r,r,n));
  const capB = vis([1,0,0]), cap = capB ? B : A, cn = capB ? [1,0,0] : [-1,0,0];
  return loft(A,B,nr=>shade(nr,m)) + (vis(cn) ? fill(pd(cap),shade(cn,m)) : '') + hullInk([...A,...B],w) + (vis(cn) ? ink(pd(cap),w*.8) : '');
}
function rod(a, b, r, m, shade=toneI, w=1, r1=r, n=16){
  const d = norm(sub(b, a)), u = norm(cross(d, Math.abs(d[2]) < .9 ? [0,0,1] : [1,0,0])), v = cross(d, u);
  const ring = (p, rr) => Array.from({length:n}, (_,i) => {
    const t = i/n*2*Math.PI, c = Math.cos(t)*rr, s2 = Math.sin(t)*rr;
    return [p[0] + u[0]*c + v[0]*s2, p[1] + u[1]*c + v[1]*s2, p[2] + u[2]*c + v[2]*s2];
  });
  const A = ring(a, r), B = ring(b, r1), capB = vis(d), cap = capB ? B : A, cn = capB ? d : d.map(x => -x);
  return loft(A, B, nr => shade(nr, m)) + (Math.max(r, r1) > 0 ? fill(pd(cap), shade(cn, m)) + ink(pd(cap), w*.8) : '') + hullInk([...A, ...B], w);
}
const txM = (o, U, V) => (U[0]*V[1] - U[1]*V[0]) <= .02 * Math.hypot(...U) * Math.hypot(...V) ? `matrix(0 0 0 0 ${f(o[0])} ${f(o[1])})` : `matrix(${U[0].toFixed(4)} ${U[1].toFixed(4)} ${V[0].toFixed(4)} ${V[1].toFixed(4)} ${f(o[0])} ${f(o[1])})`;
const tx = (x,y,z,str,size,col=INK,weight=700) => {
  const o=P(x,y,z);
  return `<text transform="${txM(o, Dv(0,-1,0), Dv(0,0,-1))}" font-size="${size}" fill="${col}" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-weight="${weight}" letter-spacing=".04em">${str}</text>`;
};
const txY = (x,y,z,str,size,col=INK,weight=700) => {
  const o=P(x,y,z);
  return `<text transform="${txM(o, Dv(1,0,0), Dv(0,0,-1))}" font-size="${size}" fill="${col}" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-weight="${weight}" letter-spacing=".04em">${str}</text>`;
};
const castShadow = (pts3, z0=0, clip=null) => {
  const k = SHADOW_LEN / SHADOW_K, [sx, sy] = yawTurn(SH);
  const s = fill(sp(hull(pts3.map(([x,y,z]) => P(x+(z-z0)*sx*k, y+(z-z0)*sy*k, z0)))), SHADOW);
  return clip ? clipTo(clip, s) : s;
};
const BOARD = { l:'#e6e1d4', m:'#cfc8b8', d:'#aaa293' }, WOOD = { l:'#d9a86c', m:'#bf8a4f', d:'#8e6236' };
const boardTop = (x0,y0,x1,y1,h=3,r=5) => on(PZ(h), rrUV(x0,y0,x1,y1,r));
function board(x0,y0,x1,y1,h=3,r=5,m=BOARD){
  const A = on(PZ(0), rrUV(x0,y0,x1,y1,r)), B = boardTop(x0,y0,x1,y1,h,r);
  return loft(A, B, n => toneI(n, m)) + fill(pd(B), m.l) + ink(pd(B), 1) + hullInk([...A, ...B], 1.8);
}
const act  = (name, inner, data='') => `<g data-act="${name}" ${data}>${inner}</g>`;
let _clipN = 0;
function tag(p3, dx, dy, text, on=false){
  const u = window.LBL_U ? LBL_U() : 0, n = ((window.__ln || (window.__ln = {}))[text] || (__ln[text] = Object.keys(__ln).length + 1));
  const k = INK_K, [X,Y] = P(...p3), fs = u ? 10*u : 8.4*k, h = u ? 17*u : fs*1.8, w = u ? h*(n > 9 ? 1.3 : 1) : text.length*fs*.62 + fs*1.5, cx = X + dx*k, cy = Y + dy*k;
  return `<g class="tag${on ? ' on' : ''}" data-n="${n}" data-t="${text}"><path d="M${f(X)} ${f(Y)}L${f(cx)} ${f(cy)}" fill="none" stroke="${INK}" stroke-width="1"/>`
    + `<circle cx="${f(X)}" cy="${f(Y)}" r="${f(1.3*k)}" fill="${INK}"/>`
    + `<rect x="${f(cx-w/2)}" y="${f(cy-h/2)}" width="${f(w)}" height="${f(h)}" rx="${f(h/2)}" fill="${on ? 'var(--accent,#f4b829)' : '#fff4d6'}" stroke="${INK}" stroke-width="1.2"/>`
    + `<text x="${f(cx)}" y="${f(cy+fs*.36)}" font-size="${f(fs)}" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-weight="800" letter-spacing=".04em" fill="${INK}">${u ? n : text}</text></g>`;
}
const clipTo = (pts3, inner) => { const id = 'k' + (++_clipN); return `<clipPath id="${id}"><path d="${pd(pts3)}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };

/* ---------- constant on-screen line weight ---------- */
const INK_REF_VB = 585;
let INK_K = 1;
const inkScale = svg => INK_K === 1 ? svg : svg.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${(+w * INK_K).toFixed(2)}"`);

/* ---------- scoped page shell CSS ---------- */
const CORE_CSS = `
  :root{--paper:#f2efe7;--ink:#231e16;--muted:#857d6e;--rule:#ddd6c8}
  .cf-host{box-sizing:border-box;color:var(--ink);font:13px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;display:flex;flex-direction:column;align-items:center;width:100%;-webkit-user-select:none;user-select:none}
  .cf-host *{box-sizing:border-box}
  body.cf-dragging,body.cf-dragging *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}
  .cf-host.cf-standalone{min-height:100vh;padding:24px 16px 32px;background-color:var(--paper);
    background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='320' height='320'><filter id='p'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .42  0 0 0 0 .39  0 0 0 0 .33  .16 0 0 0 0'/></filter><rect width='100%' height='100%' filter='url(%23p)'/></svg>")}
  .cf-host header{width:100%;max-width:960px;display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:12px}
  .cf-host header h1{font-size:13px;font-weight:700;margin:0;letter-spacing:.02em}
  .cf-host header span{color:var(--muted);font-size:11.5px}
  .cf-host .zwrap{position:relative;width:100%;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
  .cf-host .zwrap.on{overflow:hidden;border-radius:6px}
  .cf-host .zwrap #fig{transform-origin:0 0}
  .cf-host #fig{width:100%;max-width:960px;height:auto;display:block;margin:2px 0 6px;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overflow:visible;cursor:grab;touch-action:pan-y}
  .cf-host #fig *{-webkit-user-select:none;user-select:none}
  .cf-host #fig.drag{cursor:grabbing}
  .cf-host #fig [data-act]{cursor:pointer}
  .cf-host #readout, .cf-host .idea{display:none}
  .cf-host .stage{position:relative;width:100%;max-width:960px;-webkit-user-select:none;user-select:none}
  .cf-host .actions{position:absolute;top:4px;left:0;display:flex;flex-direction:column;align-items:flex-start;gap:5px;z-index:3;max-width:230px}
  .cf-host .actions .cap{color:var(--muted);font-size:11px;letter-spacing:.08em;text-transform:uppercase;margin:0 0 2px}
  html.nolabels #fig .tag{display:none}
  .cf-host .ctl[hidden]{display:none}
  .cf-host .toast{position:absolute;left:0;z-index:5;font-size:11.5px;letter-spacing:.03em;background:var(--ink);color:var(--paper);
    border:1px solid var(--ink);border-radius:5px;padding:5px 10px;box-shadow:0 6px 18px rgba(35,30,22,.14);opacity:0;transition:opacity .2s;pointer-events:none;max-width:270px}
  .cf-host .toast.show{opacity:1}
  .cf-host .made-with{width:100%;max-width:960px;margin-top:8px;text-align:right;font-size:10px;letter-spacing:.09em;text-transform:uppercase}
  .cf-host .made-with a{color:var(--muted);text-decoration:none}
  .cf-host .made-with a:hover{color:var(--ink)}
  .cf-host .stats{position:absolute;top:4px;right:0;display:flex;flex-direction:column;align-items:flex-end;gap:8px;z-index:3;text-align:right;pointer-events:none}
  .cf-host .stat .k{font-size:10px;font-weight:700;letter-spacing:.11em;text-transform:uppercase;color:var(--muted)}
  .cf-host .stat .v{font-size:30px;font-weight:800;line-height:1.05;letter-spacing:-.01em;font-variant-numeric:tabular-nums;color:var(--ink)}
  .cf-host .stat.small .v{font-size:18px}
  .cf-host .stat .v.bump{animation:bump .35s ease-out}
  @keyframes bump{0%{transform:scale(1.18)}100%{transform:none}}
  .cf-host .stepwrap{position:relative;display:flex;align-items:center;gap:8px}
  .cf-host .act{font:inherit;font-size:11.5px;font-weight:600;color:var(--ink);background:rgba(242,239,231,.9);border:1px solid rgba(35,30,22,.45);border-radius:5px;padding:5px 11px;cursor:pointer;white-space:nowrap;transition:background .12s,color .12s,border-color .12s}
  .cf-host .act:hover{border-color:var(--ink);background:var(--ink);color:var(--paper)}
  .cf-host .act .car{margin-left:6px;font-size:10px}
  .cf-host .act:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
  .cf-host .chips{display:none;flex-wrap:wrap;gap:6px;background:var(--paper);border:1px solid var(--ink);border-radius:6px;box-shadow:0 8px 20px rgba(35,30,22,.12);
    padding:8px;width:max-content;max-width:min(300px,62vw);position:absolute;left:calc(100% + 10px);top:-4px;z-index:5}
  .cf-host .stepwrap.open .chips{display:flex}
  .cf-host .chip{white-space:nowrap;font:inherit;font-size:11.5px;font-weight:600;color:var(--ink);background:var(--paper);border:1px solid rgba(35,30,22,.45);border-radius:4px;padding:4px 8px;cursor:pointer}
  .cf-host .chip:hover{background:var(--ink);color:var(--paper);border-color:var(--ink)}
  .cf-host .chip.current{background:var(--ink);color:var(--paper);border-color:var(--ink)}
  .cf-host .chip.current:hover{background:var(--ink)}
  .cf-host .chip.off{opacity:.42}
  .cf-host .chip.off:hover{background:var(--paper);color:var(--ink)}
  .cf-host .controls{width:100%;max-width:960px;display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px 22px;border-top:1px solid var(--rule);padding-top:12px}
  .cf-host .ctl{display:flex;flex-direction:column;gap:6px}
  .cf-host .ctl label{color:var(--muted);font-size:10.5px;letter-spacing:.08em;text-transform:uppercase}
  .cf-host input[type=range]{width:100%;accent-color:var(--ink)}
  .cf-host .row{display:flex;gap:8px;flex-wrap:wrap}
  .cf-host button{font:inherit;color:var(--ink);background:transparent;border:1px solid rgba(35,30,22,.45);border-radius:5px;padding:4px 11px;cursor:pointer;transition:background .12s,color .12s,border-color .12s}
  .cf-host button:hover{border-color:var(--ink);background:rgba(35,30,22,.06)}
  .cf-host button[aria-pressed=true]:not(.sw){background:var(--ink);color:var(--paper);border-color:var(--ink)}
  .cf-host .sw{width:22px;height:22px;padding:0;border-radius:50%;border:1px solid rgba(35,30,22,.5)}
  .cf-host .sw[aria-pressed=true]{outline:2px solid var(--ink);outline-offset:2px}
  .cf-host .vset{position:absolute;top:4px;right:0;z-index:4}
  .cf-host .vrow{display:flex;gap:6px}
  .cf-host .vset .act[aria-pressed=true]{background:var(--ink);color:var(--paper);border-color:var(--ink)}
  .cf-host .mcap{width:100%;max-width:960px;min-height:2.2em;margin:0 0 8px;font-size:12px;line-height:1.45;text-align:center;color:var(--ink);transition:opacity .3s}
  .cf-host .zchip{position:absolute;right:4px;bottom:8px;display:flex;align-items:center;gap:2px;font:600 11px ui-monospace,Menlo,monospace;
    background:rgba(242,239,231,.9);border:1px solid rgba(35,30,22,.28);border-radius:6px;padding:2px;z-index:4;-webkit-user-select:none;user-select:none}
  .cf-host .zchip button{all:unset;box-sizing:border-box;cursor:pointer;min-width:24px;height:22px;line-height:22px;text-align:center;border-radius:4px;color:var(--ink);padding:0 4px}
  .cf-host .zchip button:hover{background:rgba(35,30,22,.08)}
  .cf-host .zchip .zp{min-width:44px}
  @media (max-width:600px){
    .cf-host{min-width:0;max-width:100%}
    .cf-host .stage,.cf-host header,.cf-host .controls,.cf-host .mcap,.cf-host .zwrap{min-width:0;max-width:100%}
    .cf-host header span,.cf-host .actions .cap{display:none}
    .cf-host .actions{position:static;max-width:100%;flex-direction:row;flex-wrap:wrap;gap:6px;margin:6px 0 4px}
    .cf-host .act{font-size:11.5px;padding:4px 10px;white-space:normal;text-align:left}
    .cf-host .stats{position:static;flex-direction:row;flex-wrap:wrap;justify-content:flex-start;gap:10px 16px;margin-bottom:4px;text-align:left}
    .cf-host .controls{grid-template-columns:minmax(0,1fr)}
    .cf-host .chips{left:0;top:calc(100% + 8px)}
    .cf-host .vset{position:static;margin:4px 0}
  }`;

/* Filtro ligero de una sola capa (warp) horneado en PNG estático para 60 FPS en Safari/WebKit */
const filterFor = k => `<filter id="hand" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="${(0.045/k).toFixed(4)}" numOctaves="2" seed="4" result="warp"/>
  <feDisplacementMap id="wob" in="SourceGraphic" in2="warp" scale="${(1.4*k).toFixed(2)}" xChannelSelector="R" yChannelSelector="G"/></filter>`;

addEventListener('error', e => {
  document.documentElement.dataset.errors = (document.documentElement.dataset.errors || '') + ' ' + e.message + ';';
});

function bakeNoise(svg){
  const fl = document.getElementById('hand'); if (!fl || typeof Image === 'undefined') return;
  const NS = 'http://www.w3.org/2000/svg', vb = svg.viewBox.baseVal;
  const x0 = vb.x - vb.width*.35, y0 = vb.y - vb.height*.35, w0 = vb.width*1.7, h0 = vb.height*1.7;
  for (const t of [...fl.querySelectorAll('feTurbulence')]){
    const fq = parseFloat(t.getAttribute('baseFrequency')), oct = +(t.getAttribute('numOctaves') || 1);
    if (!(fq > 0)) continue;
    const fine = fq * Math.max(w0, h0) > 80;
    if (fine) continue;
    const rx = x0, ry = y0, rw = w0, rh = h0;
    const ppu = fq * 5 * Math.pow(2, Math.max(0, oct - 1) * .5), PW = Math.ceil(rw * ppu), PH = Math.ceil(rh * ppu);
    if (PW * PH > 1200 * 1200) continue;
    const tb = t.cloneNode(); tb.removeAttribute('result');
    const src = `<svg xmlns="${NS}" width="${PW}" height="${PH}" viewBox="${rx} ${ry} ${rw} ${rh}"><filter id="n" filterUnits="userSpaceOnUse" x="${rx}" y="${ry}" width="${rw}" height="${rh}" color-interpolation-filters="sRGB">${tb.outerHTML}</filter><rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" filter="url(#n)"/></svg>`;
    const img = new Image();
    img.onload = () => { try {
      const c = document.createElement('canvas'); c.width = PW; c.height = PH; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const px = g.getImageData(0, 0, PW, PH); for (let i = 3; i < px.data.length; i += 4) px.data[i] = 255; g.putImageData(px, 0, 0);
      const url = c.toDataURL('image/png'), res = t.getAttribute('result');
      const im = document.createElementNS(NS, 'feImage');
      for (const [k, v] of [['x', rx], ['y', ry], ['width', rw], ['height', rh], ['preserveAspectRatio', 'none']]) im.setAttribute(k, v);
      im.setAttribute('href', url); im.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', url);
      if (!t.isConnected) return;
      im.setAttribute('result', res); t.replaceWith(im);
    } catch (e) {} };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
  }
}

function mountFigure(cfg){
  const host = cfg.mountEl
    ? (typeof cfg.mountEl === 'string' ? document.querySelector(cfg.mountEl) : cfg.mountEl)
    : document.body;
  if (!host) throw new Error('mountFigure: mountEl not found');
  if (!cfg.mountEl) document.title = cfg.title;

  if (!document.getElementById('iso-core-css')){
    const style = document.createElement('style');
    style.id = 'iso-core-css';
    style.textContent = CORE_CSS;
    document.head.appendChild(style);
  }
  host.classList.add('cf-host');
  if (!cfg.mountEl) host.classList.add('cf-standalone');

  host.innerHTML = `
    <header><h1>Fig. ${cfg.fig} — ${cfg.title}</h1><span>Arrastra para rotar 360° · Pinch/Ctrl+rueda zoom · Doble clic reinicia</span></header>
    <div class="stage">
      ${cfg.buttons && cfg.buttons.length ? `<div class="actions" id="btns"></div>` : ''}
      ${cfg.stats ? '<div class="stats" id="stats"></div>' : ''}
      <div class="toast" id="toast" role="status"></div>
      <div class="zwrap" id="zwrap">
        <svg id="fig" role="img" aria-label="${cfg.title}"><defs id="fdefs"></defs><g id="art" filter="url(#hand)"></g></svg>
        <div class="zchip" id="zchip">
          <button type="button" class="zm" aria-label="Alejar">−</button>
          <button type="button" class="zp" aria-label="Restablecer zoom">100%</button>
          <button type="button" class="zi" aria-label="Acercar">+</button>
        </div>
      </div>
    </div>
    <div id="readout"></div>
    ${cfg.idea ? `<p class="idea"><strong>Idea clave</strong>${cfg.idea}</p>` : ''}
    <div class="controls">
      <div class="ctl"><label for="wb">Trazo a mano</label><input id="wb" type="range" min="0" max="5" step="0.1" value="1.4"></div>
      <div class="ctl"><label>Color</label><div class="row" id="pals"></div></div>
      <div class="ctl"><label>Vista</label><div class="row"><button id="vreset" type="button">Frente</button><button id="vspin" type="button" aria-pressed="false">Girar 360°</button></div></div>
      <div class="ctl" id="lblctl" hidden><label>Etiquetas</label><div class="row"><button id="lbl" type="button" aria-pressed="true">Sí</button></div></div>
    </div>
    ${cfg.credit === false ? '' : '<footer class="made-with"><a href="https://april-zhu.com/colorfigures" target="_blank" rel="noopener">Motor Colorfigures (MIT) ↗</a></footer>'}`;

  const st = cfg.state || {};
  if (!st.pal) st.pal = cfg.palette || 'mustard';
  if (st.az == null) st.az = 105;
  const q = new URLSearchParams(location.search);
  CAM_LIM = cfg.turn === 'full' || q.get('free') === '1' ? null : 60;
  if (PALS[q.get('pal')]) st.pal = q.get('pal');
  if (cfg.params) cfg.params(st, q);

  const [W,D,H] = cfg.size, pts = [];
  OX = OY = 0; RC = cfg.center || [W/2, D/2]; RCZ = H/2;
  VIEW = 0; setCam(YAW0, PITCH0);
  for (const x of [0,W]) for (const y of [0,D]) for (const z of [0,H]) pts.push(P(x,y,z));
  const xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]);
  const bw = Math.max(...xs)-Math.min(...xs), bh = Math.max(...ys)-Math.min(...ys);
  const PA = window.FIG_A ? FIG_A() : .68,
        A = PA === .68 ? .68 : Math.min(PA, Math.max(.68, bh/.88/(bw/.79)*1.06)),
        vbW = Math.max(bw/.79, bh/.88/A),
        vbH = vbW*A;
  OX = (vbW-bw)/2 + (PA === .68 ? vbW*.035 : 0) - Math.min(...xs);
  OY = (PA === .68 ? vbH*.03 : (vbH - bh)*.26) - Math.min(...ys);
  const svg = document.getElementById('fig');
  svg.setAttribute('viewBox', `0 0 ${f(vbW)} ${f(vbH)}`);
  INK_K = vbW / INK_REF_VB;
  document.getElementById('fdefs').innerHTML = filterFor(INK_K);
  bakeNoise(svg);

  const art = document.getElementById('art'), readout = document.getElementById('readout');
  const wbEl = document.getElementById('wb');
  let idleFilterT = 0;
  const applyFilter = (moving) => {
    clearTimeout(idleFilterT);
    const wbVal = wbEl ? parseFloat(wbEl.value) : 1.4;
    if (moving || wbVal <= 0.05) {
      if (art.hasAttribute('filter')) art.removeAttribute('filter');
      return;
    }
    idleFilterT = setTimeout(() => {
      const curWb = wbEl ? parseFloat(wbEl.value) : 1.4;
      if (!drag && !spin && !steps.size && curWb > 0.05) {
        art.setAttribute('filter', 'url(#hand)');
      }
    }, 110);
  };

  const ui = { st, host };
  ui.render = (opts = {}) => {
    _clipN = 0;
    document.documentElement.style.setProperty('--accent', PALS[st.pal].l);
    art.innerHTML = inkScale(cfg.scene(st, PALS[st.pal]));
    if (!opts.camOnly) {
      if (!ui._flash) readout.textContent = cfg.readout ? cfg.readout(st) : '';
      if (ui.drawStats) ui.drawStats();
      if (cfg.onRender) cfg.onRender(st, ui);
    }
  };

  const statsEl = document.getElementById('stats'), prevStats = {};
  ui.drawStats = () => {
    if (!statsEl) return;
    const list = cfg.stats(st).filter(Boolean);
    const html = list.map(x => `<div class="stat${x.small ? ' small' : ''}"><div class="k">${x.label}</div><div class="v" data-k="${x.label}">${x.value}</div></div>`).join('');
    if (statsEl._html !== html){
      statsEl._html = html; statsEl.innerHTML = html;
      statsEl.querySelectorAll('.v').forEach(v => {
        if (prevStats[v.dataset.k] != null && prevStats[v.dataset.k] !== v.textContent) v.classList.add('bump');
        prevStats[v.dataset.k] = v.textContent;
      });
    }
  };

  let flashT = 0;
  const toast = document.getElementById('toast');
  ui.flash = (text, ms=1800) => {
    ui._flash = true; readout.textContent = text; toast.textContent = text;
    toast.style.top = ((document.getElementById('btns') ? document.getElementById('btns').offsetTop + document.getElementById('btns').offsetHeight : 0) + 8) + 'px';
    toast.classList.add('show');
    clearTimeout(flashT);
    flashT = setTimeout(() => { ui._flash = false; toast.classList.remove('show'); ui.render(); }, ms);
  };

  /* ---------- Frame driver a 60 FPS (camOnly evita recalcular paneles durante rotación) ---------- */
  const steps = new Set();
  let driving = false, lastT = 0, fbT = 0, pendingCamOnly = true;
  let drag = null, spin = false, camAnim = 0;

  const frame = () => {
    if (!driving) return;
    driving = false; clearTimeout(fbT);
    const now = performance.now(), dt = Math.max(0, Math.min(.05, (now - lastT) / 1000)); lastT = now;
    let camOnly = pendingCamOnly;
    for (const entry of [...steps]) {
      if (!entry.camOnly) camOnly = false;
      if (entry.fn(dt) === false) steps.delete(entry);
    }
    pendingCamOnly = true;
    const isMoving = !!drag || spin || steps.size > 0;
    applyFilter(isMoving);
    ui.render({ camOnly });
    if (steps.size) drive();
  };
  const drive = () => {
    if (driving) return;
    driving = true;
    requestAnimationFrame(frame);
    fbT = setTimeout(frame, 180);
  };
  ui.animate = (step, opts = {}) => {
    if (!opts.camOnly) pendingCamOnly = false;
    if (!steps.size && !driving) lastT = performance.now();
    steps.add({ fn: step, camOnly: !!opts.camOnly });
    applyFilter(true);
    drive();
  };
  ui.invalidate = (camOnly = false) => {
    if (!camOnly) pendingCamOnly = false;
    drive();
  };

  svg.addEventListener('pointerdown', e => {
    if (e.button) return;
    const a = e.target.closest('[data-act]');
    if (!a || !cfg.acts || !cfg.acts[a.dataset.act]) return;
    e.preventDefault(); cfg.acts[a.dataset.act](st, a, ui); ui.render();
  });

  const camTo = (y, p, ms=650) => {
    const y0 = YAW, p0 = PITCH, dy = ((y - y0 + 540) % 360) - 180, id = ++camAnim; let t = 0;
    ui.animate(dt => {
      if (id !== camAnim) return false;
      t += dt*1000; const k = Math.min(1, t / ms), e = ease(k);
      setCam(y0 + dy*e, p0 + (p - p0)*e);
      return k < 1;
    }, { camOnly: true });
  };
  ui.camTo = camTo;

  svg.addEventListener('selectstart', e => e.preventDefault());
  svg.addEventListener('dragstart', e => e.preventDefault());
  svg.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('[data-act]')) return;
    e.preventDefault();
    if (window.getSelection) try { window.getSelection().removeAllRanges(); } catch (_) {}
    document.body.classList.add('cf-dragging');
    camAnim++; drag = { x:e.clientX, y:e.clientY, yaw:YAW, pitch:PITCH };
    svg.classList.add('drag'); applyFilter(true);
    try { svg.setPointerCapture(e.pointerId); } catch {}
  });
  svg.addEventListener('pointermove', e => {
    if (!drag) return;
    const k = 300 / Math.max(200, svg.getBoundingClientRect().width);
    setCam(drag.yaw + (e.clientX - drag.x)*.55*k, drag.pitch + (e.clientY - drag.y)*.35*k);
    ui.invalidate(true);
  });
  const endDrag = () => {
    document.body.classList.remove('cf-dragging');
    if (!drag) return;
    drag = null; svg.classList.remove('drag');
    applyFilter(spin || steps.size > 0);
  };
  svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', endDrag);
  window.addEventListener('pointerup', endDrag);
  svg.addEventListener('dblclick', e => { if (!e.target.closest('[data-act]')) camTo(YAW0, PITCH0); });

  addEventListener('keydown', e => {
    const k = { ArrowLeft:[-15,0], ArrowRight:[15,0], ArrowUp:[0,8], ArrowDown:[0,-8] }[e.key];
    if (!k || window.GAME_KEYS || /input|textarea|select/i.test(e.target.tagName)) return;
    e.preventDefault(); camTo(YAW + k[0], PITCH + k[1], 260);
  });

  const vsp = document.getElementById('vspin');
  document.getElementById('vreset').onclick = () => {
    spin = false; vsp.setAttribute('aria-pressed', false);
    applyFilter(!!drag || steps.size > 0);
    camTo(YAW0, PITCH0);
  };
  vsp.onclick = () => {
    spin = !spin; vsp.setAttribute('aria-pressed', spin); camAnim++;
    let dir = 1;
    if (spin) ui.animate(dt => {
      if (!spin) return false;
      if (!drag){
        let y = YAW + dir*dt*18;
        if (CAM_LIM != null && Math.abs(y - YAW0) >= CAM_LIM - .5){ dir = -dir; y = YAW + dir*dt*18; }
        setCam(y, PITCH);
      }
      return true;
    }, { camOnly: true });
    else applyFilter(!!drag || steps.size > 0);
  };
  if (q.has('yaw') || q.has('pitch')) setCam(+(q.get('yaw') ?? YAW0), +(q.get('pitch') ?? PITCH0));

  /* ---------- Zoom & Pan (.zwrap + .zchip) ---------- */
  const zwrap = document.getElementById('zwrap');
  const zchip = document.getElementById('zchip');
  let zScale = 1, zTx = 0, zTy = 0;
  const Z_MIN = 0.85, Z_MAX = 3.5;
  const zBox = () => ({ w: svg.clientWidth || 1, h: svg.clientHeight || 1 });
  const applyZoom = () => {
    const { w, h } = zBox();
    zScale = Math.min(Z_MAX, Math.max(Z_MIN, zScale));
    if (Math.abs(zScale - 1) <= 0.015) {
      zScale = 1; zTx = 0; zTy = 0;
    } else if (zScale < 1) {
      zTx = (w - w * zScale) / 2;
      zTy = (h - h * zScale) / 2;
    } else {
      zTx = Math.min(0, Math.max(w - w * zScale, zTx));
      zTy = Math.min(0, Math.max(h - h * zScale, zTy));
    }
    svg.style.transform = zScale === 1 ? '' : `translate(${zTx.toFixed(1)}px,${zTy.toFixed(1)}px) scale(${zScale.toFixed(4)})`;
    zwrap.classList.toggle('on', zScale > 1.001);
    const zp = zchip.querySelector('.zp');
    if (zp) zp.textContent = Math.round(zScale * 100) + '%';
  };
  const zoomAt = (factor, px, py) => {
    const s2 = Math.min(Z_MAX, Math.max(Z_MIN, zScale * factor));
    zTx = px - (px - zTx) * s2 / zScale;
    zTy = py - (py - zTy) * s2 / zScale;
    zScale = s2;
    applyZoom();
  };
  const zLocal = e => { const r = zwrap.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  zwrap.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const [x, y] = zLocal(e);
      zoomAt(Math.exp(-Math.max(-50, Math.min(50, e.deltaY)) * .006), x, y);
    } else if (zScale > 1.001) {
      e.preventDefault();
      zTx -= e.deltaX; zTy -= e.deltaY;
      applyZoom();
    }
  }, { passive: false });

  const zCenter = () => { const { w, h } = zBox(); return [w / 2, h / 2]; };
  zchip.querySelector('.zi').onclick = () => zoomAt(1.25, ...zCenter());
  zchip.querySelector('.zm').onclick = () => zoomAt(1 / 1.25, ...zCenter());
  zchip.querySelector('.zp').onclick = () => { zScale = 1; zTx = 0; zTy = 0; applyZoom(); };
  zchip.addEventListener('pointerdown', e => e.stopPropagation());

  const tPts = new Map(); let tPinch = null;
  const twoPts = () => {
    const [a, b] = [...tPts.values()];
    return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  };
  zwrap.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch') return;
    tPts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (tPts.size === 2) { tPinch = twoPts(); e.stopPropagation(); }
  }, true);
  zwrap.addEventListener('pointermove', e => {
    if (!tPts.has(e.pointerId)) return;
    tPts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (tPinch && tPts.size === 2) {
      e.stopPropagation(); e.preventDefault();
      const n = twoPts(), r = zwrap.getBoundingClientRect();
      if (tPinch.d > 0) {
        zTx += n.x - tPinch.x; zTy += n.y - tPinch.y;
        zoomAt(n.d / tPinch.d, n.x - r.left, n.y - r.top);
      }
      tPinch = n;
    }
  }, true);
  const tUp = e => { tPts.delete(e.pointerId); if (tPts.size < 2) tPinch = null; };
  zwrap.addEventListener('pointerup', tUp, true);
  zwrap.addEventListener('pointercancel', tUp, true);
  addEventListener('resize', applyZoom);

  ui.setZoom = s => {
    zScale = Math.min(Z_MAX, Math.max(Z_MIN, s));
    const { w, h } = zBox();
    zTx = (w - w * zScale) / 2; zTy = (h - h * zScale) / 2;
    applyZoom();
  };
  ui.resetZoom = () => { zScale = 1; zTx = 0; zTy = 0; applyZoom(); };

  const btns = document.getElementById('btns');
  if (btns) cfg.buttons.forEach(b => {
    const wrap = document.createElement('div'); wrap.className = 'stepwrap';
    const el = document.createElement('button'); el.className = 'act'; el.type = 'button';
    el.innerHTML = `${b.label}${b.choices ? '<span class="car">▾</span>' : ''}`;
    wrap.appendChild(el); btns.appendChild(wrap);
    if (!b.choices){ el.onclick = () => { closeChips(); b.onClick(st, ui); ui.render(); }; return; }
    const chips = document.createElement('div'); chips.className = 'chips'; wrap.appendChild(chips);
    el.onclick = e => {
      e.stopPropagation(); const open = !wrap.classList.contains('open'); closeChips();
      if (!open) return;
      chips.innerHTML = '';
      for (const c of b.choices(st)){
        const ch = document.createElement('button'); ch.type = 'button';
        ch.className = 'chip' + (c.current ? ' current' : c.disabled ? ' off' : '');
        ch.textContent = c.label;
        if (c.current) ch.setAttribute('aria-pressed', 'true');
        ch.onclick = ev => {
          ev.stopPropagation(); closeChips();
          if (c.current) return ui.flash(`${c.label} — ya activo`);
          if (c.disabled) return ui.flash(c.why || `${c.label} no disponible ahora`);
          c.onClick(st, ui); ui.render();
        };
        chips.appendChild(ch);
      }
      wrap.classList.add('open');
    };
  });
  function closeChips(){ host.querySelectorAll('.stepwrap.open').forEach(w => w.classList.remove('open')); }
  document.addEventListener('click', closeChips);

  wbEl.oninput = e => {
    const v = parseFloat(e.target.value);
    const wob = document.getElementById('wob');
    if (wob) wob.setAttribute('scale', (v * INK_K).toFixed(2));
    if (v <= 0.05) art.removeAttribute('filter');
    else if (!drag && !spin && !steps.size) art.setAttribute('filter', 'url(#hand)');
  };
  const pals = document.getElementById('pals');
  for (const [k,p] of Object.entries(PALS)){
    const b = document.createElement('button'); b.type = 'button'; b.className='sw'; b.title=p.es || k; b.style.background=p.l; b.setAttribute('aria-pressed', k===st.pal);
    b.onclick = () => { st.pal=k; [...pals.children].forEach(c=>c.setAttribute('aria-pressed', c===b)); ui.render(); };
    pals.appendChild(b);
  }

  const lblctl = document.getElementById('lblctl'), lbl = document.getElementById('lbl');
  ui.setLabels = on => {
    document.documentElement.classList.toggle('nolabels', !on);
    if (lbl){ lbl.textContent = on ? 'Sí' : 'No'; lbl.setAttribute('aria-pressed', !!on); }
    const lblb = document.getElementById('lblb');
    if (lblb) lblb.setAttribute('aria-pressed', !!on);
  };
  ui.setXR = (on) => { st.xr = st.xrT = on ? 1 : 0; ui.render(); };
  lbl.onclick = () => ui.setLabels(document.documentElement.classList.contains('nolabels'));
  if (q.get('labels') === '0') ui.setLabels(false);

  window.__st = st;
  const noteErr = m => { document.documentElement.dataset.errors = (document.documentElement.dataset.errors || '') + ' ' + m + ';'; };
  const starts = (el, t) => el.textContent.trim().toLowerCase().startsWith(t.trim().toLowerCase());
  if (q.has('press')) q.get('press').split(',').forEach(item => {
    const [what, ms] = item.split('@'), [label, choice] = what.split('>');
    setTimeout(() => {
      const b = [...host.querySelectorAll('.act')].find(b => starts(b, label));
      if (!b) return noteErr(`no button "${label}"`);
      b.click();
      if (choice == null) return;
      const c = [...b.parentElement.querySelectorAll('.chip')].find(c => starts(c, choice));
      if (c && !c.disabled) c.click(); else noteErr(`no choice "${choice}" in "${label}"`);
    }, +ms || 0);
  });

  setLight(st.az); ui.render();
  if (art.querySelector('.tag')) lblctl.hidden = false;
  return ui;
}

/* ---------- see-through + labels kit ---------- */
function xrCallouts(items, B){
  const pts = []; for (const x of [B[0], B[1]]) for (const y of [B[2], B[3]]) for (const z of [B[4], B[5]]) pts.push(P(x, y, z));
  const xmin = Math.min(...pts.map(p => p[0])), xmax = Math.max(...pts.map(p => p[0])), cx = (xmin + xmax)/2;
  const k = INK_K, u = window.LBL_U ? LBL_U() : 0, fs = u ? 10*u : 8.2*k, hgt = u ? 17*u : fs*1.8, gap = hgt + (u ? 3*u : 3*k);
  const L = [], R = [];
  const svgEl = document.getElementById('fig'), vb = svgEl.viewBox.baseVal, btn = document.getElementById('btns');
  const wMax = u ? hgt*1.3 + 12*k : Math.max(...items.map(it => it.text.length))*fs*.60 + fs*1.4 + 8*k;
  const roomL = xmin - vb.x >= wMax * 0.72, roomR = vb.x + vb.width - xmax >= wMax * 0.72;
  for (const it of items){ const [X, Y] = P(...it.at); ((X < cx && roomL) || !roomR ? L : R).push({ ...it, X, Y }); }
  let s = '';
  let top = { [-1]: fs, [1]: fs + 30*k };
  if (btn && svgEl.getScreenCTM()){
    const r = btn.getBoundingClientRect();
    if (r.width > 0 && r.height > 0){
      const q = new DOMPoint(r.right, r.bottom + 44).matrixTransform(svgEl.getScreenCTM().inverse());
      if (q.y > 0 && isFinite(q.y)) top[-1] = q.y + hgt;
    }
  }
  for (const [col, side] of [[L, -1], [R, 1]]){
    col.sort((a, b) => a.Y - b.Y);
    let y = -1e9; for (const c of col){ c.py = Math.max(c.Y, y + gap, top[side]); y = c.py; }
    const shift = col.length ? Math.max(0, col.reduce((a, c) => a + c.py - c.Y, 0) / col.length) : 0;
    const room = col.length ? col[0].py - top[side] : 0; for (const c of col) c.py -= Math.min(shift, room);
    for (const c of col){
      c.n = ((window.__ln || (window.__ln = {}))[c.text] || (__ln[c.text] = Object.keys(__ln).length + 1));
      const w = u ? hgt*(c.n > 9 ? 1.3 : 1) : c.text.length*fs*.60 + fs*1.4;
      let px = side < 0 ? xmin - 10*k - w/2 : xmax + 10*k + w/2;
      px = Math.max(vb.x + w/2 + 2*k, Math.min(vb.x + vb.width - w/2 - 2*k, px));
      const ex = px - side*w/2;
      s += `<g class="tag${c.on ? ' on' : ''}" data-n="${c.n}" data-t="${c.text}"><path d="M${f(c.X)} ${f(c.Y)}L${f(ex + side*-4*k)} ${f(c.py)}L${f(ex)} ${f(c.py)}" fill="none" stroke="${INK}" stroke-width="1"/>`
        + `<circle cx="${f(c.X)}" cy="${f(c.Y)}" r="${f(1.4*k)}" fill="${INK}"/>`
        + `<rect x="${f(px - w/2)}" y="${f(c.py - hgt/2)}" width="${f(w)}" height="${f(hgt)}" rx="${f(hgt/2)}" fill="${c.on ? 'var(--accent,#f4b829)' : '#fff4d6'}" stroke="${INK}" stroke-width="1.2"/>`
        + `<text x="${f(px)}" y="${f(c.py + fs*.36)}" font-size="${f(fs)}" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-weight="800" letter-spacing=".04em" fill="${INK}">${u ? c.n : c.text}</text></g>`;
    }
  }
  return s;
}

function xrGhost(body, mech, k, OUTp, x0, x1, m){
  const fF = facing([1,0,0]), fB = facing([-1,0,0]);
  const far = `<g opacity="${f(.5*k)}">` + loft(on(PX(x0), OUTp), on(PX(x1), OUTp), n => mix(toneI(n.map(v => -v), m), '#f2efe7', .55), true)
    + (fF ? fill(pd(on(PX(x0), OUTp)), mix(m.d, '#f2efe7', .5)) : '') + (fB ? fill(pd(on(PX(x1), OUTp)), mix(m.d, '#f2efe7', .5)) : '') + `</g>`;
  return far + mech + `<g opacity="${f(1 - .8*k)}">${body}</g>` + `<g opacity="${f(.6*k)}">` + hullInk([...on(PX(x0), OUTp), ...on(PX(x1), OUTp)], 2.8) + `</g>`;
}

function xrMount(getUI, caption, opt = {}){
  const ui = getUI(), q = new URLSearchParams(location.search), html = document.documentElement;
  const host = ui.host || document;
  if (q.get('labels') !== '1') html.classList.add('nolabels');
  if (ui.st.xr == null){ ui.st.xr = 0; ui.st.xrT = 0; }
  if (q.get('xr') === '1') ui.st.xr = ui.st.xrT = 1;
  const old = document.getElementById('lblctl'); if (old) old.style.display = 'none';
  const stage = host.querySelector('.stage');
  const vset = document.createElement('div'); vset.className = 'vset';
  const xrText = opt.xrLabel || 'Rayos X';
  const lblText = opt.labelsLabel || 'Etiquetas';
  vset.innerHTML = '<div class="vrow">' + (opt.labelsOnly ? '' : `<button class="act" type="button" id="xrb" aria-pressed="false">${xrText}</button>`) + `<button class="act" type="button" id="lblb" aria-pressed="false">${lblText}</button></div>`;
  stage.appendChild(vset);
  const place = () => { const spEl = document.getElementById('stats'); vset.style.top = spEl ? (spEl.offsetTop + spEl.offsetHeight + 10) + 'px' : ''; };
  place();
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(place).observe(document.getElementById('stats') || vset);
  const xrb = document.getElementById('xrb'), lblb = document.getElementById('lblb');
  const sync = () => {
    if (xrb) xrb.setAttribute('aria-pressed', !!getUI().st.xrT);
    lblb.setAttribute('aria-pressed', !html.classList.contains('nolabels'));
  };
  ui.setXR = (on, instant = false) => {
    const u = getUI(), st = u.st;
    st.xr = st.xr || 0; st.xrT = on ? 1 : 0;
    if (instant){ st.xr = st.xrT; sync(); u.render(); return; }
    sync();
    u.animate(dt => {
      const g = Math.sign(st.xrT - st.xr);
      if (!g) return false;
      st.xr = Math.min(1, Math.max(0, st.xr + g*dt/.65));
      return st.xr !== st.xrT;
    });
  };
  ui.setLabels = on => { html.classList.toggle('nolabels', !on); sync(); };
  if (xrb) xrb.onclick = () => { ui.setXR(!getUI().st.xrT); };
  lblb.onclick = () => { ui.setLabels(html.classList.contains('nolabels')); };
  sync();
  const cap = document.createElement('p'); cap.className = 'mcap'; stage.after(cap);
  const r0 = ui.render;
  ui.render = (opts = {}) => {
    r0(opts);
    if (!opts.camOnly) {
      const st = getUI().st;
      cap.style.opacity = st.xr > .5 ? 1 : 0;
      cap.textContent = caption(st);
    }
  };
  ui.render();
}

function xrGhostRings(body, mech, k, A, B, m){
  const far = `<g opacity="${f(.5*k)}">` + loft(A, B, n => mix(toneI(n.map(v => -v), m), '#f2efe7', .55), true) + fill(pd(A), mix(m.d, '#f2efe7', .5)) + `</g>`;
  return far + mech + `<g opacity="${f(1 - .8*k)}">${body}</g>` + `<g opacity="${f(.6*k)}">` + hullInk([...A, ...B], 2.8) + `</g>`;
}

const xrUnder = (svg, mech, k) => `<g opacity="${f(k)}">${mech}</g><g opacity="${f(1 - .62*k)}">${svg}</g>`;
function xrWrap(sceneFn, opts){
  return function(){
    let s = sceneFn.apply(this, arguments);
    const st = opts.getSt(), k = ease(st.xr || 0);
    if (k > 0 && opts.under) s = xrUnder(s, opts.mech(st, k), k);
    else if (k > 0 && !opts.inline) s = `<g opacity="${f(1 - .5*k)}">${s}</g><g opacity="${f(k)}">${opts.mech(st, k)}</g>`;
    const items = k > .6 ? opts.inside(st) : opts.surface ? opts.surface(st) : [];
    return s + (items.length ? xrCallouts(items, opts.B) : '');
  };
}

function mountKeypad(spec){
  const host = document.getElementById('btns'); if (!host) return;
  const css = document.createElement('style');
  css.textContent = `.kpad{display:flex;align-items:center;gap:16px;margin-top:6px;padding:10px 12px;border:1.5px solid var(--ink);border-radius:14px;
      background:var(--paper);box-shadow:0 3px 0 var(--ink);touch-action:none;user-select:none;-webkit-user-select:none}
    .kpad .dp{display:grid;grid-template-columns:repeat(3,34px);grid-template-rows:repeat(var(--rows),34px);gap:3px}
    .kpad .k{all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:center;width:34px;height:34px;cursor:pointer;
      background:#fbf7ea;border:1.5px solid var(--ink);border-radius:7px;box-shadow:0 3px 0 var(--ink);color:var(--ink);font:700 13px ui-monospace,Menlo,monospace;
      transition:transform .05s,box-shadow .05s,background .05s}
    .kpad .hub{width:34px;height:34px;display:flex;align-items:center;justify-content:center}
    .kpad .hub i{width:12px;height:12px;border-radius:50%;border:1.5px solid var(--ink);background:#e6e0d1}
    .kpad .go{all:unset;box-sizing:border-box;width:62px;height:62px;border-radius:50%;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;
      background:#e2483d;border:1.5px solid var(--ink);box-shadow:0 4px 0 var(--ink),inset 0 -5px 0 rgba(0,0,0,.18);color:#fff;font:800 12px ui-monospace,Menlo,monospace;letter-spacing:.06em;
      transition:transform .05s,box-shadow .05s}
    .kpad .go small{font:700 8px ui-monospace,Menlo,monospace;opacity:.85;letter-spacing:.08em;margin-top:2px}
    .kpad .down{transform:translateY(2px);box-shadow:0 1px 0 var(--ink)}
    .kpad .k.down{background:var(--accent,#f4b829)}
    .kpad .go.down{transform:translateY(3px);box-shadow:0 1px 0 var(--ink),inset 0 -3px 0 rgba(0,0,0,.18)}
    @media (max-width:560px){.kpad{gap:22px;padding:10px 16px}.kpad .dp{grid-template-columns:repeat(3,44px);grid-template-rows:repeat(var(--rows),44px)}
      .kpad .k,.kpad .hub{width:44px;height:44px;font-size:15px}.kpad .go{width:74px;height:74px}}`;
  document.head.appendChild(css);
  const pad = document.createElement('div'); pad.className = 'kpad'; pad.setAttribute('role', 'group'); pad.setAttribute('aria-label', 'Keypad');
  const dp = document.createElement('div'); dp.className = 'dp'; dp.style.setProperty('--rows', spec.rows);
  const els = {};
  for (const k of spec.keys){
    const b = document.createElement('button'); b.className = 'k'; b.textContent = k.glyph; b.setAttribute('aria-label', k.name);
    b.style.gridColumn = k.at[0] + 1; b.style.gridRow = k.at[1] + 1; dp.appendChild(b); els[k.key] = b;
  }
  if (spec.hub){ const h = document.createElement('div'); h.className = 'hub'; h.innerHTML = '<i></i>'; h.style.gridColumn = spec.hub[0] + 1; h.style.gridRow = spec.hub[1] + 1; dp.appendChild(h); }
  const go = document.createElement('button'); go.className = 'go'; go.innerHTML = `${spec.action}<small>SPACE</small>`; go.setAttribute('aria-label', spec.action);
  els[' '] = go; pad.append(dp, go); host.appendChild(pad);
  const send = (type, key) => dispatchEvent(new KeyboardEvent(type, { key, bubbles: true }));
  for (const [key, el] of Object.entries(els)){
    let held = null;
    el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (held != null) return; held = e.pointerId;
      try { el.setPointerCapture(e.pointerId); } catch (_) {} send('keydown', key); });
    const release = e => { if (held == null || (e && e.pointerId !== held)) return; held = null; send('keyup', key); };
    el.addEventListener('pointerup', release); el.addEventListener('pointercancel', release); el.addEventListener('lostpointercapture', release);
    el.addEventListener('click', e => e.preventDefault());
    el.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); send('keydown', key); setTimeout(() => send('keyup', key), 120); } });
  }
  addEventListener('keydown', e => { if (e.key === ' ' && e.target && e.target.closest && e.target.closest('button')) e.preventDefault(); }, true);
  addEventListener('keyup', e => { if (e.key === ' ' && e.target && e.target.closest && e.target.closest('button')) e.preventDefault(); }, true);
  addEventListener('keydown', e => { const el = els[e.key]; if (el) el.classList.add('down'); });
  addEventListener('keyup', e => { const el = els[e.key]; if (el) el.classList.remove('down'); });
  addEventListener('blur', () => Object.values(els).forEach(el => el.classList.remove('down')));
}
