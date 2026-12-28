/* The living watercolour. Everything is painted in the browser: no photographs, no stock, no generated pictures.
   1. sky()      works out the sun, moon and tide over Zanzibar for any minute
   2. plates()   draws the town, the palms and the dhow as printing plates
   3. the shader lays them down as transparent pigment on paper */
const Zanzibar = (() => {
  const LAT = -6.165 * Math.PI / 180, LON = 39.19, R = Math.PI / 180;
  const days = (ms) => ms / 864e5 + 2440587.5 - 2451545;
  function sky(ms) {
    const d = days(ms), g = (357.529 + 0.98560028 * d) * R, q = 280.459 + 0.98564736 * d;
    const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R, e = 23.439 * R;
    const lst = ((18.697374558 + 24.06570982441908 * d) * 15 + LON) * R;
    const place = (lon, lat) => {
      const ra = Math.atan2(Math.sin(lon) * Math.cos(e) - Math.tan(lat) * Math.sin(e), Math.cos(lon));
      const dec = Math.asin(Math.sin(lat) * Math.cos(e) + Math.cos(lat) * Math.sin(e) * Math.sin(lon));
      const H = Math.atan2(Math.sin(lst - ra), Math.cos(lst - ra));
      return { H, alt: Math.sin(LAT) * Math.sin(dec) + Math.cos(LAT) * Math.cos(dec) * Math.cos(H) };
    };
    const sun = place(L, 0);
    const M = (134.963 + 13.064993 * d) * R, F = (93.272 + 13.22935 * d) * R, D = (297.85 + 12.190749 * d) * R;
    const ml = (218.316 + 13.176396 * d + 6.289 * Math.sin(M) + 1.274 * Math.sin(2 * D - M) + 0.658 * Math.sin(2 * D)) * R;
    const moon = place(ml, 5.128 * Math.sin(F) * R);
    let ph = (ml - L) / (2 * Math.PI); ph -= Math.floor(ph);
    const lit = (1 - Math.cos(ph * 2 * Math.PI)) / 2;
    /* the sea follows the moon, with the sun helping at full and new moon */
    const tideAt = (hm, hs) => 0.76 * Math.cos(2 * (hm - TIDE * 14.492 * R)) + 0.3 * Math.cos(2 * (hs - TIDE * 15 * R));
    return { sun, moon, phase: ph, lit, tide: tideAt(moon.H, sun.H) };
  }
  const TIDE = 3.62; /* hours between the moon passing over and high water, fitted to published Zanzibar tables */

  function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  function plate(w, h, draw) {
    const c = [0, 1, 2].map(() => { const k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = 'round'; x.lineJoin = 'round'; return x; });
    draw(c[0], c[1], c[2]);
    const d = c.map((x) => x.getImageData(0, 0, w, h).data), o = new Uint8Array(w * h * 4);
    for (let i = 0; i < o.length; i += 4) { o[i] = d[0][i]; o[i + 1] = d[1][i]; o[i + 2] = d[2][i]; o[i + 3] = 255; }
    return { w, h, data: o };
  }

  /* body, detail, lamps: a seafront in the manner of Stone Town, not a copy of any one building */
  const town = () => plate(2048, 640, (B, D, W) => {
    const r = rng(77), base = 560;
    const g = (x, v) => { x.fillStyle = x.strokeStyle = `rgb(${v},${v},${v})`; };
    const lamp = (x, y, w, h, v) => { g(W, Math.round(255 * (v ?? 0.12 + r() * 0.7))); W.fillRect(x, y, w, h); };
    const arch = (c, x, y, w, h) => { c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); c.fill(); };
    const tree = (x, y, s) => { for (let i = 0; i < 26; i++) { g(D, 120 + r() * 90); D.beginPath(); D.arc(x + (r() - .5) * s * 1.7, y - r() * s, s * (.16 + r() * .2), 0, 7); D.fill(); g(B, 150); B.beginPath(); B.arc(x + (r() - .5) * s * 1.6, y - r() * s, s * .2, 0, 7); B.fill(); } };
    const house = (x, w, h, k) => {
      g(B, 200 + r() * 55); B.fillRect(x, base - h, w, h);
      g(D, 70); D.fillRect(x + w * .86, base - h, w * .14, h);
      if (k.teeth) { g(B, 235); for (let i = x; i < x + w - 6; i += 18) B.fillRect(i, base - h - 11, 10, 12); }
      if (k.roof) { g(D, 215); D.beginPath(); D.moveTo(x - 12, base - h); D.lineTo(x + w * .16, base - h - k.roof); D.lineTo(x + w * .84, base - h - k.roof); D.lineTo(x + w + 12, base - h); D.fill(); g(B, 255); B.beginPath(); B.moveTo(x - 12, base - h); B.lineTo(x + w * .16, base - h - k.roof); B.lineTo(x + w * .84, base - h - k.roof); B.lineTo(x + w + 12, base - h); B.fill(); }
      const fl = k.fl, fh = h / fl, n = Math.max(2, Math.round(w / 40));
      for (let f = 0; f < fl; f++) for (let i = 0; i < n; i++) {
        const ww = 15, wh = fh * .5, wx = x + (i + .5) * w / n - ww / 2, wy = base - h + f * fh + fh * .24;
        if (r() < .08) continue;
        g(D, 190 + r() * 60); k.arch || f === fl - 1 ? arch(D, wx, wy, ww, wh) : D.fillRect(wx, wy, ww, wh);
        g(D, 90); D.fillRect(wx - 3, wy + wh, ww + 6, 3);
        if (r() < .5) lamp(wx + 1, wy + 3, ww - 2, wh - 4);
      }
      if (k.ver) for (let f = 1; f < fl; f++) {
        const y = base - h + f * fh; g(D, 230); D.fillRect(x - 7, y - 3, w + 14, 5); g(D, 170); D.fillRect(x - 7, y - fh * .3, w + 14, 2);
        for (let i = x - 6; i < x + w + 6; i += 7) D.fillRect(i, y - fh * .3, 1.6, fh * .3);
        g(D, 215); for (let i = 0; i <= n; i++) D.fillRect(x - 6 + i * (w + 9) / n, y - fh, 3, fh);
      }
    };
    g(B, 170); B.fillRect(0, base - 8, 2048, 24); g(D, 150); D.fillRect(0, base + 6, 2048, 10);
    for (let x = 10; x < 260; x += 30 + r() * 30) tree(x, base - 6, 22 + r() * 26);
    house(120, 74, 60, { fl: 1, roof: 26 }); house(214, 96, 84, { fl: 2, roof: 28 }); tree(330, base - 4, 54);
    house(352, 120, 134, { fl: 2, teeth: 1 }); house(476, 92, 176, { fl: 3, arch: 1 });
    /* minaret */
    g(B, 250); B.fillRect(596, base - 300, 34, 300); B.fillRect(588, base - 246, 50, 12); B.fillRect(590, base - 302, 46, 10); B.beginPath(); B.moveTo(592, base - 302); B.quadraticCurveTo(613, base - 350, 613, base - 384); B.quadraticCurveTo(613, base - 350, 634, base - 302); B.fill();
    g(D, 80); D.fillRect(619, base - 300, 11, 300); g(D, 200); arch(D, 606, base - 288, 13, 34); D.fillRect(588, base - 236, 50, 4); lamp(607, base - 286, 11, 30, .95);
    house(560, 150, 128, { fl: 2, teeth: 1, arch: 1 }); house(716, 148, 214, { fl: 3, ver: 1, roof: 34 });
    tree(886, base - 2, 60); /* the ward: one lamp here never goes out */ house(872, 124, 186, { fl: 2, ver: 1, roof: 30 }); lamp(925, base - 162, 18, 48, 1);
    /* the old fort: thick wall and round towers */
    g(B, 235); B.fillRect(1000, base - 118, 300, 118); for (let i = 1000; i < 1296; i += 20) { B.fillRect(i, base - 134, 12, 18); }
    for (const x of [1004, 1262]) { g(B, 255); B.fillRect(x - 16, base - 164, 68, 164); for (let i = -16; i < 50; i += 17) B.fillRect(x + i, base - 180, 11, 18); g(D, 90); D.fillRect(x + 34, base - 164, 18, 164); g(D, 180); D.fillRect(x + 8, base - 126, 7, 24); }
    g(D, 235); arch(D, 1128, base - 74, 42, 74); lamp(1132, base - 60, 34, 58, .5); tree(1190, base - 110, 34); tree(1086, base - 112, 26);
    /* twin spires */
    house(1330, 128, 190, { fl: 2, arch: 1 });
    for (const x of [1326, 1418]) { g(B, 250); B.fillRect(x, base - 292, 44, 292); B.beginPath(); B.moveTo(x - 4, base - 292); B.lineTo(x + 22, base - 404); B.lineTo(x + 48, base - 292); B.fill(); g(D, 200); D.beginPath(); D.moveTo(x + 22, base - 404); D.lineTo(x + 48, base - 292); D.lineTo(x + 22, base - 292); D.fill(); arch(D, x + 14, base - 270, 15, 44); D.fillRect(x, base - 212, 44, 4); }
    
    house(1482, 268, 226, { fl: 3, ver: 1, roof: 40 }); 
    house(1752, 104, 150, { fl: 2, teeth: 1 }); tree(1868, base - 2, 66); house(1862, 130, 196, { fl: 3, arch: 1 }); house(1996, 80, 130, { fl: 2, roof: 26 });
    /* small boats pulled along the wall */
    for (let x = 420; x < 1980; x += 90 + r() * 170) { const w = 34 + r() * 40; g(D, 235); g(B, 255); for (const c of [B, D]) { c.beginPath(); c.moveTo(x, base + 6); c.quadraticCurveTo(x + w / 2, base + 26, x + w, base + 4); c.closePath(); c.fill(); } if (r() < .5) { D.fillRect(x + w * .45, base - 60 - r() * 40, 2.4, 100); } }
  });

  const palms = () => plate(1024, 1280, (P, L) => {
    const r = rng(41);
    const palm = (x0, y0, x1, y1, s) => {
      const cx = x0 + (x1 - x0) * .1, cy = y0 + (y1 - y0) * .62;
      const at = (t) => [(1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * cx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * cy + t * t * y1];
      for (let t = 0; t <= 1; t += .006) { const [x, y] = at(t); P.beginPath(); P.arc(x, y, s * (15 - 7 * t + (Math.floor(t * 60) % 2) * 1.6), 0, 7); P.fill(); }
      const fr = [-178, -160, -141, -120, -99, -76, -55, -36, -17, 2, 24, -198, -222];
      for (const deg of fr) {
        const a = (deg + (r() - .5) * 9) * Math.PI / 180, len = s * (330 + r() * 90), side = Math.cos(a), lift = Math.sin(a);
        const mx = x1 + side * len * .52, my = y1 + lift * len * .74 - s * 34, ex = x1 + side * len * 1.04, ey = y1 + lift * len * .50 + s * (118 + 120 * Math.abs(side));
        let px = x1, py = y1;
        for (let k = 1; k <= 40; k++) {
          const t = k / 40, x = (1 - t) * (1 - t) * x1 + 2 * t * (1 - t) * mx + t * t * ex, y = (1 - t) * (1 - t) * y1 + 2 * t * (1 - t) * my + t * t * ey, dx = x - px, dy = y - py, m = Math.hypot(dx, dy) || 1;
          P.lineWidth = s * 5.5 * (1.12 - t); P.beginPath(); P.moveTo(px, py); P.lineTo(x, y); P.stroke();
          if (k > 5) for (const q of [-1, 1]) {
            if (r() < .10) continue;
            const ll = s * 74 * Math.pow(Math.sin(Math.PI * Math.min(1, t * .80 + .17)), .8) * (.7 + r() * .45);
            const lx = x + (dx / m) * ll * .74 - (dy / m) * ll * .50 * q, ly = y + (dy / m) * ll * .74 + (dx / m) * ll * .50 * q + ll * .30;
            P.lineWidth = s * (4.6 - 2.2 * t); P.beginPath(); P.moveTo(x, y); P.quadraticCurveTo((x + lx) / 2, (y + ly) / 2 - ll * .06, lx, ly); P.stroke();
          }
          px = x; py = y;
        }
      }
      for (let i = 0; i < 6; i++) { P.beginPath(); P.arc(x1 + (r() - .5) * 46 * s, y1 + 14 * s + r() * 24 * s, 13 * s, 0, 7); P.fill(); }
    };
    palm(900, 1290, 560, 420, 1); palm(985, 1290, 905, 700, .62);
  });

  const dhow = () => plate(1024, 1024, (H, S, K) => {
    /* H hull and spars, S sail, K shade on the sail */
    S.beginPath(); S.moveTo(232, 742); S.quadraticCurveTo(330, 360, 706, 74); S.quadraticCurveTo(856, 400, 742, 748); S.quadraticCurveTo(500, 690, 232, 742); S.fill();
    K.beginPath(); K.moveTo(706, 74); K.quadraticCurveTo(856, 400, 742, 748); K.quadraticCurveTo(690, 730, 640, 722); K.quadraticCurveTo(742, 420, 706, 74); K.fill();
    K.lineWidth = 3; K.strokeStyle = '#777'; for (let i = 1; i < 7; i++) { const t = i / 7; K.beginPath(); K.moveTo(706 - 474 * t * .98, 74 + 668 * Math.pow(t, .86)); K.quadraticCurveTo(600 - 180 * t, 470 + 160 * t, 742 - 510 * t * .92, 748 - 40 * Math.sin(t * 3.1)); K.stroke(); }
    H.lineWidth = 13; H.beginPath(); H.moveTo(206, 772); H.quadraticCurveTo(330, 350, 730, 40); H.stroke();
    H.lineWidth = 16; H.beginPath(); H.moveTo(470, 830); H.lineTo(520, 236); H.stroke();
    H.lineWidth = 3; H.beginPath(); H.moveTo(520, 240); H.lineTo(880, 800); H.moveTo(742, 748); H.lineTo(850, 806); H.stroke();
    H.beginPath(); H.moveTo(112, 756); H.quadraticCurveTo(190, 826, 500, 832); H.quadraticCurveTo(800, 830, 932, 738); H.quadraticCurveTo(914, 868, 846, 918); H.quadraticCurveTo(520, 958, 250, 916); H.quadraticCurveTo(158, 858, 112, 756); H.fill();
    for (const [x, y] of [[800, 762], [842, 752], [330, 790]]) { H.beginPath(); H.arc(x, y - 46, 12, 0, 7); H.fill(); H.beginPath(); H.moveTo(x - 17, y + 50); H.quadraticCurveTo(x - 19, y - 32, x, y - 34); H.quadraticCurveTo(x + 19, y - 32, x + 17, y + 50); H.fill(); }
    K.strokeStyle = '#fff'; K.lineWidth = 7; K.beginPath(); K.moveTo(140, 796); K.quadraticCurveTo(300, 862, 520, 862); K.quadraticCurveTo(780, 860, 912, 790); K.stroke();
  });

  const VS = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
  const FS = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform vec2 uR; uniform float uT,uSun,uSunX,uMoon,uMoonX,uPhase,uTide,uHour,uWet,uWind,uLean,uFrame;
uniform float uInk,uRise; uniform vec4 uTown,uPalm; uniform vec3 uD1,uD2;
uniform sampler2D tN,tTown,tPalm,tDhow;
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return texture(tN,(i+f+.5)/256.).r; }
float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
float fb3(vec2 p){ float a=.55,s=0.; for(int i=0;i<3;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; a*=.5; } return s; }
/* pigment is transparent: every glaze multiplies the light that comes back from the paper */
vec3 lay(vec3 c, vec3 pig, float d){ return c*pow(pig, vec3(max(d,0.))); }
/* a wash: soft body, and the dark line where the water dried */
vec2 wash(float d, float s){ float m=smoothstep(s,-s,d); return vec2(m, m*exp(-abs(d+s*.6)/(s*2.6))); }
vec3 tri(vec3 n3, vec3 g3, vec3 d3, float ng, float gd, float dy){ return n3*ng+g3*gd+d3*dy; }
void main(){
  float asp=uR.x/uR.y; vec2 q=vec2((uv.x-.5)*asp, uv.y);
  float t=uT;
  float wob=fb3(q*7.)-.44; vec2 w=vec2(wob, fb3(q*7.+31.)-.44);
  float grain=fb3(q*uR.y*.16)*.6+n(q*uR.y*.42)*.4;
  float pool=fb(q*2.3+4.);
  float dy=smoothstep(.02,.42,uSun), ng=smoothstep(.02,-.24,uSun), gd=max(0.,1.-dy-ng);
  float deep=smoothstep(-.02,-.13,uSun)*(1.-ng);
  float hz=.385+w.y*.004;
  vec3 paper=vec3(.985,.978,.957)-grain*.028;
  vec3 c=paper;

  /* sky: four overlapping glazes, not a gradient */
  float v=(q.y-hz)/(1.-hz);
  vec3 zen=tri(vec3(.085,.115,.31),mix(vec3(.47,.55,.82),vec3(.24,.24,.54),deep),vec3(.27,.58,.88),ng,gd,dy);
  vec3 mid=tri(vec3(.17,.21,.45),mix(vec3(.95,.62,.62),vec3(.66,.38,.56),deep),vec3(.54,.80,.94),ng,gd,dy);
  vec3 low=tri(vec3(.33,.38,.60),mix(vec3(1.,.72,.36),vec3(.97,.50,.36),deep),vec3(.88,.955,.94),ng,gd,dy);
  float sky=step(hz,q.y);
  float cl=fb(vec2(q.x*1.9-t*.006*uWind,q.y*3.9)+vec2(3.1,uHour*.05)), cu=fb(vec2(q.x*1.9-t*.006*uWind,(q.y+.030)*3.9)+vec2(3.1,uHour*.05));
  float band=smoothstep(.0,.16,v)*smoothstep(.82,.30,v);
  float cloud=smoothstep(.505,.565,cl+band*.09-.03)*band;
  float cin=smoothstep(.0,.11,cu-cl+.015)*cloud;
  float thin=1.-cloud*mix(.96,.62,ng);
  if(q.y>hz-.01){
    vec2 a=wash(.02-v+wob*.05,.05), b=wash(.20-v+w.y*.22,.07), d=wash(.46-v+wob*.34,.09), e=wash(.74-v+w.y*.4,.12);
    float k=.82+.5*(pool-.45);
    c=lay(c,low,(.95+.15*a.y)*k*mix(thin,1.,.35)*(1.-.90*b.x*smoothstep(.12,.46,v)));
    c=lay(c,mid,(b.x*.92+b.y*.06)*k*thin*(1.-.86*d.x*smoothstep(.36,.80,v)));
    c=lay(c,zen,(d.x*.50+d.y*.04+e.x*.46+e.y*.04)*k*thin);
    /* blooms, where a wet brush touched drying paint */
    float bl=fb(q*3.1+19.); c=lay(c,mix(zen,mid,.4),(smoothstep(.055,.0,abs(bl-.60))*.10+smoothstep(.40,.70,bl)*.16)*thin*b.x);
    vec3 under=tri(vec3(.30,.34,.55),mix(vec3(.86,.52,.50),vec3(.48,.34,.52),deep),vec3(.70,.77,.88),ng,gd,dy);
    c=lay(c,under,cin*(.80+.5*(pool-.45))+cloud*.05);
  }
  float vq=smoothstep(.30,-.45,q.x/(asp*.5))*smoothstep(.0,.16,v); c=mix(c,mix(c,paper,.26),vq*(1.-uInk)); c=lay(c,mix(zen,mid,.25),vq*uInk*(.85*(1.-ng)+cloud*.9));
  /* sun and moon are bare paper, with colour let in while it was wet */
  vec2 sp=vec2(uSunX,.385+uSun*.70*uRise); float sd=length((q-sp)*vec2(1.,1.02))+w.x*.010;
  float up=smoothstep(-.12,.03,uSun);
  if(q.y>hz){
    vec3 warm=mix(vec3(1.,.55,.20),vec3(1.,.88,.52),dy);
    c=mix(c,paper*vec3(1.,.985,.93),up*exp(-sd*sd/(.012+.03*dy))*.62);
    c=lay(c,warm,up*(1.-dy*.6)*exp(-sd*5.5)*.85);
    float disc=smoothstep(.043,.038,sd); c=mix(c,mix(vec3(.985,.36,.16),vec3(1.,.97,.84),dy),disc*up);
    c=lay(c,vec3(.93,.35,.15),up*smoothstep(.006,.0,abs(sd-.040))*.35*(1.-dy*.7));
    vec2 mp=vec2(uMoonX,.385+uMoon*.52*uRise); vec2 mq=(q-mp)/.036; float md=length(mq)+w.x*.16;
    float mv=smoothstep(-.02,.08,uMoon)*(1.-dy*.72);
    c=mix(c,vec3(.80,.86,.98),mv*exp(-md*.62)*.34*(ng+gd*.4));
    float ex=sqrt(max(0.,1.-mq.y*mq.y)), term=cos(uPhase*6.2831853)*ex;
    float litm=uPhase<.5?smoothstep(-.09,.09,mq.x-term):smoothstep(.09,-.09,mq.x+term);
    c=mix(c,vec3(1.,.985,.93)-fb3(mq*1.7+2.)*.16,smoothstep(1.04,.94,md)*mv*max(litm,.09));
    /* stars are white paint flicked from a brush */
    float stq=0.; for(int i=0;i<2;i++){ float S=i==0?26.:58.; vec2 g=q*S+float(i)*9.7, id=floor(g); float h1=texture(tN,(id+.5)/256.).g; vec2 of=.5+.62*(texture(tN,(id+9.5)/256.).ba-.5); float rr=(i==0?.10:.12)*(.35+h1*.9); stq+=step(i==0?.80:.74,h1)*smoothstep(rr,rr*.45,length(fract(g)-of))*(.72+.28*sin(t*(1.+h1*2.)+h1*50.)); }
    c=mix(c,vec3(1.,.985,.93),clamp(stq,0.,1.)*ng*(1.-cloud*.95)*smoothstep(.04,.30,v));
  }

  /* far shore */
  float isl=q.y-hz-.013*smoothstep(.0,.5,fb3(vec2(q.x*4.+8.,2.)))*smoothstep(.05,-.30,q.x)-.002;
  if(q.y>hz) c=lay(c,tri(vec3(.12,.17,.34),vec3(.46,.38,.55),vec3(.50,.68,.74),ng,gd,dy),wash(isl,.0022).x*.8);

  /* the town */
  vec2 tu=vec2((q.x-uTown.x)/uTown.z,(q.y-hz+uTown.w*.125)/uTown.w)+w*.0034+vec2(n(q*160.)-.5,n(q*150.+9.)-.5)*.0011;
  vec3 T=vec3(0.),Tb=vec3(0.); if(tu.x>0.&&tu.x<1.&&tu.y>0.&&tu.y<1.){ T=texture(tTown,vec2(tu.x,1.-tu.y)).rgb; Tb=textureLod(tTown,vec2(tu.x,1.-tu.y),3.2).rgb; }
  float bodym=smoothstep(.28,.55,T.r);
  c=mix(c,mix(c,paper,mix(.86,.22,ng)),bodym);
  vec3 wall=tri(vec3(.15,.18,.38),mix(vec3(.96,.70,.55),vec3(.56,.40,.52),deep),vec3(.965,.885,.775),ng,gd,dy);
  c=lay(c,wall,bodym*(.35+.62*T.r+1.9*(fb3(q*9.+3.)-.44)+.55*max(0.,T.r-Tb.r)+.35*smoothstep(.10,.0,q.y-hz)));
  vec3 ink=tri(vec3(.10,.12,.27),mix(vec3(.46,.28,.40),vec3(.28,.20,.36),deep),vec3(.42,.36,.44),ng,gd,dy);
  c=lay(c,ink,T.g*(.55+1.3*(fb3(q*22.)-.30))*smoothstep(.2,.5,T.r+T.g));
  float green=smoothstep(.40,.60,T.g)*(1.-smoothstep(.55,.75,T.r))*dy; c=lay(c,vec3(.62,.86,.55),green*.9);
  float hr=uHour<12.?uHour+24.:uHour; float keep=mix(.0,.965,smoothstep(20.6,25.2,hr)); float dusk=smoothstep(.02,-.10,uSun);
  float lm=smoothstep(keep-.02,keep+.02,T.b)*step(.06,T.b)*dusk; float glow=textureLod(tTown,vec2(tu.x,1.-tu.y),4.6).b*dusk*step(0.,tu.y)*step(tu.x,1.)*step(0.,tu.x)*step(tu.y,1.);
  c=mix(c,vec3(1.,.80,.40),lm*.95); c+=vec3(1.,.58,.20)*glow*.42*(1.-keep*.62);

  /* the sea, laid in with a flat brush */
  float shore=mix(.255,.105,uTide*.5+.5)+.030*sin(q.x*2.3+.6)+.016*(fb3(vec2(q.x*5.,3.))-.4)+.0035*sin(t*.55+q.x*3.);
  float z=clamp((hz-q.y)/(hz-.02),0.,1.), y0=hz-q.y;
  float sea=step(q.y,hz)*smoothstep(-.0035,.0035,q.y-shore);
  if(q.y<hz){
    vec3 far=tri(vec3(.10,.16,.34),mix(vec3(.55,.42,.57),vec3(.30,.27,.47),deep),vec3(.16,.50,.66),ng,gd,dy);
    vec3 near=tri(vec3(.16,.26,.44),mix(vec3(.90,.62,.52),vec3(.50,.40,.54),deep),vec3(.46,.85,.80),ng,gd,dy);
    float per=1./(y0+.030);
    float st=fb3(vec2(q.x*(2.+per*.42)+t*.02*uWind,per*2.1-t*.10)), sf=fb3(vec2(q.x*(6.+per*1.5)-t*.05,per*5.2+t*.22));
    float shallow=smoothstep(.0,.13,q.y-shore);
    vec3 s=paper;
    s=lay(s,near,(.88+.5*(pool-.45))*mix(.35,1.,shallow));
    s=lay(s,far,smoothstep(.95,.10,z+wob*.22)*(.92+.3*(st-.5)));
    s=lay(s,far,smoothstep(.50,.60,st)*.30*shallow+smoothstep(.585,.61,sf)*.26*shallow);
    float gx=exp(-pow((q.x-uSunX)/(.045+.34*y0),2.))*up*(1.-dy*.55), mx=exp(-pow((q.x-uMoonX)/(.030+.24*y0),2.))*smoothstep(0.,.1,uMoon)*(ng+.3*gd)*.85*(1.-abs(uPhase-.5)*1.3);
    float dry=smoothstep(.62,.70,sf+.16*n(vec2(q.x*70.,per*22.))-.05+.24*max(gx,mx)+.03*dy);
    vec3 spark=mix(mix(vec3(1.,.80,.50),vec3(1.,.985,.94),dy),vec3(.93,.95,1.),ng);
    s=mix(s,spark,dry*(.22+.72*max(gx,mx)+.14*dy));
    /* what stands on the shore stands in the water too */
    vec2 ru=vec2((q.x-uTown.x)/uTown.z+(sf-.45)*.018,(y0*1.15+uTown.w*.125)/uTown.w);
    if(ru.x>0.&&ru.x<1.&&ru.y<1.){ vec3 rf=textureLod(tTown,vec2(ru.x,1.-ru.y),2.).rgb; float fade=exp(-y0*9.); s=lay(s,ink,rf.r*.36*fade); float rl=smoothstep(keep-.05,keep+.05,textureLod(tTown,vec2(ru.x,1.-ru.y),2.4).b*1.5)*dusk; s=mix(s,vec3(1.,.74,.36),rl*step(.05,rf.b)*.62*fade*(.35+smoothstep(.45,.6,sf))); }
    c=mix(c,s,sea);
    /* sand: dry, then the dark wet edge the tide has just left */
    vec3 sand=tri(vec3(.24,.27,.44),mix(vec3(.90,.66,.52),vec3(.50,.39,.50),deep),vec3(.955,.865,.695),ng,gd,dy);
    float bd=shore-q.y; float beach=1.-smoothstep(-.0035,.0035,q.y-shore);
    vec3 b=lay(paper,sand,.70+.9*(pool-.42)+.10*grain); b=lay(b,sand*.9,smoothstep(.055,.0,bd+wob*.03)*.95);
    b=lay(b,sand*.86,smoothstep(.50,.66,fb3(vec2(q.x*5.+q.y*9.,q.y*34.)))*.42+smoothstep(.56,.72,fb3(vec2(q.x*2.4,q.y*12.+5.)))*.35);
    vec2 sg=q*vec2(58.,92.), si=floor(sg); vec4 sh4=texture(tN,(si+77.5)/256.); b=lay(b,ink,step(.90,sh4.r)*smoothstep(.02,-.04,length((fract(sg)-.3-.4*sh4.gb)*vec2(1.,1.3))-.04-.12*sh4.a)*.75);
    c=mix(c,b,beach);
    c=mix(c,vec3(.995,.99,.97),smoothstep(.0055,.0,abs(q.y-shore-.004-.003*sin(q.x*40.+t)))*smoothstep(.35,.6,n(vec2(q.x*26.,t*.2)))*mix(.95,.45,ng));
  }

  /* dhows: the sail is masked paper */
  for(int i=0;i<2;i++){
    vec3 D=i==0?uD2:uD1; float bob=sin(t*.7+float(i)*2.)*.004; float an=sin(t*.5+float(i))*.018;
    vec2 u=(q-vec2(D.x,D.y+bob*D.z))/D.z; u=mat2(cos(an),-sin(an),sin(an),cos(an))*u; u.x*=uWind;
    vec2 s=u+vec2(.5,.085)+w*.004*(i==1?1.:2.);
    if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.){
      vec3 k=texture(tDhow,vec2(s.x,1.-s.y)).rgb, kb=textureLod(tDhow,vec2(s.x,1.-s.y),3.).rgb; float sl=smoothstep(.35,.6,k.g), hl=smoothstep(.35,.6,k.r);
      vec3 cloth=lay(paper,tri(vec3(.36,.40,.62),mix(vec3(.99,.80,.62),vec3(.70,.55,.62),deep),vec3(.985,.95,.87),ng,gd,dy),.8+.5*(pool-.45));
      cloth=lay(cloth,tri(vec3(.25,.28,.50),vec3(.80,.52,.50),vec3(.78,.74,.74),ng,gd,dy),mix(k.b,kb.b,.75)*.62*(.6+.9*pool)+(1.-kb.g)*.62*sl);
      c=mix(c,cloth,sl); vec3 wd=tri(vec3(.10,.10,.20),mix(vec3(.36,.18,.20),vec3(.20,.12,.22),deep),vec3(.40,.23,.17),ng,gd,dy);
      c=mix(c,lay(paper,wd,1.05+.6*(pool-.4)+.35*(1.-kb.r)-.45*k.b),hl);
    }
    vec2 m=vec2(u.x,-u.y*1.25)+vec2(.5,.085)+vec2((fb3(vec2(q.x*14.,q.y*90.-t*.8))-.45)*.16,0.);
    if(m.x>0.&&m.x<1.&&m.y>0.1&&m.y<1.&&u.y<-.0){ vec3 k=textureLod(tDhow,vec2(m.x,1.-m.y),2.6).rgb; float f=exp(m.y*-2.4)*sea; c=lay(c,ink,k.r*1.1*f); c=mix(c,paper*tri(vec3(.4,.45,.65),vec3(1.,.82,.66),vec3(1.),ng,gd,dy),k.g*.38*f*smoothstep(.40,.55,fb3(vec2(q.x*9.,q.y*110.+t)))); }
  }

  /* palms, last, with the wettest brush */
  vec2 pu=vec2((q.x-uPalm.x)/uPalm.z,(q.y-uPalm.y)/uPalm.w); float hgt=clamp(pu.y,0.,1.);
  pu+=vec2(sin(t*.8+pu.y*3.+pu.x*2.)*.0075*hgt*hgt+sin(t*2.1+pu.x*18.)*.0014*hgt,sin(t*1.1+pu.x*9.)*.0028*hgt)+w*.004;
  if(pu.x>0.&&pu.x<1.&&pu.y>0.&&pu.y<1.){
    float P=texture(tPalm,vec2(pu.x,1.-pu.y)).r, Pb=textureLod(tPalm,vec2(pu.x,1.-pu.y),3.4).r; float pm=smoothstep(.25,.62,P);
    vec3 leaf=tri(vec3(.045,.06,.15),mix(vec3(.25,.16,.25),vec3(.13,.10,.22),deep),mix(vec3(.12,.34,.27),vec3(.38,.50,.20),smoothstep(.35,.62,pool)),ng,gd,dy);
    c=lay(c,leaf,pm*(.78+1.0*(fb3(pu*9.)-.42)+.45*(1.-Pb)));
  }

  /* the paper drinks: pigment settles in its valleys */
  float lum=dot(c,vec3(.33)); c*=1.-(grain-.45)*.20*(1.-lum*.45);
  /* the painting stops before the sheet does */
  vec2 m=vec2(min(uv.x,1.-uv.x)*asp,min(uv.y,1.-uv.y)); float edge=min(m.x,m.y+(uv.y<.5?0.:.0));
  float rag=(fb(q*3.6+50.)-.46)*.050+(fb3(q*26.)-.44)*.012;
  float ed=uFrame+rag-edge; vec2 ew=wash(ed,.0016);
  float r0=length((q-vec2(uSunX*.4,.55))*vec2(.8,1.))+(fb(q*2.6+80.)-.45)*.75; float rv=uWet*2.1-r0; float wet=smoothstep(.0,.05,rv);
  c=lay(c,c,exp(-max(rv,0.)*16.)*.9*wet*(1.-smoothstep(.9,1.,uWet)));
  c=lay(c,mix(c,vec3(.5),.1),ew.y*.55);
  float splat=0.; for(int i=0;i<2;i++){ vec2 g=q*(i==0?13.:29.)+3.7, id=floor(g); vec4 h=texture(tN,(id+33.5)/256.); splat+=step(.86,h.r)*smoothstep(.02,-.02,length(fract(g)-.3-.4*h.gb)-.05-.13*h.a); }
  vec3 out3=mix(paper,c,ew.x*wet); out3=mix(out3,lay(paper,mix(zen,low,.35),.7),clamp(splat,0.,1.)*(1.-ew.x)*smoothstep(.0,.02,edge)*wet*.75);
  o=vec4(out3,1.);
}`;

  function start(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!gl) return null;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P);
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P));
    gl.useProgram(P); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(P, 'p'), 2, gl.FLOAT, false, 0, 0);
    const U = {}; const u = (n) => U[n] ??= gl.getUniformLocation(P, n);
    const tex = (i, name, d, wrap) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, d.w, d.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d.data); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); if (wrap === gl.REPEAT) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); else { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } gl.uniform1i(u(name), i); };
    const r = rng(9), nd = new Uint8Array(256 * 256 * 4); for (let i = 0; i < nd.length; i++) nd[i] = r() * 256;
    tex(0, 'tN', { w: 256, h: 256, data: nd }, gl.REPEAT); tex(1, 'tTown', town(), gl.CLAMP_TO_EDGE); tex(2, 'tPalm', palms(), gl.CLAMP_TO_EDGE); tex(3, 'tDhow', dhow(), gl.CLAMP_TO_EDGE);
    let scale = 1;
    const S = {
      gl, resize(w, h, dpr) { const k = Math.min(dpr, 1.5) * scale; canvas.width = Math.max(2, Math.round(w * k)); canvas.height = Math.max(2, Math.round(h * k)); gl.viewport(0, 0, canvas.width, canvas.height); },
      slower() { scale = Math.max(.42, scale * .78); return scale; },
      draw(ms, sec, wet, wind, ink = 0) {
        const k = sky(ms), W = canvas.width, H = canvas.height, a = W / H, tall = a < .8, half = a / 2;
        const f = (n, v) => gl.uniform1f(u(n), v);
        gl.uniform2f(u('uR'), W, H); f('uT', sec); f('uSun', k.sun.alt); f('uSunX', half * (tall ? .24 + .52 * Math.sin(k.sun.H) : .60 * Math.sin(k.sun.H))); f('uMoon', k.moon.alt); f('uMoonX', half * (.42 + .40 * Math.sin(k.moon.H)));
        f('uPhase', k.phase); f('uTide', Math.max(-1, Math.min(1, k.tide))); f('uHour', ((ms / 36e5 + 3) % 24 + 24) % 24); f('uWet', wet); f('uInk', ink); f('uRise', tall ? .46 : 1); f('uWind', wind); f('uFrame', tall ? .012 : .020);
        const tw = tall ? 1.02 : Math.max(1.02, a * .72); gl.uniform4f(u('uTown'), tall ? -half - .115 : half - tw + .03, 0, tw, tw * .3125);
        const ph = tall ? .56 : .92, pw = ph * .8; gl.uniform4f(u('uPalm'), half - pw + (tall ? .15 : .16), -.03, pw, ph);
        const dr = ((sec * .0016) % 1); gl.uniform3f(u('uD1'), (tall ? -.02 : .06) + Math.sin(dr * 6.28) * .03 * wind, tall ? .285 : .238, tall ? .25 : .35); gl.uniform3f(u('uD2'), (tall ? .13 : half * .42) + Math.cos(dr * 6.28) * .05, .368, tall ? .072 : .088);
        gl.drawArrays(gl.TRIANGLES, 0, 3); return k;
      }
    };
    return S;
  }
  return { sky, start };
})();
