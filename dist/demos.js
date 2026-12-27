/* Hands-on demos for the project pages. Each looks for its own data-demo block. */
window.Demos = (function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const wait = ms => new Promise(r => setTimeout(r, Motion.off ? Math.min(ms, 350) : ms));
  const esc = Resume.esc;
  const whenSeen = (el, fn) => { const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: .3 }); o.observe(el); };
  function fit(cv) { const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); return [c, w, h]; }
  function loop(el, draw) { let vis = false, raf = 0; const run = t => { raf = 0; draw(t); if (vis && !Motion.off) raf = requestAnimationFrame(run); }; const kick = () => { if (!raf) raf = requestAnimationFrame(run); }; new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) kick(); }).observe(el); new ResizeObserver(kick).observe(el); Motion.on(kick); return kick; }

  /* ---------- search over the résumé: BM25 with light stemming ---------- */
  function ask(el) {
    const { docs, search, stem } = Resume;
    const input = $('input', el), hits = $('.ask-hits', el), doc = $('.ask-doc', el); let last = '', bars = [];
    if (doc) { let prev = ''; doc.innerHTML = docs.map(d => { const g = d.p[1] !== prev; prev = d.p[1]; return `<i${g ? ' class="gap"' : ''} style="width:${Math.min(84, 30 + d.p[0].length * .5)}%"></i>`; }).join(''); bars = $$('i', doc); }
    const mark = (t, terms) => esc(t).replace(/[A-Za-z0-9]+/g, w => terms[stem(w.toLowerCase())] ? `<mark>${w}</mark>` : w);
    function run() {
      const q = input.value.trim(); if (q === last) return; last = q; const { res, terms, words } = search(q);
      bars.forEach(b => b.classList.remove('r0', 'r1', 'r2')); res.forEach((r, k) => bars[r.d.i] && bars[r.d.i].classList.add('r' + k));
      if (!q || !words.length) { hits.innerHTML = q ? '<li class="none">Keep typing. Try a skill, a company or a kind of work.</li>' : ''; return; }
      const max = res.length ? Math.max(res[0].s, 4) : 1;
      hits.innerHTML = res.length ? res.map(r => `<li><p>${mark(r.d.p[0], terms)}</p><div><meter min="0" max="1" low="0" high="0" optimum="1" value="${(r.s / max).toFixed(2)}" aria-label="Match strength"></meter><a class="link" href="${r.d.p[2]}">${esc(r.d.p[1])}</a></div></li>`).join('') : `<li class="none">Nothing on my résumé matches “${esc(q)}”. Try a skill, a company or a kind of work, or <a class="link" href="contact.html">ask me directly</a>.</li>`;
    }
    input.addEventListener('input', run); el.addEventListener('submit', e => { e.preventDefault(); last = ''; run(); });
    let typing = 0; const type = async t => { const me = ++typing; input.value = ''; for (const c of Motion.off ? [t] : t) { if (me !== typing) return; input.value += c; if (!Motion.off) await new Promise(r => setTimeout(r, 24)); } run(); };
    input.addEventListener('keydown', () => typing++); $$('.ask-tries button', el).forEach(b => b.onclick = () => type(b.textContent));
    whenSeen(el, () => { if (!input.value) type($('.ask-tries button', el).textContent); }); el._search = search;
  }

  /* ---------- agents ---------- */
  function agents(el) {
    const N = { main: ['Orchestrator', 50, 50, 'main'], research: ['Research', 17, 20], docs: ['Document analysis', 83, 20], find: ['Retrieval', 17, 80], act: ['Task execution', 83, 80] };
    const R = [
      ['Summarise this contract and flag the renewal date', [['docs', 'Splits the contract into sections.', 'Document', '14 pages, 9 sections'], ['find', 'Looks for anything about renewal.', 'Relevant clauses', 'Sections 7.2 and 7.4'], ['act', 'Creates a reminder.', 'Reminder', '30 days before renewal']], 'A one-page summary, the two renewal clauses, and a reminder already set.'],
      ['Compare vector databases for our search feature', [['research', 'Gathers public documentation.', 'Candidates', 'FAISS, ChromaDB'], ['find', 'Pulls our own requirements from past notes.', 'Requirements', 'Self-hosted, metadata filters'], ['docs', 'Lines the two up.', 'Comparison', '6 criteria, 2 options']], 'A comparison table with the trade-offs that matter for this team.'],
      ['What did we decide about refunds last quarter?', [['find', 'Searches meeting notes.', 'Matches', '3 notes, most recent in September'], ['docs', 'Reads the decision in context.', 'Decision', 'Refund window moves to 30 days']], 'The decision, with a link to the note it came from.']
    ];
    const chips = $('.chips', el), svg = $('svg', el), nodes = $('.ag-nodes', el), now = $('.ag-now', el), dl = $('dl', el), fail = $('input', el); let run = 0, cur = 0;
    chips.innerHTML = R.map((r, i) => `<button type="button" aria-pressed="${!i}">${r[0]}</button>`).join('');
    nodes.innerHTML = Object.entries(N).map(([k, n]) => `<div class="ag-node ${n[3] || ''}" data-n="${k}" style="left:${n[1]}%;top:${n[2]}%"><span>${n[0]}</span></div>`).join('');
    svg.innerHTML = Object.entries(N).filter(e => e[0] !== 'main').map(([k, n]) => `<path data-n="${k}" d="M50 50 Q ${50 + (n[1] - 50) * .35} ${n[2]} ${n[1]} ${n[2]}"/>`).join('');
    const node = k => $(`.ag-node[data-n=${k}]`, el), path = k => $(`path[data-n=${k}]`, el);
    const put = (k, v, c) => { dl.insertAdjacentHTML('beforeend', `<div class="${c || ''}"><dt>${k}</dt><dd>${v}</dd></div>`); };
    async function play(i) {
      const me = ++run, ok = () => me === run; cur = i; const [q, steps, end] = R[i]; $$('button', chips).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
      $$('.ag-node', el).forEach(n => n.classList.remove('on', 'bad', 'done')); $$('path', el).forEach(p => p.setAttribute('class', '')); dl.innerHTML = '';
      node('main').classList.add('on'); now.textContent = 'The orchestrator reads the request and plans the route.'; put('Request', q); await wait(1500); if (!ok()) return;
      for (let s = 0; s < steps.length; s++) {
        const [k, say, key, val] = steps[s]; path(k).setAttribute('class', 'live'); now.textContent = `${N[k][0]}: ${say}`; await wait(700); if (!ok()) return;
        node('main').classList.remove('on'); node(k).classList.add('on');
        if (fail.checked && s === 1 || (fail.checked && steps.length === 1)) {
          await wait(1100); if (!ok()) return; node(k).classList.remove('on'); node(k).classList.add('bad'); path(k).setAttribute('class', 'bad'); now.textContent = `${N[k][0]} timed out. The orchestrator catches it and looks for another way.`; put('Error caught', `${N[k][0]} did not respond`, 'err'); await wait(1900); if (!ok()) return;
          const alt = ['research', 'docs', 'find'].find(a => a !== k && !steps.some((x, j) => j < s && x[0] === a)) || 'research'; node('main').classList.add('on'); await wait(500); if (!ok()) return; path(alt).setAttribute('class', 'live'); node('main').classList.remove('on'); node(alt).classList.add('on'); now.textContent = `Fallback: ${N[alt][0].toLowerCase()} takes over with a simpler method.`; await wait(1500); if (!ok()) return; put(key, `${val} (through fallback)`); node(alt).classList.remove('on'); node(alt).classList.add('done'); path(alt).setAttribute('class', '');
        } else { await wait(1300); if (!ok()) return; put(key, val); path(k).setAttribute('class', 'live back'); node(k).classList.remove('on'); node(k).classList.add('done'); await wait(550); if (!ok()) return; path(k).setAttribute('class', ''); }
        node('main').classList.add('on'); await wait(500); if (!ok()) return;
      }
      now.textContent = 'Everything the agents found is in shared state, so the orchestrator can answer.'; put('Answer', end);
    }
    $$('button', chips).forEach((b, i) => b.onclick = () => play(i)); fail.onchange = () => play(cur); whenSeen($('.ag-board', el), () => play(0));
  }

  /* ---------- calls ---------- */
  function call(el) {
    const C = { Noida: [28.54, 77.39], Madrid: [40.42, -3.7], London: [51.51, -.13], 'New York': [40.71, -74], 'São Paulo': [-23.55, -46.63], Nairobi: [-1.29, 36.82], Dubai: [25.2, 55.27], Singapore: [1.35, 103.82], Tokyo: [35.68, 139.69], Sydney: [-33.87, 151.21] };
    const cv = $('canvas', el), [sa, sb] = $$('select', el), steps = $('.call-steps', el), facts = $('.call-facts', el), go = $('.btn', el), rad = Math.PI / 180;
    [sa, sb].forEach((s, i) => { s.innerHTML = Object.keys(C).map(c => `<option>${c}</option>`).join(''); s.value = i ? 'Madrid' : 'Noida'; });
    const vec = ([la, lo]) => [Math.cos(la * rad) * Math.sin(lo * rad), Math.sin(la * rad), Math.cos(la * rad) * Math.cos(lo * rad)];
    const dots = []; for (let la = -84; la <= 84; la += 2.6) { const n = Math.max(1, Math.round(Math.cos(la * rad) * 138)); for (let i = 0; i < n; i++) { const lo = i / n * 360 - 180; if (Pins.isLand(la, lo)) dots.push(vec([la, lo])); } }
    let lon = 37, lat = 24, tl = lon, tt = lat, drag = null, state = 0, t0 = 0, me = 0;
    const rot = (v, a = lon * rad, b = lat * rad) => { const x = v[0] * Math.cos(a) - v[2] * Math.sin(a), z = v[0] * Math.sin(a) + v[2] * Math.cos(a); return [x, v[1] * Math.cos(b) - z * Math.sin(b), v[1] * Math.sin(b) + z * Math.cos(b)]; };
    const arc = () => { const a = vec(C[sa.value]), b = vec(C[sb.value]), d = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))); return { a, b, d, at: f => { const s = Math.sin(d) || 1, p = Math.sin((1 - f) * d) / s, q = Math.sin(f * d) / s, k = 1 + Math.sin(f * Math.PI) * d * .13; return [0, 1, 2].map(i => (a[i] * p + b[i] * q) * k); } }; };
    const aim = () => { const m = arc().at(.5), l = Math.hypot(...m); tt = Math.max(-50, Math.min(55, Math.asin(m[1] / l) / rad * .75)); let n = Math.atan2(m[0], m[2]) / rad; while (n - lon > 180) n -= 360; while (n - lon < -180) n += 360; tl = n; };
    const kick = loop(cv, t => {
      const [c, w, h] = fit(cv), R = Math.min(w, h) * .44, X = w / 2, Y = h / 2; if (!w) return; if (!drag) { const k = Motion.off ? 1 : .06; lon += (tl - lon) * k; lat += (tt - lat) * k; } c.clearRect(0, 0, w, h);
      const g = c.createRadialGradient(X - R * .35, Y - R * .45, R * .1, X, Y, R); g.addColorStop(0, '#454852'); g.addColorStop(.7, '#15171c'); g.addColorStop(1, '#050608'); c.fillStyle = '#0a0b0f1c'; c.beginPath(); c.ellipse(X, Y + R * 1.07, R * .62, R * .05, 0, 0, 7); c.fill(); c.fillStyle = g; c.beginPath(); c.arc(X, Y, R, 0, 7); c.fill();
      c.fillStyle = '#fff'; const r0 = R * .0155; dots.forEach(v => { const p = rot(v); if (p[2] > .02) { c.globalAlpha = .35 + .65 * p[2]; c.beginPath(); c.arc(X + p[0] * R, Y - p[1] * R, r0 * (.45 + .55 * p[2]), 0, 7); c.fill(); } }); c.globalAlpha = 1;
      const A = arc(), n = 90, pts = []; for (let i = 0; i <= n; i++) pts.push(rot(A.at(i / n))); const vis = p => p[2] > 0 || Math.hypot(p[0], p[1]) > 1, grow = state === 1 ? Math.min(1, (t - t0) / 900) : state ? 1 : 0;
      const stroke = (to, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); let up = true; for (let i = 0; i <= n * to; i++) { const p = pts[i]; if (!vis(p)) { up = true; continue; } const x = X + p[0] * R, y = Y - p[1] * R; up ? c.moveTo(x, y) : c.lineTo(x, y); up = false; } c.stroke(); };
      if (A.d > .01) { stroke(1, '#ffffff66', 2); if (grow) stroke(grow, '#ff5a00', 5); if (state === 3 && !Motion.off) for (let k = 0; k < 6; k++) { const f = (t / 1700 + k / 6) % 1; [f, 1 - f].forEach((u, s) => { const p = rot(A.at(u)); if (vis(p)) { c.fillStyle = s ? '#fff' : '#c8ee00'; c.beginPath(); c.arc(X + p[0] * R, Y - p[1] * R, 5, 0, 7); c.fill(); } }); } }
      [[A.a, sa.value], [A.b, sb.value]].forEach(([v, name], k) => { const p = rot(v); if (p[2] < 0) return; const x = X + p[0] * R, y = Y - p[1] * R; if (state === 2 && k && !Motion.off) { const f = t / 900 % 1; c.strokeStyle = `rgba(200,238,0,${1 - f})`; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 8 + f * 26, 0, 7); c.stroke(); } c.fillStyle = '#c8ee00'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); c.strokeStyle = '#0a0b0f'; c.lineWidth = 2.5; c.stroke(); c.font = '650 16px "Mona Sans",sans-serif'; const tw = c.measureText(name).width, lx = Math.min(w - tw - 22, Math.max(2, x - tw / 2 - 10)); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(lx, y + 16, tw + 20, 30, 15); c.fill(); c.fillStyle = '#0a0b0f'; c.fillText(name, lx + 10, y + 36.5); });
    });
    cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, lon, lat]; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (!drag) return; const k = 90 / (cv.clientWidth * .44); lon = tl = drag[2] - (e.clientX - drag[0]) * k; if (e.pointerType !== 'touch') lat = tt = Math.max(-70, Math.min(70, drag[3] + (e.clientY - drag[1]) * k)); kick(); }); ['pointerup', 'pointercancel'].forEach(k => cv.addEventListener(k, () => { drag = null; }));
    const S = ['Invite sent', 'Ringing', 'Answered', 'Audio both ways']; let clock = 0;
    const list = n => { steps.innerHTML = S.map((s, i) => `<li class="${i < n ? 'on' : ''}">${s}<b></b></li>`).join(''); };
    const info = () => { const km = Math.round(arc().d * 6371 / 10) * 10; facts.innerHTML = `<div><dt>Distance</dt><dd>${km.toLocaleString('en')} km</dd></div><div><dt>Least delay, one way</dt><dd>${Math.max(1, Math.round(km / 200))} ms</dd></div>`; };
    const reset = () => { me++; clearInterval(clock); state = 0; list(0); info(); aim(); go.textContent = 'Place call'; go.disabled = sa.value === sb.value; kick(); };
    [sa, sb].forEach(s => s.onchange = reset);
    async function dial() { if (state) return reset(); reset(); const id = me; aim(); state = 1; t0 = performance.now(); list(1); go.textContent = 'Hang up'; kick(); await wait(1000); if (id !== me) return; state = 2; list(2); await wait(1900); if (id !== me) return; list(3); await wait(500); if (id !== me) return; state = 3; list(4); kick(); let s = 0; const b = $('li:last-child b', steps), tick = () => { b.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; s++; }; tick(); clock = setInterval(tick, 1000); }
    go.onclick = dial; reset(); lon = tl - 60; whenSeen(cv, () => { if (!state) dial(); });
  }

  /* ---------- voice ---------- */
  function talk(el) {
    const T = [['What did Navin build at VR Telecom?', 'He led iOS and Android development there, and built Mobimi, a global calling and eSIM platform.', null], ['Which languages was it written in?', 'Mobimi was written in Swift and Kotlin, with Kotlin Multiplatform for the shared parts.', '“It” means Mobimi, from the last answer.'], ['And what handles the calls?', 'The Linphone SDK, which gives it SIP voice calling with HD audio.', '“The calls” means calls in Mobimi.']];
    const cv = $('canvas', el), log = $('.talk-log', el), st = $$('.talk-stages li', el), go = $('[data-go]', el), out = $('.switch input', el), syn = window.speechSynthesis; let turn = 0, run = 0, lvl = 0, want = 0, who = 0;
    loop(cv, t => { const [c, w, h] = fit(cv); if (!w) return; lvl += (want - lvl) * .09; const bg = getComputedStyle(cv).backgroundColor; c.clearRect(0, 0, w, h); const n = Math.floor(w / 18), bw = 9; c.fillStyle = bg; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, e = Math.pow(Math.cos(u * 1.45), 1.4), a = 5 + e * h * .4 * lvl * Math.abs(.55 + .3 * Math.sin(t * .006 + i * .7) + .3 * Math.sin(t * .011 - i * 1.3) + .15 * Math.sin(t * .019 + i * 2.1)) + e * 3 * Math.sin(t * .002 + i * .4); c.fillStyle = who ? '#c8ee00' : '#ffffff'; c.beginPath(); c.roundRect((i + .5) * w / n - bw / 2, h / 2 - a, bw, a * 2, bw / 2); c.fill(); } });
    const stage = k => st.forEach((s, i) => { s.classList.toggle('on', i === k); s.classList.toggle('past', i < k || k === 9); });
    const words = async (p, text, ms, ok) => { p.innerHTML = text.split(' ').map(w => `<span style="opacity:0">${w}</span>`).join(' '); for (const s of $$('span', p)) { if (!ok()) return; s.style.opacity = 1; await wait(ms); } };
    const speak = (p, text, ok) => new Promise(res => {
      const sp = $$('span', p), light = i => sp.forEach((s, k) => s.classList.toggle('now', k === i)); let done = false; const end = () => { if (!done) { done = true; light(-1); res(); } };
      const silent = async () => { for (let i = 0; i < sp.length && ok() && !done; i++) { light(i); await wait(210); } end(); };
      if (!out.checked || !syn) return silent(); const u = new SpeechSynthesisUtterance(text); u.rate = 1.02; const v = syn.getVoices(); u.voice = v.find(x => /en[-_]IN/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null; let began = false; u.onstart = () => { began = true; }; u.onboundary = e => light(text.slice(0, e.charIndex).split(' ').length - 1); u.onend = end; u.onerror = () => { if (!began) silent(); else end(); }; syn.cancel(); syn.speak(u); setTimeout(() => { if (!began && !done) { syn.cancel(); silent(); } }, 1500); setTimeout(end, 14000);
    });
    const label = () => { go.textContent = turn ? turn < T.length ? `Then ask: ${T[turn][0]}` : 'Start again' : `Ask: ${T[0][0]}`; };
    async function play() {
      if (turn >= T.length) { turn = 0; log.innerHTML = ''; stage(-1); label(); return; }
      const me = ++run, ok = () => me === run, [q, a, m] = T[turn]; if (!turn) log.innerHTML = ''; go.disabled = true; const add = c => { const p = document.createElement('p'); p.className = c; log.append(p); return p; };
      who = 0; want = 1; stage(0); await words(add('q'), q, 230, ok); want = .06; stage(1); const mm = add('m'); mm.innerHTML = m ? `Remembered: <b>${m}</b>` : 'Nothing to remember yet.'; await wait(1200); stage(2); who = 1; want = .25; const p = add('a'); await words(p, a, 75, ok); stage(3); want = .9; await speak(p, a, ok); want = .05; stage(9); turn++; label(); go.disabled = false;
    }
    go.onclick = play; label(); want = .12; addEventListener('pagehide', () => syn && syn.cancel()); if (syn) syn.getVoices();
  }

  /* ---------- dynamic type ---------- */
  function type(el) {
    const r = $('input[type=range]', el), out = $('output', el), fix = $('.switch input', el), sc = $('.screen', el), notes = $('.type-notes', el);
    sc.innerHTML = `<div class="pic"><svg viewBox="0 0 120 120" aria-hidden="true"><path d="M30 26h60l6 14v62a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8V40z" fill="#ff5a00"/><path d="M30 26h60l6 14H24z" fill="#c94700"/><path d="M36 14h48v12H36z" fill="#0a0b0f"/><circle cx="60" cy="76" r="24" fill="#fff"/><g fill="#0a0b0f"><ellipse cx="60" cy="82" rx="9.500" ry="7.500"/><circle cx="48" cy="74" r="4"/><circle cx="55.500" cy="67" r="4"/><circle cx="64.500" cy="67" r="4"/><circle cx="72" cy="74" r="4"/></g></svg></div><div class="bd"><b>Salmon kibble for older dogs</b><div class="pr"><strong>€24.99</strong><span class="st">In stock, here by Tuesday</span></div><div class="op"><span>2 kg bag</span><span>8 kg bag</span></div><p class="tx">Small pieces that are easy to chew, with extra omega oils for skin and coat. No artificial colours.</p></div><div class="buy"><span>Add to basket</span></div>`;
    const up = () => { const v = +r.value, on = fix.checked, big = v >= 135; out.textContent = v + '%'; r.style.setProperty('--v', (v - 100) + '%'); r.setAttribute('aria-valuetext', v + ' percent'); sc.style.setProperty('--k', v / 100); sc.className = `screen ${on ? 'fix' : 'raw'}${big ? ' big' : ''}`; notes.className = 'type-notes' + (on ? '' : ' bad'); notes.innerHTML = (on ? big ? ['Price and delivery stack, so neither is cut short.', 'Bag sizes go one above the other.', 'The picture gives up some height for the words.', 'The button grows with its label and stays reachable.'] : ['At this size everything fits side by side.', 'Keep going to see the layout change.'] : big ? ['The product name is cut off.', 'Price and delivery push each other off the screen.', 'The description stops in the middle.', 'The second bag size runs off the edge.'] : ['It looks fine at the default size.', 'That is how this bug gets shipped.']).map(x => `<li>${x}</li>`).join(''); };
    let user = false; r.oninput = () => { user = true; up(); }; fix.onchange = up; up();
    whenSeen($('.phone', el), async () => { if (Motion.off) return; await wait(500); for (let v = 100; v <= 165 && !user; v += 5) { r.value = v; up(); await wait(55); } });
  }

  /* ---------- medical report ---------- */
  function med(el) {
    const S = [['s1', 'Haemoglobin is 11.2 g/dL, below the laboratory’s range of 12.0 to 15.5.'], ['s2', 'In the previous sample it was 12.4 g/dL.'], ['s3', 'Ferritin is 9 ng/mL, which is low.'], ['s4', 'White cell and platelet counts are within range.'], ['s5', 'Kidney and liver results are within range.'], ['s6', 'The laboratory suggests repeating the blood count in eight weeks.']];
    const Q = [['What changed since last time?', 'Haemoglobin went down, from 12.4 to 11.2 g/dL.', ['s1', 's2']], ['Which results are outside the range?', 'Two of them: haemoglobin and ferritin are both low.', ['s1', 's3']], ['What happens next?', 'The laboratory suggests another blood count in eight weeks.', ['s6']], ['Does the patient have diabetes?', 'The report does not say. It has no glucose or HbA1c result, so there is nothing to answer from.', []]];
    const doc = $('.med-doc', el), list = $('.med-ask', el), ans = $('.med-ans', el); doc.insertAdjacentHTML('beforeend', [[0, 3], [3, 5], [5, 6]].map(([a, b]) => `<p>${S.slice(a, b).map(s => `<span id="${s[0]}">${s[1]}</span>`).join(' ')}</p>`).join(''));
    list.innerHTML = Q.map(q => `<button type="button" aria-pressed="false">${q[0]}</button>`).join(''); const bs = $$('button', list);
    const light = ids => { doc.classList.toggle('dim', true); $$('span', doc).forEach(s => s.classList.toggle('hit', ids.includes(s.id))); };
    const show = i => { const [, a, ids] = Q[i]; bs.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); light(ids); ans.innerHTML = `<p>${a}</p><small>${ids.length ? `Taken from ${ids.map(id => `<button type="button" data-s="${id}">sentence ${id.slice(1)}</button>`).join(' and ')}.` : 'No sentence supports an answer, so none is given.'}</small>`; $$('[data-s]', ans).forEach(b => { b.onmouseenter = b.onfocus = b.onclick = () => light([b.dataset.s]); b.onmouseleave = b.onblur = () => light(ids); }); };
    bs.forEach((b, i) => b.onclick = () => show(i)); whenSeen(doc, () => show(0));
  }

  const all = { ask, agents, call, talk, type, med };
  return { start() { $$('[data-demo]').forEach(e => all[e.dataset.demo](e)); }, all };
})();
