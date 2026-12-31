(() => {
  const $ = (i) => document.getElementById(i), T = JSON.parse($('t').textContent), ids = ['nm', 'who', 'month', 'weeks', 'q'];
  const text = () => { const v = Object.fromEntries(ids.map((i) => [i, $(i).value.trim()])); return `Hello,\n\n${v.nm ? `My name is ${v.nm}. ` : ''}I am a ${v.who}. I want to arrive in ${v.month} and stay for ${v.weeks}.\n${v.q ? `\nMy question, in ${T.lang}:\n${v.q}\n` : ''}\nI read your page in ${T.lang}. I understand that you are still setting up.`; };
  const show = () => { $('letter').textContent = text(); $('copy').textContent = T.copy; };
  ids.forEach((i) => $(i).addEventListener('input', show));
  $('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(text()); $('copy').textContent = T.done; } catch { const r = document.createRange(), s = getSelection(); r.selectNodeContents($('letter')); s.removeAllRanges(); s.addRange(r); $('copy').textContent = T.sel; } });
  const hot = window.claude?.hot, boot = (d) => { ids.forEach((i) => { if (d?.[i] != null) $(i).value = d[i]; }); show(); };
  hot?.snapshot?.(() => Object.fromEntries(ids.map((i) => [i, $(i).value]))); hot?.ready ? hot.ready(boot) : boot(hot?.data);

  /* the same living painting, at this minute in Zanzibar */
  const cv = $('paint'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, sky = document.querySelector('.sky'); let S = null; try { S = Zanzibar.start(cv); } catch { return; } if (!S) return;
  const mon = new Date(Date.now() + 108e5).getUTCMonth(), wind = mon >= 3 && mon <= 9 ? -1 : 1, t0 = performance.now(); let due = 0, W = 0, slow = 0, n = 0, last = 0;
  const size = () => { if (innerWidth !== W) { W = innerWidth; S.resize(W, cv.clientHeight, devicePixelRatio || 1); } };
  const dark = Zanzibar.sky(Date.now()).sun.alt < -.035, css = document.documentElement.style; css.setProperty('--on', dark ? '#fffaf0' : '#171d40'); css.setProperty('--halo', dark ? 'rgba(12,16,42,.62)' : 'rgba(255,250,240,.5)');
  const draw = (now) => { const k = S.draw(Date.now(), calm ? 12 : (now - t0) / 1000, calm ? 1 : Math.min(1, (now - t0) / 3000), wind, dark ? 1 : 0); return k; };
  const frame = (now) => { if (sky.getBoundingClientRect().bottom > 0 && !document.hidden && now >= due) { size(); draw(now); slow = slow * .9 + (now - last) * .1; if (++n > 24 && slow > 90 && n % 24 === 0) { S.slower(); W = 0; } due = now + 30; } last = now; if (!calm) requestAnimationFrame(frame); };
  requestAnimationFrame(frame); if (calm) addEventListener('resize', () => requestAnimationFrame((t) => { size(); draw(t); }));
})();
