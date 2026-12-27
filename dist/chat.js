/* Chat and voice assistant. Talks only to this site's own server at api/chat, which holds the Gemini key. */
(function () {
  'use strict';
  const OK_HREF = /^[a-z0-9-]+\.html(#[\w-]+)?$/, KEY = 'chat', MAX = 400;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const NS = 'http://www.w3.org/2000/svg', icon = d => { const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; };
  const I = { mic: 'M12 3a3.500 3.500 0 0 0-3.500 3.500v5a3.500 3.500 0 0 0 7 0v-5A3.500 3.500 0 0 0 12 3zM5 11h2a5 5 0 0 0 10 0h2a7 7 0 0 1-6 6.900V21h-2v-3.100A7 7 0 0 1 5 11z', send: 'M12 4.500 5 11.500l1.500 1.500 4.400-4.400V20h2.200V8.600l4.400 4.400L19 11.500z', x: 'm6.500 5 5.500 5.500L17.500 5 19 6.500 13.500 12l5.500 5.500-1.500 1.500-5.500-5.500L6.500 19 5 17.500l5.500-5.500L5 6.500z', again: 'M12 5a7 7 0 1 0 6.700 9h-2.200A5 5 0 1 1 12 7c1.400 0 2.600.6 3.500 1.500L13 11h6V5l-2.100 2.100A7 7 0 0 0 12 5z' };
  const dots = () => { const s = document.querySelector('.name svg').cloneNode(true); s.querySelectorAll('circle').forEach((c, i) => c.style.setProperty('--i', i)); return s; };
  const btn = (cls, label, ic) => { const b = el('button', cls); b.type = 'button'; b.setAttribute('aria-label', label); b.title = label; if (ic) b.append(icon(ic)); return b; };

  /* ---------- the window ---------- */
  const launch = el('div', 'chat-l'), open = btn('chat-open', 'Ask about Navin'), talk = btn('chat-talk', 'Talk about Navin by voice', I.mic);
  open.removeAttribute('title'); open.append(dots(), el('span', '', 'Ask about Navin')); launch.append(open, talk);
  const win = el('section', 'chat'); win.hidden = true; win.setAttribute('role', 'dialog'); win.setAttribute('aria-label', 'Chat about Navin');
  const head = el('header', 'chat-h'), who = el('div'), fresh = btn('', 'Start a new chat', I.again), shut = btn('', 'Close chat', I.x); who.append(el('b', '', 'Navin’s assistant'), el('small', '', 'AI guide to his work')); head.append(dots(), who, fresh, shut);
  const log = el('div', 'chat-log'); log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite'); log.tabIndex = 0; log.setAttribute('aria-label', 'Conversation');
  const form = el('form', 'chat-f'), input = el('input'), mic = btn('chat-m', 'Talk instead', I.mic), send = btn('chat-s', 'Send', I.send); input.type = 'text'; input.maxLength = MAX; input.placeholder = 'Ask about his work'; input.setAttribute('aria-label', 'Your question about Navin'); input.autocomplete = 'off'; input.enterKeyHint = 'send'; send.type = 'submit'; form.append(input, mic, send);
  const voice = el('div', 'chat-v'); voice.hidden = true; const bars = el('div', 'chat-w'); bars.setAttribute('aria-hidden', 'true'); for (let i = 0; i < 21; i++) { const b = el('i'); b.style.setProperty('--i', i); b.style.setProperty('--e', Math.cos((i - 10) / 10 * 1.35).toFixed(2)); bars.append(b); }
  const status = el('p', 'chat-st'), live = el('p', 'chat-live'), langs = el('div', 'chat-lang'), stop = el('button', 'chat-stop', 'Stop talking'); status.setAttribute('role', 'status'); stop.type = 'button'; langs.setAttribute('role', 'group'); langs.setAttribute('aria-label', 'Language you will speak');
  [['en-IN', 'English'], ['hi-IN', 'हिन्दी']].forEach(([c, n]) => { const b = el('button', '', n); b.type = 'button'; b.lang = c; b.dataset.l = c; langs.append(b); }); const vb = el('div', 'chat-vb'); vb.append(langs, stop); voice.append(bars, status, live, vb);
  const NOTE = { type: 'Questions go to Google Gemini, so please leave out private details.', talk: 'Your browser turns speech into text, and may send the sound to Google or Apple to do it. The text then goes to Google Gemini.' };
  const note = el('p', 'chat-n', NOTE.type);
  win.append(head, log, voice, form, note); document.body.append(launch, win);

  /* ---------- remembered for this visit only ---------- */
  const store = { get() { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; } }, set(v) { try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage is off */ } } };
  const saved = store.get(), turns = (Array.isArray(saved.turns) ? saved.turns : []).filter(t => t && typeof t.q === 'string' && typeof t.a === 'string').slice(-12);
  let lang = saved.lang === 'hi-IN' || (!saved.lang && /^hi/i.test(navigator.language)) ? 'hi-IN' : 'en-IN', busy = false;
  const save = o => store.set({ turns: turns.slice(-12), lang, open: !win.hidden && innerWidth > 819, ...o });

  function bubble(cls, text, sources, lines) {
    const m = el('div', 'msg ' + cls), p = el('p'); if (cls === 'bot' && !Motion.off && text) { text.split(' ').forEach((w, i) => { const s = el('span', 'wd', w); s.style.setProperty('--i', i); p.append(s, ' '); }); } else p.textContent = text; m.append(p);
    (lines || []).forEach(l => { const a = el('a', 'line', l.text); a.href = l.href; m.append(a); });
    const src = (sources || []).filter(s => s && OK_HREF.test(s.href)); if (src.length) { const f = el('p', 'from'); src.forEach(s => { const a = el('a', '', s.label); a.href = s.href; f.append(a); }); m.append(f); }
    log.append(m); log.scrollTop = log.scrollHeight; return m;
  }
  const TRIES = ['What has Navin built with AI?', 'Kya Navin iOS apps banate hain?', 'What did he do at VR Telecom?', 'How can I contact him?'];
  function start() {
    log.textContent = ''; bubble('bot', 'Hi! Ask me anything about Navin’s work, skills or experience. English, Hindi and Hinglish all work, and you can talk to me too.');
    if (!turns.length) { const t = el('div', 'chat-t'); TRIES.forEach(q => { const b = el('button', '', q); b.type = 'button'; b.onclick = () => say(q); t.append(b); }); log.append(t); }
    turns.forEach(t => { bubble('you', t.q); bubble('bot', t.a, t.src); }); log.querySelectorAll('.wd').forEach(w => w.classList.remove('wd')); log.scrollTop = log.scrollHeight;
  }

  /* ---------- asking ---------- */
  async function say(text) {
    const q = text.replace(/\s+/g, ' ').trim().slice(0, MAX); if (!q || busy) return null; busy = true; send.disabled = true; const t = log.querySelector('.chat-t'); if (t) t.remove(); bubble('you', q);
    const w = el('div', 'msg bot wait'); w.append(dots(), el('span', 'sr', 'Looking through Navin’s work')); log.append(w); log.scrollTop = log.scrollHeight; let out = null, code = 'offline';
    if (location.protocol !== 'file:') try {
      const r = await fetch('api/chat', { method: 'POST', credentials: 'omit', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined, body: JSON.stringify({ q, h: turns.filter(x => x.s).slice(-3).map(x => ({ q: x.sq || x.q, a: x.a, s: x.s })) }) });
      const o = await r.json(); if (r.ok && typeof o.answer === 'string') out = o; else code = o.error;
    } catch { /* no server, or no connection: use the search below */ }
    w.remove(); busy = false; send.disabled = false;
    if (out) { bubble('bot', out.answer, out.sources); turns.push({ q, sq: out.q, a: out.answer, src: out.sources, s: out.s }); save(); return out.answer; }
    if (code === 'busy') { const a = 'That’s a lot of questions at once. Please try again in a minute.'; bubble('bot', a); return a; }
    if (/^(hi+|hello|hey|hii|namaste|namaskar|नमस्ते|good (morning|afternoon|evening))[\s!.]*$/i.test(q)) { const a = 'Hi! The AI is offline right now, but I can still search Navin’s résumé. Try a skill or a company, like Kotlin or VR Telecom.'; bubble('bot', a); return a; }
    const hit = window.Resume ? Resume.search(q).res : [], a = hit.length ? 'I can’t reach the AI right now, but these lines from Navin’s résumé look closest:' : 'I can’t reach the AI right now, and I found nothing about that in Navin’s résumé.';
    bubble('bot', a, hit.length ? [] : [{ label: 'Contact Navin', href: 'contact.html' }], hit.map(h => ({ text: h.d.p[0], href: h.d.p[2] }))); return hit.length ? `${a} ${hit[0].d.p[0]}` : a;
  }

  /* ---------- voice: listen, think, speak, listen again ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, syn = window.speechSynthesis; let on = false, session = 0, rec = null, quiet = 0;
  const state = (s, t) => { win.dataset.voice = s; status.textContent = t; };
  const TXT = { 'en-IN': { listening: 'Listening. Go ahead.', thinking: 'Thinking', speaking: 'Speaking. Tap the waves to interrupt.' }, 'hi-IN': { listening: 'सुन रहा हूँ, बोलिए', thinking: 'सोच रहा हूँ', speaking: 'बोल रहा हूँ। रोकने के लिए लहरों पर टैप करें' } };
  function endVoice(msg) { on = false; session++; if (rec) { try { rec.abort(); } catch { /* already stopped */ } rec = null; } if (syn) syn.cancel(); voice.hidden = true; form.hidden = false; delete win.dataset.voice; if (msg) bubble('bot', msg); note.textContent = NOTE.type; if (!win.hidden && matchMedia('(hover: hover)').matches) input.focus({ preventScroll: true }); }
  function listen() {
    const me = ++session; live.textContent = ''; state('listening', TXT[lang].listening); let heard = '', err = ''; rec = new SR(); rec.lang = lang; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
    rec.onresult = e => { const r = [...e.results].map(x => x[0].transcript); heard = /Android/i.test(navigator.userAgent) ? r[r.length - 1] : r.join(''); live.textContent = heard; }; rec.onerror = e => { err = e.error; };
    rec.onend = async () => {
      if (!on || me !== session) return; rec = null;
      if (heard.trim()) { quiet = 0; state('thinking', TXT[lang].thinking); const a = await say(heard); if (!on || me !== session) return; live.textContent = ''; if (a) await speak(a, me); if (on && me === session) listen(); return; }
      if (err === 'not-allowed' || err === 'service-not-allowed') return endVoice('The microphone is blocked. Allow it for this site in your browser, or type your question.');
      if (err === 'audio-capture') return endVoice('I can’t find a microphone. Please type your question.');
      if (err === 'network' || err === 'language-not-supported') return endVoice('Your browser can’t turn speech into text right now. Please type your question.');
      if (++quiet < 2) listen(); else endVoice('I stopped listening because it was quiet. Tap the microphone to talk again.');
    };
    try { rec.start(); } catch { endVoice('The microphone did not start. Please try again, or type your question.'); }
  }
  function speak(text, me) {
    return new Promise(done => {
      const code = /[\u0900-\u097f]/.test(text) ? 'hi' : 'en', all = syn ? syn.getVoices() : [], v = all.find(x => new RegExp(`^${code}[-_]IN`, 'i').test(x.lang)) || all.find(x => new RegExp('^' + code, 'i').test(x.lang));
      if (!syn || (all.length && !v)) { state('speaking', 'This device has no voice for that language, so read it above.'); return setTimeout(done, 2500); }
      state('speaking', TXT[lang].speaking); syn.cancel(); const parts = text.split(/(?<=[.!?।])\s+/); let i = 0, guard = 0; const next = () => { clearTimeout(guard); if (!on || me !== session || i >= parts.length) return done(); const u = new SpeechSynthesisUtterance(parts[i++]); u.lang = code + '-IN'; if (v) u.voice = v; u.onend = next; u.onerror = () => done(); guard = setTimeout(done, 4000 + u.text.length * 130); syn.speak(u); }; next();
    });
  }
  function startVoice() {
    show(false); if (on) return; if (!SR) return bubble('bot', 'This browser can’t listen. Voice works in Chrome, Edge and Safari. You can still type here.');
    if (syn) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; syn.speak(u); syn.getVoices(); } on = true; quiet = 0; form.hidden = true; voice.hidden = false; note.textContent = NOTE.talk; log.scrollTop = log.scrollHeight; listen(); stop.focus({ preventScroll: true });
  }
  const paintLang = () => langs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === lang)); paintLang();
  langs.onclick = e => { const l = e.target.dataset.l; if (!l || l === lang) return; lang = l; paintLang(); save(); if (on && win.dataset.voice === 'listening') { session++; if (rec) try { rec.abort(); } catch { /* already stopped */ } setTimeout(() => on && listen(), 250); } };
  bars.onclick = () => { if (win.dataset.voice === 'speaking') { session++; syn && syn.cancel(); listen(); } }; stop.onclick = () => endVoice();

  /* ---------- open and close ---------- */
  function show(focus = true) { if (win.hidden) { win.hidden = false; launch.classList.add('away'); document.documentElement.classList.add('chatting'); if (!log.childElementCount) start(); log.scrollTop = log.scrollHeight; save({ open: innerWidth > 819 }); } if (focus && matchMedia('(hover: hover)').matches) input.focus({ preventScroll: true }); }
  function hide() { if (on) endVoice(); win.hidden = true; launch.classList.remove('away'); document.documentElement.classList.remove('chatting'); save({ open: false }); open.focus({ preventScroll: true }); }
  open.onclick = () => show(); talk.onclick = mic.onclick = startVoice; shut.onclick = hide; fresh.onclick = () => { if (on) endVoice(); turns.length = 0; save(); start(); input.focus(); };
  form.onsubmit = e => { e.preventDefault(); if (busy) return; const v = input.value; input.value = ''; say(v); };
  win.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); on ? endVoice() : hide(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && on) endVoice(); }); addEventListener('pagehide', () => { if (on) endVoice(); });
  if (!SR) talk.hidden = mic.hidden = true;
  if (saved.open && innerWidth > 819) { show(false); }
})();
