(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, body = document.body, page = body.dataset.page;
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };

  /* ---------- motion switch ---------- */
  const mq = matchMedia('(prefers-reduced-motion: reduce)'), saved = store.get('motion');
  const listeners = []; window.Motion = { off: saved ? saved === 'off' : mq.matches, on(fn) { listeners.push(fn); } };
  const btn = $('.motion');
  function setMotion(off, keep) { Motion.off = off; root.classList.toggle('still', off); btn.setAttribute('aria-pressed', off); btn.setAttribute('aria-label', off ? 'Play motion' : 'Pause motion'); btn.title = off ? 'Play motion' : 'Pause motion'; if (keep) store.set('motion', off ? 'off' : 'on'); listeners.forEach(f => f(off)); }
  setMotion(Motion.off); btn.onclick = () => setMotion(!Motion.off, true); mq.addEventListener('change', e => setMotion(e.matches));

  /* ---------- header, menu ---------- */
  const burger = $('.burger'), top = $('.top'), menu = $('.menu'), toTop = $('.to-top');
  burger.onclick = () => { menu.classList.remove('bye'); menu.showModal(); };
  const shut = () => { if (Motion.off) return menu.close(); menu.classList.add('bye'); setTimeout(() => { menu.close(); menu.classList.remove('bye'); }, 380); };
  $('.menu-x').onclick = shut; menu.addEventListener('cancel', e => { e.preventDefault(); shut(); });
  $$('nav a', menu).forEach(a => a.addEventListener('click', () => { if (a.hasAttribute('aria-current')) menu.close(); }));
  let lastY = scrollY;
  const bar = () => { const y = scrollY; top.classList.toggle('on', y > 30 && !['work', 'project'].includes(page) || y > innerHeight * .8); toTop.classList.toggle('on', y > innerHeight * .7); if (Math.abs(y - lastY) > 8) { top.classList.toggle('away', y > lastY && y > innerHeight * .5); lastY = y; } };
  addEventListener('scroll', bar, { passive: true }); bar(); top.addEventListener('focusin', () => top.classList.remove('away'));

  /* ---------- text: split once, keep it readable for screen readers ---------- */
  function split(el) {
    const t = el.textContent.trim(); let n = 0; el.innerHTML = `<span class="sr">${t}</span><span aria-hidden="true">${t.split(' ').map(w => `<span class="w">${[...w].map(c => `<span style="--i:${n++}">${c}</span>`).join('')}</span>`).join(' ')}</span>`; return $$('.w span', el);
  }
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .3 });
  $$('.letters').forEach(split); $$('.logos li').forEach((l, i) => l.style.setProperty('--n', i % 4));
  $$('.letters,.giant,.built li,.logos li').forEach(e => seen.observe(e));
  /* headings fill in as they travel up the screen */
  const fills = $$('.fill').map(el => ({ el, ch: split(el), n: -1 })), tiles = $$('.mosaic i'), mosaic = $('.mosaic');
  const far = tiles.map((_, i) => { const x = i % 3 - 1, y = Math.floor(i / 3) - 1.5, r = k => { const v = Math.sin((i + 1) * k) * 43758.5; return v - Math.floor(v); }; return [x * 95 + (r(3) - .5) * 60, y * 60 + 60 + r(7) * 80, (r(11) - .5) * 70, i * .03]; });
  let queued = false;
  function onScroll() {
    queued = false; const H = innerHeight;
    fills.forEach(f => { const b = f.el.getBoundingClientRect(); if (b.top > H * 1.1 || b.bottom < -H * .2) return; const p = Motion.off ? 1 : Math.max(0, Math.min(1, (H * .93 - b.top) / (H * .42 + b.height * .6))), n = Math.round(p * f.ch.length); if (n === f.n) return; f.n = n; f.ch.forEach((c, i) => c.classList.toggle('on', i < n)); });
    if (mosaic) { const b = mosaic.getBoundingClientRect(); if (b.top < H * 1.3 && b.bottom > 0) { const p = Motion.off ? 1 : (H * 1.0 - b.top) / (H * .72); tiles.forEach((t, i) => { const q = Math.max(0, Math.min(1, (p - far[i][3]) / .62)), e = Math.pow(1 - q, 3), S = t.style; S.setProperty('--tx', far[i][0] * e + '%'); S.setProperty('--ty', far[i][1] * e + '%'); S.setProperty('--tr', far[i][2] * e + 'deg'); S.setProperty('--ts', 1 - .55 * e); S.setProperty('--to', Math.min(1, q * 2.4)); }); } }
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); Motion.on(() => { fills.forEach(f => { f.n = -1; }); queue(); }); onScroll();

  /* numbers count up once */
  const counts = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; counts.unobserve(e.target); const el = e.target, end = +el.dataset.count, dec = end % 1 ? 1 : 0; if (Motion.off) return; const wait = root.classList.contains('loading') ? 1200 : 150, t0 = performance.now() + wait; el.textContent = (0).toFixed(dec); const run = t => { const p = Math.max(0, Math.min(1, (t - t0) / 1500)); el.textContent = (end * (1 - Math.pow(1 - p, 4))).toFixed(dec); if (p < 1) requestAnimationFrame(run); }; requestAnimationFrame(run); setTimeout(() => { el.textContent = end; }, wait + 2200); }), { threshold: .4 });
  $$('[data-count]').forEach(e => counts.observe(e));

  /* message form: opens the visitor's own email app */
  const mail = $('.mail'); if (mail) mail.addEventListener('submit', e => { e.preventDefault(); const f = new FormData(mail), n = f.get('n').trim(), c = f.get('c').trim(); location.href = `mailto:navin.sharma780@gmail.com?subject=${encodeURIComponent('Hello' + (n ? ` from ${n}` : '') + (c ? `, ${c}` : ''))}&body=${encodeURIComponent(`Hi Navin,\n\n${f.get('m').trim()}\n\n${n}`)}`; });

  /* ---------- pins ---------- */
  const host = $('[data-pins]'); let pins = null;
  const wide = (w, h) => w > h && innerWidth >= 820;
  const side = (max = .42, k = .262, x = .725) => (w, h) => wide(w, h) ? { x, y: .53, s: Math.min(max, k * w / h) } : { x: .5, y: .285, s: Math.min(.2, .4 * w / h) };
  function make(opt) { if (!host) return null; pins = new Pins.PinScreen(host, Object.assign({ paused: Motion.off, stage: side() }, opt)); window.P = pins; Motion.on(o => { if (!pins.dead) pins.setPaused(o); }); return pins; }
  const paint = el => c => { el.style.setProperty('--ground', c); };
  const tone = (el, id) => { if (el.dataset.theme !== id) el.dataset.theme = id; };

  const pages = {
    home() {
      const order = ['mobimi', 'agents', 'voice', 'zooplus', 'rag']; let turn = 0;
      if (host) {
        make({ scene: 'mobimi', theme: 'neutral', clear: true, events: $('.hero'), data: { noRing: true }, stage: (w, h) => w > h * 1.15 ? { x: .5, y: .63, s: Math.min(.39, .25 * w / h) } : { x: .5, y: .53, s: Math.min(.4, .42 * w / h) } });
        const next = () => { turn = (turn + 1) % order.length; pins.set(order[turn], order[turn], { ground: 'neutral' }); };
        setInterval(() => { if (!Motion.off && !document.hidden && !pins.dead && pins.visible && !pins.paused) next(); }, 4600);
        $('.hero').addEventListener('click', e => { if (!e.target.closest('a,button') && !pins.dead) next(); });
      }
      const peek = $('.peek'), wrap = peek.parentElement, rows = $$('.table a'); $$('div', peek).forEach((d, i) => d.style.setProperty('--k', i));
      rows.forEach((r, i) => { const on = () => { const b = r.getBoundingClientRect(), w = wrap.getBoundingClientRect(); peek.style.setProperty('--a', i); peek.style.transform = `translateY(${b.top - w.top + b.height / 2 - 75}px) rotate(${i % 2 ? 3 : -3}deg)`; peek.classList.add('on'); }; r.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') on(); }); r.addEventListener('focus', () => { if (r.matches(':focus-visible')) on(); }); r.addEventListener('blur', () => peek.classList.remove('on')); });
      $('.table ul').addEventListener('pointerleave', () => peek.classList.remove('on'));
      if (matchMedia('(hover: none)').matches) new IntersectionObserver(e => $('.years').classList.toggle('hot', e[0].isIntersecting), { rootMargin: '-35% 0px -35% 0px' }).observe($('.years'));
    },
    work() {
      const wrap = $('.index'), items = $$('.names li'); let first = true;
      tone(wrap, 'agents');
      make({ scene: 'agents', theme: 'agents', events: wrap, onground: paint(wrap) });
      const pick = li => { if (!li || (li.classList.contains('on') && !first)) return; first = false; items.forEach(i => i.classList.toggle('on', i === li)); tone(root, li.dataset.scene); tone(wrap, li.dataset.scene); pins.set(li.dataset.scene, li.dataset.scene); };
      items.forEach(li => { li.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pick(li); }); li.addEventListener('focusin', () => pick(li)); });
      /* touch: the first tap shows a project, the second opens it */
      if (matchMedia('(hover: none)').matches) items.forEach(li => $('a', li).addEventListener('click', e => { if (!li.classList.contains('on') || li.dataset.fresh) { e.preventDefault(); delete li.dataset.fresh; pick(li); } }));
      if (matchMedia('(hover: none)').matches) items.forEach(li => li.addEventListener('pointerdown', () => { if (!li.classList.contains('on')) li.dataset.fresh = 1; }));
      $$('.chips button').forEach(b => b.onclick = () => { $$('.chips button').forEach(c => c.setAttribute('aria-pressed', c === b)); const f = b.dataset.f; items.forEach(i => { i.hidden = f !== 'all' && i.dataset.cat !== f; }); if ($('.names .on').hidden) pick(items.find(i => !i.hidden)); });
    },
    project() { const id = host.dataset.scene; make({ scene: id, theme: id, events: $('.cover') }); },
    experience() {
      const jobs = $$('.job'), labels = $$('.exp-labels span'), n = SITE.jobs.length;
      const place = p => labels.forEach((l, i) => { const w = 2.3 / n, a = p.project(-1.15 + (i + .5) * w, 1.05, 0); l.style.transform = `translate(${a[0]}px,${a[1]}px) translate(-50%,0)`; });
      make({ scene: 'steps', theme: 'neutral', data: { active: n - 1 }, stage: (w, h) => ({ x: .5, y: w > h ? .54 : .52, s: Math.min(w > h ? .38 : .34, .39 * w / h), v: Math.min(78, Math.max(46, h / 11)) }), onlayout: place });
      const act = i => { pins.data.active = i; jobs.forEach(j => j.classList.toggle('on', +j.dataset.i === i)); labels.forEach((l, k) => l.classList.toggle('on', k === i)); if (Motion.off && !pins.dead) pins.wake(); };
      const look = () => { const line = innerHeight * (innerWidth < 820 ? .66 : .42); let best = jobs[0]; jobs.forEach(j => { if (j.getBoundingClientRect().top < line) best = j; }); act(+best.dataset.i); };
      addEventListener('scroll', look, { passive: true }); look();
      host.addEventListener('click', e => { if (pins.dead) return; const q = pins.hit(e, .45), i = Math.floor((q[0] + 1.15) / (2.3 / n)); if (i >= 0 && i < n && Math.abs(q[1]) < 1.15) $(`.job[data-i="${i}"]`).scrollIntoView({ block: 'start' }); });
    },
    stack() {
      const keys = $$('.keys button'), out = $('.key-out'), G = SITE.stack; let act = 0;
      const place = () => { if (pins.dead) return; keys.forEach((b, i) => { const w = 2.7 / 4, h = .74, c = i % 4, r = Math.floor(i / 4), x = (c - 1.5) * (w + .06), y = (r - .5) * (h + .06), z = i === act ? .8 : .3, a = pins.project(x - w / 2, y - h / 2, z), d = pins.project(x + w / 2, y + h / 2, z); b.style.width = d[0] - a[0] + 'px'; b.style.height = d[1] - a[1] + 'px'; b.style.transform = `translate(${a[0]}px,${a[1]}px)`; }); };
      const show = i => { act = i; pins.data.active = i; keys.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); out.innerHTML = `<b>${G[i].name.replace('iOS', '<span class="nc">iOS</span>')}</b>${G[i].tools.join(', ')}.`; place(); if (Motion.off && !pins.dead) pins.wake(); };
      make({ scene: 'keys', theme: 'neutral', events: $('.cover'), data: { active: 0 }, stage: (w, h) => wide(w, h) ? { x: .7, y: .53, s: Math.min(.34, .182 * w / h) } : { x: .5, y: .3, s: .32 * w / h }, onlayout: () => pins && place() });
      if (pins.dead) $('.keys').classList.add('flat'); keys.forEach((b, i) => { b.onclick = () => show(i); }); show(0);
      const m = $('.matrix'), lis = $$('li', m), bs = $$('.legend button');
      bs.forEach(b => b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; bs.forEach(c => c.setAttribute('aria-pressed', c === b && on)); m.classList.toggle('pick', on); lis.forEach(l => l.classList.toggle('hit', on && l.dataset.u.split(' ').includes(b.dataset.u))); });
    },
    about() {
      make({ scene: 'words', theme: 'neutral', events: $('.cover'), data: { lines: ['NS'] } });
      const reset = $('[data-reset]'), cover = $('.cover');
      const show = async src => { let im; try { im = await createImageBitmap(src); } catch { return; } pins.data.image = im; reset.hidden = false; pins.set('photo', 'neutral'); if (Motion.off) pins.wake(); };
      const own = host.dataset.portrait; if (own) { const i = new Image(); i.onload = () => { pins.data.image = i; pins.set('photo', 'neutral'); }; i.src = own; }
      $('.file input').onchange = e => { const f = e.target.files[0]; if (f) show(f); e.target.value = ''; };
      reset.onclick = () => { pins.set('words', 'neutral'); reset.hidden = true; };
      ['dragover', 'dragenter'].forEach(t => cover.addEventListener(t, e => { e.preventDefault(); cover.classList.add('drop'); }));
      ['dragleave', 'drop'].forEach(t => cover.addEventListener(t, e => { e.preventDefault(); if (t === 'drop' || !cover.contains(e.relatedTarget)) cover.classList.remove('drop'); }));
      cover.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f && f.type.startsWith('image/')) show(f); });
    },
    contact() {
      const data = { lines: ['Hi'] }; make({ scene: 'words', theme: 'neutral', events: $('.cover'), data });
      const n = $('#n'), form = $('.hello');
      n.addEventListener('input', () => { const v = n.value.trim(); data.lines = v ? ['Hi', v] : ['Hi']; if (Motion.off && !pins.dead) pins.wake(); });
      const subj = { 'An AI system': 'An AI project', 'A mobile app': 'A mobile app', 'A role': 'A role for you', 'Something else': 'Hello' };
      form.addEventListener('submit', e => { e.preventDefault(); const v = n.value.trim(), t = new FormData(form).get('t'); location.href = `mailto:navin.sharma780@gmail.com?subject=${encodeURIComponent(subj[t] + (v ? `, from ${v}` : ''))}&body=${encodeURIComponent(`Hi Navin,\n\n${v ? `I'm ${v}. ` : ''}`)}`; });
      const c = $('.copy'); c.onclick = async () => { try { await navigator.clipboard.writeText(c.dataset.copy); c.textContent = 'Copied'; } catch { const r = document.createRange(); r.selectNodeContents(c.previousElementSibling); getSelection().removeAllRanges(); getSelection().addRange(r); c.textContent = 'Selected'; } setTimeout(() => { c.textContent = 'Copy'; }, 2200); };
    }
  };
  if (window.Pins && pages[page]) pages[page]();
  if (window.Demos) Demos.start();
})();
