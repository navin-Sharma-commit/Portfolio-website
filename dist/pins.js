/* Pin screen: a field of a few thousand 3D pins (WebGL2, no libraries).
   Scenes draw simple shapes; the pins rise to match them. */
(function () {
  'use strict';
  const ROW = 0.866, AMP = 7.5, TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const lin = c => { c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); };
  const css = a => `rgb(${a.map(Math.round).join(',')})`;

  /* ---------- colour worlds: one per project, neutral for everything else ---------- */
  const THEMES = {
    neutral:  { ground: '#f2f2f2', lift: '#ffffff', hot: '#ff5a00', ink: '#0a0b0f' },
    agents:   { ground: '#0a0b0f', lift: '#4a4d58', hot: '#ff5a00', ink: '#ffffff' },
    mobimi:   { ground: '#ff5a00', lift: '#ff8a48', hot: '#ffffff', ink: '#0a0b0f' },
    rag:      { ground: '#f2f2f2', lift: '#ffffff', hot: '#ff5a00', ink: '#0a0b0f' },
    voice:    { ground: '#0a0b0f', lift: '#4a4d58', hot: '#c8ee00', ink: '#ffffff' },
    zooplus:  { ground: '#c8ee00', lift: '#e0fa5c', hot: '#0a0b0f', ink: '#0a0b0f' },
    mediscan: { ground: '#ff5a00', lift: '#ff8a48', hot: '#0a0b0f', ink: '#0a0b0f' }
  };


  /* ---------- land mask, 2 degree cells, from Natural Earth 110m ---------- */
  const LAND = Uint8Array.from(atob('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAfAP8HAAAAAAAAAAAAAAAAAAAAAADo//z//wcAAAAAAAACAAAAAAAAAAAAhvvw//8PAPABAAAAwAMAAAAAAAAAwADkw////wEABAAAAABgAAAAAAAAAADAUT8A/v8PAAAAAAwA/j8AuAEAAAAAcBHtDcD/fwAAAAAwAPz/fwMAABCAAQD5w/wD8P8FAAAcAIL7//9//xOAAP/ff0668QD/HwAA+A8At///////v3/w/////x8++B8AAOD/1//7////////jP////+/+AE/gAcAn9f//////////w/w/////wEs4AEAAHz+////////////gL////8HeAAcAADg5///////////9ADgAf7/f4AnAAAAAH78////////H0QAAAiA//8f8AcAAIBB4////////38ADwAQAOD//5//AQAAHAT/////////A3AAAAAA/v//+T8AAGDz//////////8DAQAAAMD/////AwAAsP//////////LwAAAAAA6P///2IAAAD+//////////8CAAAAAAD///8/CAAA4P//////////JwAAAAAA8P///wYAAAD+/unz/////z8AAAAAAAD///8HAAAA/pgPPP//////MQAAAAAA8P//PwAAAMBD9v7n/////wcBAAAAAAD///8AAAAAPkD7f/7///8hEAAAAAAA4P//DwAAAIDhAv/n////f8YAAAAAAAD8//8AAAAA+AdE//////8jDwAAAAAAgP//AwAAAMD/APD/////PxgAAAAAAADw/x8AAAAA/n/v//////8HAAAAAAAAAPwDAgAAAOD////7////fwAAAAAAAACgHyAAAACA//9/f/7///8DAAAAAAAAAPQBAAAAAPj//+cv+P//PwAAAAAAAAAAHjAAAADA/////g/+//8EAAAAAAAAAOBhCAAAAP7//99/4D//AAAAAAAAAAAAPAMEAADA////+Qf84BcAAAAAAAAAAAA/AAAAAPz//58fgAf+QAAAAAAAAAAAAA8AAADg////ewA4gA8EAAAAAAAAAADAAAAAAPz//38BgAP4QQAAAAAAAAAAAAgPAADA////zwAwgAwQAAAAAAAAAAAA9Q8AAPj///8HAAVIAAAAAAAAAAAAAID/AQAA////fwBAAAAQAAAAAAAAAAAA+P8AAGDh//8DAAA0GAAAAAAAAAAAAID/HwAAAPj/HwAAgMIBAAAAAAAAAAAA/P8BAACA//8AAAAYXgAAAAAAAAAAAMD/fwAAAPz/BwAAAOOBAQAAAAAAAAAA/P8/AACA/z8AAABgbtQBAAAAAAAAAOD//w8AAPD/AwAAAAQIeAAAAAAAAAAA/P//AQAA/z8AAACAA4APAQAAAAAAAID//w8AAPD/AwAAAAARsEAAAAAAAAAA+P9/AAAA/j8AAAAAAAAAAAAAAAAAAAD//wcAAPD/QwAAAACAIwAAAAAAAAAA8P9/AAAA/z8EAAAAAD8GIAAAAAAAAAD8/wMAAPD/cQAAAAD4ZwAAAAAAAAAAgP8/AAAA/w8HAAAAgP8HAAAAAAAAAAD4/wMAAOD/MAAAAAD//wEBAAAAAAAAgP8PAAAA/g8DAAAA+P8fAAAAAAAAAAD4PwAAAOB/EAAAAID//wMAAAAAAAAAgP8DAAAA/AMAAAAA+P9/AAAAAAAAAAD8HwAAAMA/AAAAAID//wcAAAAAAAAAwP8BAAAA+AEAAAAA8P9/AAAAAAAAAAD8DwAAAIAPAAAAAAAP/gMAAAAAAAAAwB8AAAAAAAAAAAAAEIAfAAEAAAAAAAD+AwAAAAAAAAAAAAAA8AEgAAAAAAAA4AcAAAAAAAAAAAAAAAAAAAYAAAAAAABeAAAAAAAAAAAAAAAAwAAwAAAAAAAAwAMAAAAAAAAAAAAAAAAIgAEAAAAAAAAeAAAAAAAAAAAAAAAAAAAMAAAAAAAA4AEAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAAAAAAAAAAABAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAB4AEDwn/8HAAAAAAAAAAAwAAAAAACA/P/h/////w8AAAAAAAAAwAcAAAD4////z///////PwAAAAAAHALwAACA//////////////8HAADw/y///wMAAP7/////////////HwAA+P///38AAID///////////////8AAPL/////BwAO////////////////DwAA8P////8HEPD//////////////z8AAOD/////////////////////////H/AfwP//////////////////////////////////////////////////////////////////////////////////////'), c => c.charCodeAt(0));
  function isLand(lat, lon) {
    const i = ((Math.floor((lon + 180) / 2) % 180) + 180) % 180, j = clamp(Math.floor((90 - lat) / 2), 0, 89), k = j * 180 + i;
    return LAND[k >> 3] >> (k & 7) & 1;
  }

  /* ---------- drawing helpers for scenes. Units: stage is about -1..1, y down ---------- */
  function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
  function painter(H, C) {
    const g = h => { const v = Math.round(clamp(h) * 255); return `rgb(${v},${v},${v})`; };
    const both = (fn, h, col, stroke, op) => {
      H.globalCompositeOperation = op || 'lighten';
      if (stroke) { H.lineWidth = stroke; H.strokeStyle = g(h); } else H.fillStyle = g(h);
      H.lineCap = H.lineJoin = 'round'; fn(H); stroke ? H.stroke() : H.fill();
      if (col) { if (stroke) { C.lineWidth = stroke; C.strokeStyle = col; } else C.fillStyle = col; C.lineCap = C.lineJoin = 'round'; fn(C); stroke ? C.stroke() : C.fill(); }
    };
    return {
      H, C, g,
      rect: (x, y, w, h, r, z, col, op) => both(c => rr(c, x, y, w, h, r), z, col, 0, op),
      disc: (x, y, r, z, col, op) => both(c => { c.beginPath(); c.arc(x, y, r, 0, TAU); }, z, col, 0, op),
      ring: (x, y, r, w, z, col) => both(c => { c.beginPath(); c.arc(x, y, r, 0, TAU); }, z, col, w),
      line: (pts, w, z, col) => both(c => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); }, z, col, w),
      path: (fn, z, col, op) => both(fn, z, col, 0, op),
      text: (s, x, y, size, z, col, weight = 800, font = 'Mona Sans') => {
        [[H, g(z)], [C, col]].forEach(([c, f]) => { if (!f) return; c.globalCompositeOperation = c === H ? 'lighten' : 'source-over'; c.fillStyle = f; c.font = `${weight} ${size}px "${font}", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); });
      },
      turn: (a, fn) => { H.save(); C.save(); H.rotate(a); C.rotate(a); fn(); H.restore(); C.restore(); },
      shift: (x, y, fn) => { H.save(); C.save(); H.translate(x, y); C.translate(x, y); fn(); H.restore(); C.restore(); }
    };
  }

  /* ---------- scenes ---------- */
  const SCENES = {
    flat() {},
    agents(p, t, o) {
      const N = [[-.78, -.62], [.78, -.62], [-.78, .62], [.78, .62]];
      const cyc = t * .55, k = Math.floor(cyc) % 4, f = cyc % 1;
      N.forEach(n => p.line([[0, 0], n], .085, .2));
      N.forEach((n, i) => {
        const on = i === k ? smooth(.32, .46, f) * (1 - smooth(.86, 1, f)) : 0;
        p.disc(n[0], n[1], .3, .34 + on * .42); p.disc(n[0], n[1], .17, .5 + on * .5, on > .02 ? `rgba(${o.hotRGB},${on})` : 0);
      });
      const out = smooth(0, .36, f), back = smooth(.55, .95, f), q = out - back, n = N[k];
      if (q > .02) for (let s = 0; s < 4; s++) { const e = clamp(q - s * .035 * (back > 0 ? -1 : 1)); p.disc(n[0] * e, n[1] * e, .085, .8 - s * .1, o.hot); }
      const beat = 1 - smooth(0, .3, Math.min(f, 1 - f));
      p.disc(0, 0, .4, .5); p.disc(0, 0, .3, .72 + beat * .16); p.ring(0, 0, .16, .07, 1, o.hot);
    },
    mobimi: {
      field(x, y, t, out, o) {
        const r2 = x * x + y * y, R = .98; out.a = 0;
        if (r2 > R * R) { if (o.data.noRing) return 0; const r = Math.sqrt(r2); const w = Math.exp(-Math.pow((r - 1.0 - (t * .16 % .5)) / .035, 2)) * (1 - (t * .32 % 1)); return w * .3; }
        const z = Math.sqrt(R * R - r2), tl = .38, yy = y * Math.cos(tl) - z * Math.sin(tl) * -1 * -1, zz = z * Math.cos(tl) + y * Math.sin(tl);
        const lat = -Math.asin(clamp(yy / R, -1, 1)) * 57.296, lon = Math.atan2(x, zz) * 57.296 + 60 - t * 9;
        const land = isLand(lat, ((lon + 540) % 360 + 360) % 360 - 180);
        if (land) { out.a = 1; out.c = o.hotA; }
        return Math.pow(z / R, .75) * .62 + .08 + (land ? .2 : 0);
      }
    },
    rag(p, t, o) {
      const f = t * .3 % 1;
      p.turn(-.09, () => {
        p.rect(-.72, -.98, 1.44, 1.96, .07, .26);
        p.rect(-.55, -.8, .62, .11, .05, .42);
        const rows = [[1.1, .9], [1.02, 1], [1.1, 1], [.8, 1], [1.1, 1], [.95, 1], [1.1, 1], [.6, 1]], pick = { 1: .2, 4: .38, 6: .56 };
        rows.forEach((r, i) => {
          const y = -.56 + i * .182, a = pick[i] ? smooth(pick[i], pick[i] + .1, f) * (1 - smooth(.88, .98, f)) : 0;
          p.rect(-.55, y, r[0], .105, .05, .4 + a * .6, a > .02 ? `rgba(${o.hotRGB},${a})` : 0);
        });
        const s = -.75 + smooth(0, .62, f) * 1.65; if (f < .66) p.rect(-.72, s, 1.44, .05, .02, .52);
      });
    },
    voice(p, t, o) {
      const n = 15;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1) * 2 - 1, env = Math.pow(Math.cos(u * 1.35), 1.2);
        const a = clamp(.12 + env * (.36 + .3 * Math.sin(t * 2.6 + i * .9) + .24 * Math.sin(t * 4.3 - i * 1.7) + .12 * Math.sin(t * 7.1 + i * 2.3)), .1, 1);
        const hot = smooth(.55, .85, a);
        p.rect(u * 1.12 - .052, -a, .104, a * 2, .052, .3 + a * .7, hot > .02 ? `rgba(${o.hotRGB},${hot})` : 0);
      }
    },
    zooplus(p, t, o) {
      const g = .5 - .5 * Math.cos(t * .9), s = 1 + g;
      p.turn(.1, () => {
        p.rect(-.58, -1.02, 1.16, 2.04, .17, .42); p.rect(-.5, -.94, 1, 1.88, .11, .2, 0, 'source-over');
        const h = lerp(.92, .62, g), cy = -.86 + h / 2, k = h / .92;
        p.rect(-.43, -.87, .86, h, .07, .34);
        p.path(c => { c.beginPath(); c.ellipse(0, cy + .13 * k, .17 * k, .135 * k, 0, 0, TAU); }, .95, o.hot);
        [[-.235, -.02], [-.09, -.15], [.09, -.15], [.235, -.02]].forEach(d => p.disc(d[0] * k, cy + d[1] * k, .066 * k, .95, o.hot));
        let y = -.87 + h + .09; [[.7, .1], [.5, .1], [.62, .1]].forEach((l, i) => { const lh = l[1] * (.72 + .55 * g); if (y + lh < .66) p.rect(-.43, y, Math.min(.86, l[0] * (.75 + .4 * g)), lh, lh / 2, .56 + g * .22); y += lh + .055; });
        p.rect(-.43, .71, .86, .15, .075, .66, o.hot);
      });
    },
    mediscan(p, t, o) {
      p.turn(-.05, () => {
        p.rect(-.76, -.98, 1.52, 1.96, .07, .26); p.rect(-.13, -.86, .26, .085, .02, .6, o.hot); p.rect(-.0425, -.9475 + .0, .085, .26, .02, .6, o.hot);
        [[1.18, .42], [1.0, .6], [.74, .78]].forEach(r => p.rect(-.59, r[1], r[0], .085, .04, .42));
        const beat = x => { const u = ((x % 1) + 1) % 1; return u < .3 ? 0 : u < .36 ? -.09 * (u - .3) / .06 : u < .42 ? lerp(-.09, .52, (u - .36) / .06) : u < .49 ? lerp(.52, -.26, (u - .42) / .07) : u < .54 ? lerp(-.26, 0, (u - .49) / .05) : u > .66 && u < .82 ? .1 * Math.sin((u - .66) / .16 * Math.PI) : 0; };
        const pts = [], head = (t * .42 % 1.25) * 1.5 - .7;
        for (let x = -.66; x <= .66; x += .02) pts.push([x, -.12 - beat(x * 1.25 + .4) * .82]);
        p.line(pts, .06, .5); const lit = pts.filter(q => q[0] < head && q[0] > head - .8); if (lit.length > 2) p.line(lit, .085, .98, o.hot);
        const e = pts.find(q => q[0] >= head); if (e) p.disc(e[0], e[1], .085, 1, o.hot);
      });
    },
    /* staircase: one step per role */
    steps(p, t, o) {
      const n = 5, act = o.data.active ?? 4, w = 2.3 / n;
      for (let i = 0; i < n; i++) {
        const on = o.ease('s' + i, i === act ? 1 : 0), x = -1.15 + i * w, top = .5 - i * .27;
        p.rect(x + .02, top, w - .04, .92 - top, .05, .2 + i * .085 + on * .3, on > .02 ? `rgba(${o.hotRGB},${on})` : 0);
      }
    },
    /* eight key caps */
    keys(p, t, o) {
      const act = o.data.active ?? 0;
      for (let i = 0; i < 8; i++) {
        const c = i % o.cols, r = Math.floor(i / o.cols), rows = 8 / o.cols, w = 2.7 / 4, h = .74, on = o.ease('k' + i, i === act ? 1 : 0);
        const x = (c - (o.cols - 1) / 2) * (w + .06), y = (r - (rows - 1) / 2) * (h + .06), wob = .02 * Math.sin(t * 1.6 + i);
        p.rect(x - w / 2, y - h / 2, w, h, .12, .3 + wob + on * .5, on > .02 ? `rgba(${o.hotRGB},${on})` : 0);
      }
    },
    words(p, t, o) {
      const s = (o.data.text || 'Hi').trim() || 'Hi', lines = o.data.lines || [s];
      const longest = Math.max(...lines.map(l => l.length)), size = Math.min(1.15, 3.5 / longest, 2 / lines.length);
      lines.forEach((l, i) => p.text(l, 0, (i - (lines.length - 1) / 2) * size * .95, size, .82, i % 2 ? o.hot2 : o.hot, 850));
    },
    photo(p, t, o) {
      const im = o.data.image; if (!im) return SCENES.words(p, t, o);
      const k = 2.1 / Math.max(im.width, im.height), w = im.width * k, h = im.height * k;
      p.H.globalCompositeOperation = 'source-over'; p.H.filter = 'grayscale(1) contrast(1.15)'; p.H.drawImage(im, -w / 2, -h / 2, w, h); p.H.filter = 'none'; p.C.drawImage(im, -w / 2, -h / 2, w, h);
    }
  };

  /* how much of the stage each scene fills */
  const FILL = { agents: .84, voice: .8, words: .84, mobimi: .96, photo: .95 };

  /* ---------- shaders ---------- */
  const VS = `#version 300 es
  precision highp float; layout(location=0) in vec3 aP; layout(location=1) in vec3 aN;
  uniform mat4 uM; uniform sampler2D uH; uniform sampler2D uC; uniform vec4 uO; uniform int uCols; uniform float uAmp; uniform float uClear;
  out vec3 vP; out vec3 vN; out vec4 vC; out float vH;
  void main(){ int i=gl_InstanceID%uCols, j=gl_InstanceID/uCols; float h=texelFetch(uH,ivec2(i,j),0).r;
    vec3 b=vec3(uO.x+float(i)+(((j&1)==1)?.5:0.), uO.y-float(j)*${ROW}, 0.);
    float z=aP.z>-.9? h*uAmp+aP.z : -1.6; vP=b+vec3(aP.xy*(uClear>.5&&h<.03?1.35:1.),z); vN=aN; vH=h; vC=texelFetch(uC,ivec2(i,j),0); gl_Position=uM*vec4(vP,1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec3 vP; in vec3 vN; in vec4 vC; in float vH; out vec4 o;
  uniform sampler2D uH; uniform vec4 uO; uniform vec2 uN; uniform float uAmp; uniform vec3 uG; uniform vec3 uL; uniform vec3 uE; uniform int uS; uniform float uTex; uniform vec3 uF; uniform float uClear;
  float H(vec2 q){ return texture(uH, vec2((q.x-uO.x-.25+.5)/uN.x, ((uO.y-q.y)/${ROW}+.5)/uN.y)).r*uAmp; }
  vec3 enc(vec3 c){ return mix(c*12.92, 1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055, step(.0031308,c)); }
  void main(){
    vec3 n=normalize(vN), V=normalize(uE-vP), L=normalize(vec3(-.62,.55,.72));
    vec3 P0=vP; float near=1.-smoothstep(uF.z*.75,uF.z*2.1,length(vP.xy-uF.xy)); P0.z=mix(vP.z,max(vP.z,vH*uAmp),(1.-smoothstep(.02,.16,vH))*(1.-.75*near)); float sh=1.; for(int k=1;k<=uS;k++){ float t=.55+float(k)*(12./float(uS))*(.35+.65*float(k)/float(uS)); vec3 q=P0+L*t; sh=min(sh, .5+ (q.z-H(q.xy)+.12)*2.6/t); } sh=clamp(sh,0.,1.); sh=sh*sh*(3.-2.*sh);
    float oc=0.; for(int k=0;k<8;k++){ float a=float(k)*.7854+.3; vec2 d=vec2(cos(a),sin(a)); oc+=clamp((H(vP.xy+d*1.05)-vP.z)*.55,0.,1.)*.6+clamp((H(vP.xy+d*2.8)-vP.z)*.24,0.,1.)*.4; } float ao=1.-.86*oc/8.; ao*=smoothstep(-1.7,.1,vP.z-max(0.,vH*uAmp-3.2))*.35+.65;
    float up=smoothstep(.02,.16,vH);
    vec3 alb=mix(uG,uL,smoothstep(.12,.95,vH)*.85); alb=mix(alb,vC.rgb*vC.rgb*(.3*vC.rgb+.7),vC.a*smoothstep(.02,.2,vH));
    vec3 key=vec3(1.04,1.,.95)*1.02, sky=vec3(.36,.38,.43);
    vec3 col=alb*(key*max(dot(n,L),0.)*sh/.655*.66+sky*(.55+.45*n.z)*ao)+alb*uG*.10*(1.-n.z)*ao;
    vec3 h=normalize(L+V); float sp=pow(max(dot(n,h),0.),90.)*.55*sh; vec3 R=reflect(-V,n); float box=smoothstep(.80,.97,dot(R,normalize(vec3(-.35,.75,.62))))*.16*ao; float fr=pow(1.-max(dot(n,V),0.),4.)*.12*ao;
    col+=(sp+box+fr)*mix(vec3(1.),alb,.25);
    float fl=(.66*sh+.38*mix(1.,ao,.2+.8*near))/1.04; vec3 flat_=mix(uG*clamp(fl,0.,1.),col,uTex*(.16+.84*near));
    if(uClear>.5 && vH<.03){ if(n.z<.3) discard; o=vec4(0.,0.,0.,(1.-sh)*.42+(1.-ao)*.5); return; }
    o=vec4(enc(clamp(uClear>.5?col:mix(flat_,col,up),0.,1.)),1.); }`;

  function mesh(seg) {
    const v = [], ix = [], rings = [[.475, -1, 1, 0], [.475, -.2, 1, 0], [.455, -.09, .8, .6], [.395, -.02, .35, .94], [.28, 0, 0, 1]];
    rings.forEach(r => { for (let s = 0; s < seg; s++) { const a = s / seg * TAU; v.push(Math.cos(a) * r[0], Math.sin(a) * r[0], r[1], Math.cos(a) * r[2], Math.sin(a) * r[2], r[3]); } });
    v.push(0, 0, 0, 0, 0, 1); const c = rings.length * seg;
    for (let r = 0; r < rings.length - 1; r++) for (let s = 0; s < seg; s++) { const a = r * seg + s, b = r * seg + (s + 1) % seg; ix.push(a, b, a + seg, b, b + seg, a + seg); }
    for (let s = 0; s < seg; s++) ix.push(c - seg + s, c - seg + (s + 1) % seg, c);
    return { v: new Float32Array(v), i: new Uint16Array(ix) };
  }

  class PinScreen {
    constructor(host, opt = {}) {
      this.host = host; this.opt = opt; this.canvas = document.createElement('canvas'); this.canvas.className = 'pins-canvas'; this.canvas.setAttribute('aria-hidden', 'true'); host.prepend(this.canvas);
      this.data = opt.data || {}; this.scene = this.prev = opt.scene || 'flat'; this.theme = THEMES[opt.theme || 'neutral']; this.sceneTheme = this.prevTheme = this.theme;
      this.ground = hex(this.theme.ground); this.liftC = hex(this.theme.lift); this.t0 = -9; this.time = 0; this.eases = {}; this.pointer = { x: 0, y: 0, on: 0, tx: 0, ty: 0, want: 0 }; this.ripples = []; this.yaw = this.pitchAdd = 0;
      this.quality = 1; this.slow = 0; this.visible = true; this.paused = !!opt.paused; this.born = 0;
      const gl = this.canvas.getContext('webgl2', { antialias: true, alpha: !!opt.clear, preserveDrawingBuffer: !!opt.keep, powerPreference: 'high-performance' });
      if (!gl) { host.classList.add('no-webgl'); this.dead = true; return; }
      this.gl = gl; this.setup();
      new ResizeObserver(() => this.resize()).observe(host); this.resize();
      new IntersectionObserver(e => { this.visible = e[0].isIntersecting; this.wake(); }).observe(host);
      const area = opt.events || host;
      area.addEventListener('pointermove', e => this.point(e), { passive: true });
      area.addEventListener('pointerleave', () => { this.pointer.want = 0; });
      area.addEventListener('pointerdown', e => { this.point(e); const p = this.pointer; if (!this.paused) this.ripples.push({ x: p.tx, y: p.ty, t: this.time }); });
      this.canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
      this.canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.setup(); this.resize(); });
      document.addEventListener('visibilitychange', () => this.wake());
      if (document.fonts) document.fonts.load('800 20px "Mona Sans"').then(() => this.wake(), () => {});
      this.wake();
    }
    setup() {
      const gl = this.gl, sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
      const pr = this.pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
      this.u = {}; ['uM', 'uH', 'uC', 'uO', 'uCols', 'uAmp', 'uN', 'uG', 'uL', 'uE', 'uS', 'uTex', 'uF', 'uClear'].forEach(k => this.u[k] = gl.getUniformLocation(pr, k));
      const m = mesh(innerWidth < 700 ? 10 : 14); this.count = m.i.length; gl.bindVertexArray(gl.createVertexArray());
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, m.v, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.i, gl.STATIC_DRAW);
      const tex = (unit, f) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(q => gl.texParameteri(gl.TEXTURE_2D, q, f)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(q => gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE)); return x; };
      this.tH = tex(0, gl.LINEAR); this.tC = tex(1, gl.NEAREST); gl.uniform1i(this.u.uH, 0); gl.uniform1i(this.u.uC, 1); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    }
    camera(yaw, pitch) {
      const f = 26 * Math.PI / 180, V = this.V, d = V / 2 / Math.tan(f / 2), a = this.w / this.h;
      const e = [Math.sin(yaw) * Math.cos(pitch) * d, -Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d], z = e.map(v => v / d);
      let x = [z[2], 0, -z[0]]; const l = Math.hypot(...x); x = x.map(v => v / l); const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      const s = 1 / Math.tan(f / 2), n = d * .4, r = d * 2.2, A = (r + n) / (n - r), B = 2 * r * n / (n - r), dt = v => -(v[0] * e[0] + v[1] * e[1] + v[2] * e[2]);
      const vx = [...x, dt(x)], vy = [...y, dt(y)], vz = [...z, dt(z)], M = new Float32Array(16);
      for (let c = 0; c < 4; c++) { M[c * 4] = vx[c] * s / a; M[c * 4 + 1] = vy[c] * s; M[c * 4 + 2] = vz[c] * A + (c === 3 ? B : 0); M[c * 4 + 3] = -vz[c]; }
      return { M, e, x, y, z, s, a };
    }
    /* screen fraction -> plane coordinates at height h */
    ray(fx, fy, cam = this.cam, h = 0) {
      const nx = (fx * 2 - 1) * cam.a / cam.s, ny = (1 - fy * 2) / cam.s, d = [0, 1, 2].map(i => cam.x[i] * nx + cam.y[i] * ny - cam.z[i]), t = (h - cam.e[2]) / d[2];
      return [cam.e[0] + d[0] * t, cam.e[1] + d[1] * t];
    }
    resize() {
      const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return; this.w = w; this.h = h;
      const a = w / h, cfg = this.opt.stage ? this.opt.stage(w, h) : { x: .5, y: .5, s: .4 };
      this.V = cfg.v || (a > 1 ? clamp(h / 12, 54, 78) : clamp(w / 8.2, 44, 80) / a); if (a <= 1) this.V = clamp(this.V, 54, 130);
      this.pitch = cfg.pitch ?? .6; this.cam = this.camera(0, this.pitch);
      const c = [[0, 0], [1, 0], [0, 1], [1, 1]].map(p => this.ray(p[0], p[1])), mx = Math.max(...c.map(p => Math.abs(p[0]))) + 4, y1 = c[0][1] + 3, y0 = c[2][1] - 5;
      this.cols = Math.ceil(mx * 2) + 1; this.rows = Math.ceil((y1 - y0) / ROW); this.x0 = -(this.cols - 1) / 2; this.y1 = y1; const n = this.n = this.cols * this.rows;
      this.hh = new Float32Array(n); this.vv = new Float32Array(n); this.tg = new Float32Array(n); this.cc = new Float32Array(n * 4); this.cu = new Uint8Array(n * 4); this.tc = new Float32Array(n * 4);
      this.setStage(cfg);
      this.layers = [0, 1].map(() => { const mk = () => { const k = document.createElement('canvas'); k.width = this.cols * 2; k.height = this.rows; return k.getContext('2d', { willReadFrequently: true }); }; const H = mk(), C = mk(); return { H, C, p: painter(H, C) }; });
      const gl = this.gl; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tH); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, this.cols, this.rows, 0, gl.RED, gl.FLOAT, null);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tC); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, this.cols, this.rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      this.scaleCanvas(); this.fresh = true; this.wake(); this.opt.onlayout && this.opt.onlayout(this);
    }
    setStage(cfg) { const m = this.ray(cfg.x, cfg.y); this.sx = m[0]; this.sy = m[1]; this.ss = cfg.s * this.V; this.stageCols = cfg.cols || 4; this.wantStage = null; }
    scaleCanvas() { const d = Math.min(devicePixelRatio || 1, this.opt.maxDpr || 1.75) * this.quality; this.canvas.width = Math.round(this.w * d); this.canvas.height = Math.round(this.h * d); }
    point(e) { const b = this.canvas.getBoundingClientRect(), fx = (e.clientX - b.left) / b.width, fy = (e.clientY - b.top) / b.height, p = this.pointer; if (!this.cam) return; const q = this.ray(fx, fy); p.tx = q[0]; p.ty = q[1]; if (!p.on) { p.x = q[0]; p.y = q[1]; } p.want = e.pointerType === 'touch' ? .8 : 1; p.fx = fx; p.fy = fy; this.last = this.time; this.wake(); }
    /* stage coordinates under a mouse event, for hit testing */
    hit(e, h = .4) { const b = this.canvas.getBoundingClientRect(), q = this.ray((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height, this.cam, h * AMP); return [(q[0] - this.sx) / this.ss, -(q[1] - this.sy) / this.ss]; }
    /* stage coordinates -> css pixels in host */
    project(x, y, h = 0) { const w = [this.sx + x * this.ss, this.sy - y * this.ss, h * AMP, 1], M = this.cam.M, r = [0, 1, 3].map(k => M[k] * w[0] + M[k + 4] * w[1] + M[k + 8] * w[2] + M[k + 12]); return [(r[0] / r[2] * .5 + .5) * this.w, (.5 - r[1] / r[2] * .5) * this.h]; }
    set(scene, theme, opts = {}) {
      if (this.dead) { this.theme = THEMES[theme] || this.theme; return; }
      const ground = opts.ground ? THEMES[opts.ground] : THEMES[theme] || this.theme;
      if (scene !== this.scene) { this.prev = this.scene; this.prevTheme = this.sceneTheme; this.scene = scene; this.t0 = this.time; }
      const th = THEMES[theme] || this.theme; /* on a neutral page the raised pins carry the project colour */
      this.sceneTheme = opts.ground ? { ...th, hot: opts.hot || ground.hot } : th; this.theme = ground; this.wake();
    }
    setPaused(p) { this.paused = p; if (p) this.fresh = true; this.wake(); }
    env(theme) { const self = this; return { hot: theme.hot, hot2: '#0a0b0f', hotRGB: hex(theme.hot).join(','), hotA: hex(theme.hot), data: this.data, cols: this.stageCols, ease(k, v) { const e = self.eases; if (!(k in e) || self.paused) e[k] = v; e[k] += (v - e[k]) * self.kd; return e[k]; } }; }
    sample(layer, name, theme, t, w) {
      const { H, C, p } = layer, n = this.n, cols = this.cols, sc = SCENES[name] || SCENES.flat, ss = this.ss * (FILL[name] || 1), tg = this.tg, tc = this.tc, x0 = this.x0, y1 = this.y1, o = this.env(theme);
      if (sc.field) {
        const out = { a: 0, c: [0, 0, 0] };
        for (let k = 0; k < n; k++) { const W = w ? w[k] : 1; if (W <= 0) continue; const i = k % cols, j = (k / cols) | 0, x = (x0 + i + (j & 1) * .5 - this.sx) / ss, y = (this.sy - (y1 - j * ROW)) / ss; if (Math.abs(x) > 1.6 || Math.abs(y) > 1.6) continue; const h = sc.field(x, y, t, out, o); tg[k] += h * W; if (out.a) { const q = k * 4, a = out.a * W; tc[q] += out.c[0] / 255 * a; tc[q + 1] += out.c[1] / 255 * a; tc[q + 2] += out.c[2] / 255 * a; tc[q + 3] += a; } }
        return;
      }
      const cw = cols * 2, ch = this.rows; [H, C].forEach(c => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, cw, ch); }); H.fillStyle = '#000'; H.fillRect(0, 0, cw, ch);
      [H, C].forEach(c => c.setTransform(ss * 2, 0, 0, ss / ROW, (this.sx - x0) * 2 + 1, (y1 - this.sy) / ROW + .5));
      sc(p, t, o); let a, b; try { a = H.getImageData(0, 0, cw, ch).data; b = C.getImageData(0, 0, cw, ch).data; } catch (e) { this.data.image = null; this.resize(); return; }
      for (let k = 0; k < n; k++) { const W = w ? w[k] : 1; if (W <= 0) continue; const i = k % cols, j = (k / cols) | 0, s = (j * cw + i * 2 + (j & 1)) * 4, h = a[s]; if (h) tg[k] += h / 255 * W; const al = b[s + 3]; if (al) { const q = k * 4, z = al / 255 * W; tc[q] += b[s] / 255 * z; tc[q + 1] += b[s + 1] / 255 * z; tc[q + 2] += b[s + 2] / 255 * z; tc[q + 3] += z; } }
    }
    wake() { if (!this.raf && !this.dead && !this.lost && this.visible && !document.hidden) { this.clock = performance.now(); this.raf = requestAnimationFrame(n => this.frame(n)); } }
    frame(now) {
      this.raf = 0; if (!this.n || this.held) return; const raw = (now - this.clock) / 1000; this.clock = now; this.step(clamp(raw, .001, .04)); this.draw();
      /* drop resolution if the machine struggles */
      if (!this.paused && raw < .4 && this.born > 1) { this.slow = this.slow * .95 + (raw > .026 ? .05 : 0); if (this.slow > .6 && this.quality > .45 && !this.opt.fixed) { this.quality *= .78; this.slow = 0; this.scaleCanvas(); } }
      /* no usable GPU: step down once, then hold still and redraw only on change */
      if (!this.paused && !this.opt.fixed) { this.crawl = raw > .12 ? (this.crawl || 0) + 1 : 0; if (this.crawl === 6 && this.quality > .5) { this.quality = .5; this.scaleCanvas(); } if (this.crawl > 14) this.setPaused(true); }
      if (!this.paused) this.wake();
    }
    /* render one exact moment, used for stills and tests */
    advance(sec) { this.held = true; for (let t = 0; t < sec; t += .033) this.step(.033); this.draw(); }
    step(dt) {
      const still = this.paused; this.kd = 1 - Math.exp(-dt * 7);
      if (!still) this.time += dt; const T = still ? 2.6 : this.time;
      /* targets */
      this.tg.fill(0); this.tc.fill(0); const age = this.time - this.t0, n = this.n, cols = this.cols;
      if (!still && age < 1.7 && this.prev !== this.scene) {
        const wA = this.wA && this.wA.length === n ? this.wA : (this.wA = new Float32Array(n)), wB = this.wB && this.wB.length === n ? this.wB : (this.wB = new Float32Array(n));
        for (let k = 0; k < n; k++) { const i = k % cols, j = (k / cols) | 0, d = Math.hypot(this.x0 + i - this.sx, this.y1 - j * ROW - this.sy) / this.ss; const a = age - d * .42; wA[k] = 1 - smooth(0, .34, a); wB[k] = smooth(.16, .6, a); }
        this.sample(this.layers[0], this.prev, this.prevTheme, T, wA); this.sample(this.layers[1], this.scene, this.sceneTheme, T, wB);
      } else this.sample(this.layers[0], this.scene, this.sceneTheme, T, null);
      /* pointer and ripples */
      const p = this.pointer; if (this.time - (this.last || 0) > 2.5) p.want = 0; p.on += ((still ? 0 : p.want) - p.on) * (1 - Math.exp(-dt * 6)); const kp = 1 - Math.exp(-dt * 14); p.x += (p.tx - p.x) * kp; p.y += (p.ty - p.y) * kp;
      this.ripples = this.ripples.filter(r => this.time - r.t < 1.6);
      const intro = still || this.born > 1.6 ? 1 : 0; if (!still) this.born += dt;
      const hh = this.hh, vv = this.vv, tg = this.tg, cc = this.cc, tc = this.tc, cu = this.cu, K = 190, D = 17, kc = still || this.fresh ? 1 : 1 - Math.exp(-dt * 11), snap = still || (this.fresh && this.born > .1);
      const sub = dt > .02 ? 2 : 1, h = dt / sub, act = p.on > .01 || this.ripples.length;
      for (let k = 0; k < n; k++) {
        let g = tg[k]; const i = k % cols, j = (k / cols) | 0;
        if (act || !intro) {
          const x = this.x0 + i + (j & 1) * .5, y = this.y1 - j * ROW;
          if (!intro) g *= smooth(0, .5, this.born - .15 - Math.hypot(x - this.sx, y - this.sy) / this.ss * .45);
          if (p.on > .01) { const dx = x - p.x, dy = y - p.y, d = dx * dx + dy * dy; if (d < 60) g += Math.exp(-d / 13) * .26 * p.on * (1 - g * .6); }
          for (const r of this.ripples) { const a = this.time - r.t, d = Math.hypot(x - r.x, y - r.y) - a * 34; if (Math.abs(d) < 5) g += Math.exp(-d * d / 4) * .3 * (1 - a / 1.6); }
        }
        if (snap) { hh[k] = g; vv[k] = 0; } else for (let s = 0; s < sub; s++) { vv[k] += ((g - hh[k]) * K - vv[k] * D) * h; hh[k] += vv[k] * h; }
        const q = k * 4, al = tc[q + 3], ta = al > 1 ? 1 : al; if (al > .004) { cc[q] += (tc[q] / al - cc[q]) * kc; cc[q + 1] += (tc[q + 1] / al - cc[q + 1]) * kc; cc[q + 2] += (tc[q + 2] / al - cc[q + 2]) * kc; } cc[q + 3] += (ta - cc[q + 3]) * kc;
        cu[q] = cc[q] * 255; cu[q + 1] = cc[q + 1] * 255; cu[q + 2] = cc[q + 2] * 255; cu[q + 3] = clamp(cc[q + 3]) * 255;
      }
      this.fresh = false;
      /* theme colours */
      const G = hex(this.theme.ground), Lc = hex(this.theme.lift), kg = still ? 1 : 1 - Math.exp(-dt * 7); let moved = 0; for (let i = 0; i < 3; i++) { moved += Math.abs(G[i] - this.ground[i]); this.ground[i] += (G[i] - this.ground[i]) * kg; this.liftC[i] += (Lc[i] - this.liftC[i]) * kg; }
      if (this.opt.onground && (moved > .5 || !this.said)) { this.said = 1; this.opt.onground(moved < 2 ? this.theme.ground : css(this.ground), this.theme); }
      const yw = still ? 0 : ((p.fx ?? .5) - .5) * .16 * p.on, pt = still ? 0 : ((p.fy ?? .5) - .5) * -.08 * p.on; this.yaw += (yw - this.yaw) * (1 - Math.exp(-dt * 4)); this.pitchAdd += (pt - this.pitchAdd) * (1 - Math.exp(-dt * 4));
    }
    draw() {
      const gl = this.gl, u = this.u, c = this.camera(this.yaw, this.pitch + this.pitchAdd); gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.activeTexture(gl.TEXTURE0); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.cols, this.rows, gl.RED, gl.FLOAT, this.hh); gl.activeTexture(gl.TEXTURE1); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.cols, this.rows, gl.RGBA, gl.UNSIGNED_BYTE, this.cu);
      gl.uniform1f(u.uClear, this.opt.clear ? 1 : 0); if (this.opt.clear) gl.clearColor(0, 0, 0, 0); else gl.clearColor(this.ground[0] / 255 * .98, this.ground[1] / 255 * .98, this.ground[2] / 255 * .98, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(u.uM, false, c.M); gl.uniform4f(u.uO, this.x0, this.y1, 0, 0); gl.uniform1i(u.uCols, this.cols); gl.uniform1f(u.uAmp, AMP); gl.uniform2f(u.uN, this.cols, this.rows); gl.uniform3f(u.uG, ...this.ground.map(lin)); gl.uniform3f(u.uL, ...this.liftC.map(lin)); gl.uniform3f(u.uE, ...c.e); gl.uniform1i(u.uS, this.quality < .7 ? 8 : 14); gl.uniform1f(u.uTex, this.opt.tex ?? .3); gl.uniform3f(u.uF, this.sx, this.sy, this.ss);
      gl.drawElementsInstanced(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0, this.n);
    }
  }
  window.Pins = { PinScreen, THEMES, SCENES, isLand, hex, clamp, smooth, lerp };
})();
