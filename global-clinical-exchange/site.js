(() => {
  const $ = (i) => document.getElementById(i), all = (q) => [...document.querySelectorAll(q)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const NS = 'http://www.w3.org/2000/svg';
  const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

  /* ---- hand made edges: torn paper, blots, brush strokes, pencil frames ---- */
  const svg = (vb, inner, cls) => { const e = document.createElementNS(NS, 'svg'); e.setAttribute('viewBox', vb); e.setAttribute('aria-hidden', 'true'); if (cls) e.setAttribute('class', cls); e.setAttribute('preserveAspectRatio', 'none'); e.innerHTML = inner; return e; };
  all('.sheet').forEach((sec, k) => {
    for (const side of ['t', 'b']) {
      if (side === 'b' && sec.id === 'none') continue;
      const r = rnd(91 + k * 17 + (side === 'b' ? 7 : 0)); let y = 24, d = '', e = '';
      for (let x = 0; x <= 1440; x += 9) { y += (r() - .5) * 7 + (23 - y) * .09; const Y = side === 't' ? y : 46 - y; d += `${x ? 'L' : 'M'}${x} ${Y.toFixed(1)}`; }
      e = d + (side === 't' ? 'L1440 46L0 46Z' : 'L1440 0L0 0Z');
      sec.append(svg('0 0 1440 46', `<path d="${e}" fill="#e9e2d0" transform="translate(0 ${side === 't' ? -5 : 5})"/><path d="${e}" fill="#fbf9f3"/>`, 'rip ' + side));
    }
  });
  const ring = (cx, cy, rx, ry, rough, seed, n = 46) => { const r = rnd(seed), a = [r() * 6, r() * 6, r() * 6]; const p = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, k = 1 + rough * (Math.sin(t * 2 + a[0]) * .5 + Math.sin(t * 3 + a[1]) * .4 + Math.sin(t * 5 + a[2]) * .22 + (r() - .5) * .3); p.push([cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k]); } let d = ''; p.forEach((q, i) => { const m = p[(i + 1) % n]; const mid = [(q[0] + m[0]) / 2, (q[1] + m[1]) / 2]; d += i ? `Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${mid[0].toFixed(1)} ${mid[1].toFixed(1)}` : `M${mid[0].toFixed(1)} ${mid[1].toFixed(1)}`; }); return d + 'Z'; };
  const sheetOf = (w, h, seed) => { const r = rnd(seed), p = [], j = () => (r() - .5) * 5; for (let x = 0; x < w; x += 14) p.push([x, j()]); for (let y = 0; y < h; y += 14) p.push([w + j() * .6, y]); for (let x = w; x > 0; x -= 14) p.push([x, h + j()]); for (let y = h; y > 0; y -= 14) p.push([j() * .6, y]); return 'M' + p.map((q) => q.map((n) => n.toFixed(1)).join(' ')).join('L') + 'Z'; };
  all('[data-c]').forEach((b) => { const c = b.dataset.c, s = +b.dataset.s; b.prepend(svg('0 0 250 200', `<g filter="url(#wet)"><path d="${ring(125, 100, 108, 82, .13, s)}" fill="${c}" opacity=".86"/><path d="${ring(118, 108, 92, 66, .2, s + 4)}" fill="${c}" opacity=".5"/><path d="${ring(125, 100, 108, 82, .13, s)}" fill="none" stroke="${c}" stroke-width="3" opacity=".75"/><path d="${ring(228, 32, 7, 7, .2, s + 9, 14)}${ring(20, 176, 5, 5, .2, s + 12, 14)}" fill="${c}" opacity=".7"/></g>`)); });
  document.body.append(svg('0 0 1 1', '<filter id="wet" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="4" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="13" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="5" seed="9"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.1 0 0 0 .50"/><feComposite in="d" operator="in"/></filter>', 'defs'));
  all('.go').forEach((b) => b.prepend(svg('0 0 300 80', `<path d="M8 22Q60 8 150 11T291 14Q298 24 290 33Q299 42 292 52Q296 62 284 68Q190 76 120 71T14 70Q3 62 9 51Q1 40 8 22Z" fill="#b4252c"/><path d="M14 60Q120 70 286 58M20 25Q140 15 280 22" stroke="#8c1720" stroke-width="3" fill="none" opacity=".5"/>`)));
  all('[data-frame]').forEach((f) => { const r = rnd(+f.dataset.frame * 31), j = () => (r() * 1.6 - .8).toFixed(2); let d = ''; for (let i = 0; i < 2; i++) d += `M${j()} ${j()}L${100 + +j()} ${j()}M${100 + +j()} ${j()}L${100 + +j()} ${100 + +j()}M${100 + +j()} ${100 + +j()}L${j()} ${100 + +j()}M${j()} ${100 + +j()}L${j()} ${j()}`; f.append(svg('0 0 100 100', `<path d="${d}" fill="none" stroke="#4a4f70" stroke-width="1.6" vector-effect="non-scaling-stroke" opacity=".75"/>`)); });
  $('letter').before(svg('0 0 400 300', `<path d="${sheetOf(400, 300, 5)}" fill="#e6dfcc" transform="translate(3 4)"/><path d="${sheetOf(400, 300, 5)}" fill="#fffefa"/>`));
  const lb = $('letter').previousSibling; lb.setAttribute('style', 'position:absolute;inset:0;width:100%;z-index:-1;overflow:visible'); const fit = () => { lb.style.height = $('letter').offsetHeight + 'px'; };

  /* ---- the plan, the dates and the letter ---- */
  const M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const DOCS = { 'medical student': 'a letter from your university, a passport copy and your vaccination record', 'nursing or midwifery student': 'a letter from your school, a passport copy and your vaccination record', 'qualified doctor': 'your degree, your registration and good standing certificates, your CV and a passport copy', 'qualified nurse or midwife': 'your certificate, your registration and good standing papers, your CV and a passport copy', 'health worker in another field': 'proof of your training, a passport copy and your vaccination record' };
  const ids = ['who', 'city', 'month', 'weeks', 'g1', 'g2', 'g3', 'nm', 'q'];
  const text = () => { const v = Object.fromEntries(ids.map((i) => [i, $(i).value.trim()])), g = [v.g1, v.g2, v.g3].filter(Boolean); return `Hello ${{ Zanzibar: 'Dr. Hamid', 'Dar es Salaam': 'Dr. Ally' }[v.city] || 'Dr. Hamid and Dr. Ally'},\n\n${v.nm ? `My name is ${v.nm}. ` : ''}I am a ${v.who}. I want to train in ${v.city}, arrive in ${v.month} and stay for ${v.weeks}.\n${g.length ? `\nWhen I fly home, I will be able to:\n${g.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n` : ''}${v.q ? `\nMy question: ${v.q}\n` : ''}\nI understand that you are still setting up.`; };
  const REG = { 'qualified doctor': { Zanzibar: 'Zanzibar Medical Council', 'Dar es Salaam': 'Medical Council of Tanganyika' }, 'qualified nurse or midwife': { Zanzibar: 'Zanzibar Nurses and Midwives Council', 'Dar es Salaam': 'Tanzania Nursing and Midwifery Council' } };
  const isl = () => $('city').value !== 'Dar es Salaam', dar = () => $('city').value !== 'Zanzibar';
  const reg = () => { const k = REG[$('who').value], c = k && [isl() && k.Zanzibar, dar() && k['Dar es Salaam']].filter(Boolean).join(' and the '), w = $('weeks').value; $('reg').hidden = !c; $('reg').textContent = c ? `You must register with the ${c} before you treat anyone here. ${/two|three/.test(w) ? `With ${w}, that has to be finished before you fly, so write early.` : 'Start it with the papers, before you buy the flight.'}` : ''; };
  /* ---- what others will charge: visa, government insurance and hospital, for the weeks in the plan ---- */
  const WK = { 'two weeks': 2, 'three weeks': 3, 'four weeks': 4, 'six weeks': 6, 'eight weeks': 8, 'twelve weeks': 12 }, VISA = 50, COVER = 44;
  const FEE = { Zanzibar: [0, 100, 'About $100 a week in Zanzibar’s public hospitals'], 'Dar es Salaam': [125, 90, 'About $125 once and $90 a week, as listed for the national hospital'], 'Zanzibar and Dar es Salaam': [125, 95, 'If you spend half of the weeks in each city'] };
  const cost = () => { const w = WK[$('weeks').value], pro = !/student/.test($('who').value); $('cw').textContent = $('weeks').value; const [once, week, how] = FEE[$('city').value], ward = once + week * w; $('chn').textContent = how; $('cp').textContent = $('city').value; $('ch').textContent = '$' + ward.toLocaleString('en-US'); $('cv').textContent = (pro ? 'from ' : '') + '$' + VISA; $('cvt').textContent = pro ? 'The kind depends on your work here, so ask us first' : 'Student visa, for training of up to 90 days'; $('cc').hidden = !REG[$('who').value]; $('ct').textContent = (pro ? 'from $' : 'about $') + (VISA + COVER + ward).toLocaleString('en-US'); };
  const plan = () => { reg(); const m = $('month').selectedIndex; for (const b of [8, 7, 6, 0]) $('m' + b).textContent = M[(m - b + 12) % 12]; $('docs').textContent = DOCS[$('who').value]; cost(); $('letter').textContent = text(); reach(); for (const i of ['g1', 'g2', 'g3']) { $(i).style.height = 'auto'; $(i).style.height = $(i).scrollHeight + 'px'; } $('copy').querySelector('span').textContent = 'Copy my letter'; fit(); };
  ids.forEach((i) => $(i).addEventListener('input', plan)); addEventListener('resize', plan); document.fonts?.ready.then(plan);
  /* ---- the letter goes to the doctor who hosts that city ---- */
  const HOST = { zanzibar: 'Dr. Hamid Idrisa', dar: 'Dr. Ally Said' };
  const reach = () => { const to = $('to'), d = to.dataset, here = [isl() && 'zanzibar', dar() && 'dar'].filter(Boolean); to.textContent = '';
    const add = (name, href) => { const e = document.createElement('a'); e.textContent = name; e.href = href; e.rel = 'noopener'; e.style.cssText = 'display:block;font-weight:800;padding:8px 0'; to.append(e); };
    for (const k of here) { const wa = d[k + 'Wa'], mail = d[k + 'Mail'];
      if (wa) add(`Send it to ${HOST[k]} on WhatsApp`, `https://wa.me/${wa}?text=${encodeURIComponent(text())}`);
      if (mail) add(`Send it to ${HOST[k]} by email`, `mailto:${mail}?subject=${encodeURIComponent('My training plan for ' + $('city').value)}&body=${encodeURIComponent(text())}`); }
    $('reads').textContent = here.length > 1 ? 'The two doctors who host you read it themselves' : `${HOST[here[0]]} reads it himself`; };
  for (const [id, city] of [['askhamid', 'Zanzibar'], ['askally', 'Dar es Salaam']]) $(id).addEventListener('click', (e) => { e.preventDefault(); $('city').value = city; plan(); $('write').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); $('q').focus({ preventScroll: true }); });
  $('copy').addEventListener('click', async () => { const l = $('copy').querySelector('span'); try { await navigator.clipboard.writeText(text()); l.textContent = 'Copied'; } catch { const s = getSelection(), r = document.createRange(); r.selectNodeContents($('letter')); s.removeAllRanges(); s.addRange(r); l.textContent = 'Selected, now copy it'; } });

  /* ---- one page to print and sign. A page shown inside another site may not print, so there the button stays away ---- */
  if (window.top === window) { $('print').hidden = false; $('print').addEventListener('click', () => {
    const e = (t, x, c) => { const n = document.createElement(t); if (x) n.textContent = x; (c || []).forEach((k) => n.append(k)); return n; }, v = (i) => $(i).value.trim(), P = $('paper'); P.textContent = '';
    const row = (a, b) => e('tr', '', [e('td', a), e('td', b)]);
    P.append(e('small', 'Global Clinical Exchange, Tanzania'), e('h1', 'Training plan'), e('p', `${v('nm') ? v('nm') + '. ' : ''}${v('who')[0].toUpperCase() + v('who').slice(1)}. ${v('city')}, arriving in ${v('month')}, for ${v('weeks')}.`),
      e('h2', 'When I fly home, I will be able to'), e('ol', '', [v('g1'), v('g2'), v('g3')].filter(Boolean).map((g) => e('li', g, [e('i', 'Reached on (date):                                   Supervisor’s initials:')]))),
      e('h2', 'Agreed by'), e('table', '', [row('Student, name and signature', 'Date'), row('University, name and signature', 'Date'), row('Supervisor, name and signature', 'Date')]),
      e('h2', 'Hours'), e('table', '', [row('Hours on the ward, in total', 'Supervisor’s signature')]), e('p', ''), e('small', 'This is a draft for discussion. It is not an acceptance: only a written yes from the hospital is.')); print(); }); }

  const asks = all('#ask button');
  asks.forEach((b, i) => { const r = rnd(i * 77 + 5), j = () => r() * 3 - 1.5; b.prepend(svg('0 0 60 60', `<path d="M${8 + j()} ${9 + j()}L${52 + j()} ${8 + j()}L${51 + j()} ${52 + j()}L${8 + j()} ${51 + j()}Z" stroke="#171d40" stroke-width="3"/><path class="tick" d="M14 ${31 + j()}Q22 38 27 ${46 + j()}Q36 22 ${58 + j()} 4"/>`)); b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); count(); }); });
  const count = () => { const n = asks.filter((b) => b.getAttribute('aria-pressed') === 'true').length; $('seen').textContent = n === asks.length ? 'All five in your hand. Now you can decide.' : n ? `${['', 'One', 'Two', 'Three', 'Four'][n]} of five in your hand.` : 'Use this list with us, and with anyone else you are talking to.'; };

  /* ---- paint over the real pictures, wiped away with a brush when you reach them ---- */
  const BLEED = .075, film = $('house-film'), roll = $('roll');
  /* each film is fetched whole, so a tap on any room lands there at once even where the host cannot serve part of a file */
  const net = navigator.connection, thrifty = !!net && (net.saveData || /2g|3g/.test(net.effectiveType || '')); /* on a slow or metered line a film waits for a tap */
  const reel = (v, name, say) => {
    const from = +v.dataset.start || 0; let whole = null, stopped = false, away = false, begun = false;
    const open = (u) => new Promise((ok, no) => { const y = () => { n(); ok(); }, x = () => { n(); no(); }, n = () => { v.removeEventListener('loadedmetadata', y); v.removeEventListener('error', x); }; v.addEventListener('loadedmetadata', y); v.addEventListener('error', x); v.src = u; v.load(); });
    const load = () => whole ??= (async () => { const direct = name + (v.canPlayType('video/mp4; codecs="avc1.640028"') ? '.mp4' : '.webm'); try { const q = await fetch(direct); if (!q.ok) throw 0; await open(URL.createObjectURL(await q.blob())); } catch { await open(direct); } if (from) v.currentTime = from; })().catch(() => {});
    const play = async (t) => { stopped = false; begun = true; await load(); if (t != null) v.currentTime = t; if (!stopped) v.play().catch(() => {}); };
    const go = (t) => calm.matches ? load().then(() => { v.currentTime = t; }) : play(t);
    const label = () => { say.textContent = v.paused ? say.dataset.play : say.dataset.pause; }; v.addEventListener('play', label); v.addEventListener('pause', label);
    say.addEventListener('click', () => { if (v.paused) play(); else { stopped = true; v.pause(); } });
    new IntersectionObserver((es, io) => { if (es.some((x) => x.isIntersecting)) { io.disconnect(); if (!thrifty) load(); } }, { rootMargin: '400px' }).observe(v);
    new IntersectionObserver((es) => { for (const e of es) { if (!e.isIntersecting && !v.paused) { away = true; v.pause(); } else if (e.isIntersecting && away && !stopped) { away = false; v.play().catch(() => {}); } } }, { threshold: .05 }).observe(v);
    return { play: () => { if (!begun && !thrifty) play(); }, go };
  };
  const reels = new Map([[film, reel(film, 'house', roll)], [$('teach-film'), reel($('teach-film'), 'teach', $('roll2'))]]);
  const bristle = (n, seed) => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'), r = rnd(seed); for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.pow(r(), .62) * 45; g.globalAlpha = .25 + r() * .75; g.beginPath(); g.arc(48 + Math.cos(a) * d * .55, 48 + Math.sin(a) * d, 1 + r() * 3.4, 0, 7); g.fill(); } return c; };
  const tips = [bristle(210, 7), bristle(170, 21), bristle(240, 43)];
  all('.un').forEach((box, k) => {
    const pic = new Image(), cv = document.createElement('canvas'), g = cv.getContext('2d'), mine = reels.get(box.querySelector('video')); let w, h, b, last, wiped = false, ready = false, seen = false;
    cv.setAttribute('aria-hidden', 'true');
    const dab = (x, y, size, ang, i) => { g.save(); g.translate(x, y); g.rotate(ang); g.drawImage(tips[i % 3], -size / 2, -size / 2, size, size); g.restore(); };
    const drag = (x0, y0, x1, y1, size) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (size * .07))), a = Math.atan2(y1 - y0, x1 - x0); for (let i = 1; i <= n; i++) dab(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, size, a, i); };
    const wipe = () => {
      if (wiped || !ready || !seen) return; wiped = true; if (mine && !calm.matches) mine.play();
      const rows = 6, size = h / rows * 1.75, r = rnd(k * 13 + 3), pts = [];
      for (let i = 0; i < rows; i++) { const y = b + h * (i + .5) / rows, s = i % 2 ? 1 : 0, lean = h * .045; pts.push([b + w * (s ? 1.02 : -.02), y + lean + (r() - .5) * 14], [b + w * (s ? -.02 : 1.02), y - lean + (r() - .5) * 14]); }
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), total = seg.reduce((a, c) => a + c, 0);
      const at = (d) => { let i = 0; while (i < seg.length - 1 && d > seg[i]) d -= seg[i++]; const t = Math.min(1, d / seg[i]); return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]; };
      let done = 0, p = pts[0]; const go = (to) => { while (done < to) { done = Math.min(to, done + size * .3); const q = at(done); drag(p[0], p[1], q[0], q[1], size); p = q; } };
      if (calm.matches) return go(total);
      const t0 = performance.now(), T = 2700, step = (now) => { const t = Math.max(0, Math.min(1, (now - t0) / T)); go(total * (t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t))); if (t < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
    };
    pic.onload = () => {
      const W = cv.width = pic.naturalWidth, H = cv.height = pic.naturalHeight; b = W * BLEED / (1 + 2 * BLEED); w = W - 2 * b; h = H - 2 * b;
      cv.style.cssText = `left:${-b / w * 100}%;top:${-b / h * 100}%;width:${W / w * 100}%;height:${H / h * 100}%`; g.drawImage(pic, 0, 0);
      const r = rnd(k * 29 + 11), rim = +(box.dataset.rim || .035), m = w * rim, e = []; let j = 0; const J = () => (j = j * .9 + (r() - .5) * w * Math.min(.021, rim)) + (r() - .5) * 2.4, S = 7; /* the brush never reaches the very edge, so a rim of paint stays */
      for (let x = m; x < w - m; x += S) e.push([b + x, b + m + J()]); for (let y = m; y < h - m; y += S) e.push([b + w - m + J(), b + y]); for (let x = w - m; x > m; x -= S) e.push([b + x, b + h - m + J()]); for (let y = h - m; y > m; y -= S) e.push([b + m + J(), b + y]);
      g.beginPath(); e.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](Math.max(b + 2, Math.min(b + w - 2, q[0])), Math.max(b + 2, Math.min(b + h - 2, q[1])))); g.closePath(); g.clip(); g.globalCompositeOperation = 'destination-out';
      box.append(cv); ready = true; wipe();
    };
    pic.src = box.dataset.paint;
    const spot = (e) => { const q = cv.getBoundingClientRect(); return [(e.clientX - q.left) * cv.width / q.width, (e.clientY - q.top) * cv.height / q.height]; };
    box.addEventListener('pointermove', (e) => { if (!ready || e.pointerType === 'touch') return; const q = spot(e); if (last) drag(last[0], last[1], q[0], q[1], h * .12); last = q; }); box.addEventListener('pointerleave', () => { last = null; });
    box.addEventListener('click', (e) => { if (ready) { const q = spot(e); drag(q[0] - h * .06, q[1] + 6, q[0] + h * .06, q[1] - 6, h * .16); } });
    new IntersectionObserver((es, io) => { if (es.some((x) => x.isIntersecting)) { seen = true; io.disconnect(); wipe(); } }, { threshold: .5 }).observe(box);
  });

  /* ---- the walk through the house ---- */
  const rooms = all('#rooms button'), starts = rooms.map((x) => +x.dataset.t);
  const mark = () => { const t = film.currentTime, end = film.duration || 27.4; rooms.forEach((x, i) => { const a = starts[i], z = starts[i + 1] ?? end, on = t >= a - .05 && t < z - .05; x.style.setProperty('--p', on ? Math.min(1, Math.max(0, (t - a) / (z - a))) : 0); on ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'); }); };
  let tick = 0; const run = () => { mark(); tick = film.paused ? 0 : requestAnimationFrame(run); };
  film.addEventListener('play', () => { if (!tick) run(); }); film.addEventListener('seeked', mark);
  rooms.forEach((x, i) => x.addEventListener('click', () => { reels.get(film).go(starts[i] + .06); if (innerWidth <= 820) film.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); }));

  /* ---- Swahili time: the day is counted from sunrise, so seven in the morning is the first hour ---- */
  const N = ['', 'moja', 'mbili', 'tatu', 'nne', 'tano', 'sita', 'saba', 'nane', 'tisa', 'kumi', 'kumi na moja', 'kumi na mbili'], T = ['', 'kumi', 'ishirini', 'thelathini', 'arobaini', 'hamsini'];
  const num = (n) => n <= 10 ? N[n] : T[Math.floor(n / 10)] + (n % 10 ? ' na ' + N[n % 10] : '');
  const part = (h) => h < 4 ? 'usiku' : h < 6 ? 'alfajiri' : h < 12 ? 'asubuhi' : h < 15 ? 'mchana' : h < 16 ? 'alasiri' : h < 19 ? 'jioni' : 'usiku';
  const swahili = (min) => { const h = Math.floor(min / 60), m = min % 60, s = ((h + 5) % 12) + 1; return `Saa ${N[s]}${m === 0 ? '' : m === 15 ? ' na robo' : m === 30 ? ' na nusu' : ` na dakika ${num(m)}`} ${part(h)}`; };
  const clock = (min) => { const h = Math.floor(min / 60), m = min % 60; return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'in the morning' : h < 17 ? 'in the afternoon' : h < 20 ? 'in the evening' : 'at night'}`; };
  const EAT = 3 * 36e5, midnight = () => Math.floor((Date.now() + EAT) / 864e5) * 864e5 - EAT, nowMin = () => Math.floor((Date.now() - midnight()) / 6e4);

  let picked = null;
  const tell = () => {
    const min = picked ?? nowMin(), ms = midnight() + min * 6e4, k = Zanzibar.sky(ms), k2 = Zanzibar.sky(ms + 9e5);
    $('sw').textContent = swahili(min);
    const tide = k2.tide > k.tide ? 'The tide is coming in' : 'The tide is going out', moon = Math.round(k.lit * 100);
    $('en').textContent = `${clock(min)} in Zanzibar${picked == null ? ', now' : ''}. ${tide}. The moon is ${moon}% full${k.moon.alt > 0 ? ' and in the sky' : ''}. The day here is counted from sunrise: seven in the morning is saa moja, the first hour.`;
    if (picked == null) $('day').value = min; $('back').hidden = picked == null; $('day').setAttribute('aria-valuetext', `${swahili(min)}, ${clock(min)}`);
  };
  $('day').addEventListener('input', () => { picked = +$('day').value; tell(); kick(); });
  $('back').addEventListener('click', () => { picked = null; tell(); kick(); });

  /* ---- the painting follows the page: scrolling walks through one day ---- */
  const cv = $('paint'); let S = null; try { S = Zanzibar.start(cv); } catch (e) { console.warn(e); }
  const skies = all('.sky'), sheets = all('.sheet');
  const target = () => {
    const vh = innerHeight; let best = null, area = 0;
    for (const s of skies) { const r = s.getBoundingClientRect(), a = Math.min(r.bottom, vh) - Math.max(r.top, 0); if (a > area) { area = a; best = [s, r]; } }
    if (!best || !best[0].dataset.from) return (picked ?? nowMin() + (Date.now() / 1000 % 60) / 60) / 60;
    const [s, r] = best, p = Math.max(0, Math.min(1, (vh * .55 - r.top) / (r.height * .92))); return +s.dataset.from + (s.dataset.to - s.dataset.from) * p;
  };
  const heads = all('.hour>div'); const lift = () => { const vh = innerHeight; for (const h of heads) { const t = h.getBoundingClientRect().top; h.style.opacity = Math.max(0, Math.min(1, (vh * .8 - t) / (vh * .2))); } };
  const hidden = () => sheets.some((s) => { const r = s.getBoundingClientRect(); return r.top <= -2 && r.bottom >= innerHeight + 2; });
  const month = new Date(Date.now() + EAT).getUTCMonth(), wind = month >= 3 && month <= 9 ? -1 : 1; /* kusi blows from the south, kaskazi from the north */
  let hour = target(), wet = calm.matches ? 1 : 0, last = 0, due = 0, slow = 0, frames = 0, drop = false, W = 0, H = 0, dark = null, tone = null, t0 = performance.now(), raf = 0;
  const size = () => { const w = innerWidth, h = cv.clientHeight; if (S && (w !== W || Math.abs(h - H) > 90)) { W = w; H = h; S.resize(w, h, devicePixelRatio || 1); due = 0; } };
  const ink = (alt) => { const d = alt < -.035; if (d !== dark) { dark = d; document.documentElement.style.setProperty('--on', d ? '#fffaf0' : '#171d40'); document.documentElement.style.setProperty('--halo', d ? 'rgba(12,16,42,.62)' : 'rgba(255,250,240,.5)'); } };
  const frame = (now) => {
    raf = 0; const dt = Math.min(.1, (now - last) / 1000 || .016); last = now;
    if (!document.hidden && !hidden()) {
      const g = target(), jump = Math.abs(g - hour); hour = calm.matches || jump < .002 ? g : hour + (g - hour) * Math.min(1, dt * (jump > 3 ? 7 : 4.5));
      if (wet < 1) wet = Math.min(1, wet + dt / 3.4);
      if (now >= due) { ink(Zanzibar.sky(midnight() + hour * 36e5).sun.alt); if (tone == null || calm.matches) tone = dark ? 1 : 0; if (drop) { drop = false; S.slower(); W = 0; size(); slow = 30; } /* resizing empties the canvas, so it happens just before a draw */ const k = S.draw(midnight() + hour * 36e5, calm.matches ? 12 : (now - t0) / 1000, 1 - Math.pow(1 - wet, 2), wind, tone); tone += ((dark ? 1 : 0) - tone) * (calm.matches ? 1 : Math.min(1, dt * 3)); due = now + 30;
        if (++frames > 12) { slow = slow * .9 + (dt * 1000) * .1; if (slow > 52 && frames % 24 === 0) drop = true; } }
    }
    if (!calm.matches || Math.abs(target() - hour) > .002) kick();
  };
  const kick = () => { if (S && !raf) raf = requestAnimationFrame(frame); };
  addEventListener('resize', () => { size(); kick(); }); addEventListener('scroll', () => { lift(); kick(); }, { passive: true }); lift(); document.addEventListener('visibilitychange', kick);
  if (!S) ink(1);

  /* ---- an assistant working inside the browser can read the plan and write the letter, where the browser allows it ---- */
  try {
    const mc = document.modelContext || navigator.modelContext;
    mc?.registerTool({ name: 'draft_training_letter', description: 'Fill in the visitor\'s training plan on this page and return the letter to Global Clinical Exchange. Nothing is sent.', inputSchema: { type: 'object', properties: { name: { type: 'string' }, who: { type: 'string', enum: [...$('who').options].map((o) => o.value) }, weeks: { type: 'string', enum: [...$('weeks').options].map((o) => o.value) }, city: { type: 'string', enum: [...$('city').options].map((o) => o.value) }, month: { type: 'string', enum: M }, goals: { type: 'array', items: { type: 'string' }, maxItems: 3 }, question: { type: 'string' } } }, execute: ({ name, who, city, weeks, month, goals, question } = {}) => { for (const [id, v] of [['who', who], ['city', city], ['weeks', weeks]]) if (v && [...$(id).options].some((o) => o.value === v)) $(id).value = v; if (name) $('nm').value = String(name).slice(0, 80); if (M.includes(month)) $('month').value = month; (goals || []).slice(0, 3).forEach((g, i) => { $('g' + (i + 1)).value = String(g).slice(0, 160); }); if (question) $('q').value = String(question).slice(0, 600); plan(); return { content: [{ type: 'text', text: text() }] }; } });
  } catch { /* the page works the same without it */ }

  const boot = (d) => { if (d?.v) { ids.forEach((i) => { if (d.v[i] != null) $(i).value = d.v[i]; }); asks.forEach((b, i) => b.setAttribute('aria-pressed', !!d.a?.[i])); count(); } plan(); };
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ v: Object.fromEntries(ids.map((i) => [i, $(i).value])), a: asks.map((b) => b.getAttribute('aria-pressed') === 'true') }));
  hot?.ready ? hot.ready(boot) : boot(hot?.data);
  const bar = $('bar'), away = new Set(); new IntersectionObserver((es) => { for (const x of es) x.isIntersecting ? away.add(x.target.id) : away.delete(x.target.id); bar.classList.toggle('on', !away.size); }).observe($('now')); new IntersectionObserver((es) => { for (const x of es) x.isIntersecting ? away.add(x.target.id) : away.delete(x.target.id); bar.classList.toggle('on', !away.size); }).observe($('write'));
  tell(); setInterval(() => picked == null && tell(), 15e3); size(); kick();
})();
