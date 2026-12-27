/* Search over the résumé passages: BM25 with light stemming. Runs in the browser. */
window.Resume = (function () {
  'use strict';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const STOP = new Set('a an and are as at be by can did do does for from had has have he her his how i in into is it its me my of on or our s she show some tell that the their them they this to us was we were what when where which who will with work worked working works you your navin about any ever much experience experienced used use using know knows'.split(' '));
  const SAME = { llm: ['gpt', 'claude', 'llama', 'mistral'], llms: ['gpt', 'claude', 'llama', 'mistral'], ai: ['generative'], android: ['kotlin'], iphone: ['ios'], speech: ['voice', 'whisper'], voice: ['speech', 'whisper'], talk: ['voice', 'speech'], study: ['master', 'bachelor', 'university'], studied: ['master', 'bachelor', 'university'], degree: ['master', 'bachelor'], college: ['university'], education: ['master', 'bachelor', 'university'], lead: ['led'], leader: ['led', 'mentored'], leadership: ['led', 'mentored'], manage: ['led', 'mentored'], team: ['teams', 'mentored'], mentor: ['mentored'], test: ['testing', 'xctest'], phone: ['voip', 'calling'], call: ['calling', 'voip'], calls: ['calling', 'voip'], cloud: ['docker', 'kubernetes'], devops: ['docker', 'kubernetes', 'mlops'], deploy: ['deployment', 'docker'], health: ['medical'], doctor: ['medical'], search: ['retrieval', 'semantic'], pet: ['zooplus'], shop: ['commerce', 'shopping'], shopping: ['commerce'], accessible: ['accessibility'], wrong: ['hallucinations'], accuracy: ['accuracy', 'evaluation'], certificate: ['certification'], certificates: ['certification'], based: ['noida'], live: ['noida'], location: ['noida'], agent: ['agents', 'langgraph'], agents: ['langgraph', 'agent'], backend: ['fastapi'], database: ['vector', 'sql'], years: ['years'], push: ['notifications'], payment: ['payment', 'gateway'], payments: ['payment', 'gateway'] };
  const stem = w => w.length < 5 ? w.replace(/s$/, '') : w.replace(/(ations?|ating|ated|ates?)$/, 'at').replace(/(ments?|ings?|ed|ies|es|s|e|y)$/, '');
  const toks = s => (s.toLowerCase().replace(/e-commerce/g, 'commerce').match(/[a-z0-9]+/g) || []);
  const docs = SITE.passages.map((p, i) => { const t = toks(p[0] + ' ' + p[1]).map(stem), f = Object.create(null); t.forEach(w => f[w] = (f[w] || 0) + 1); return { i, p, f, n: t.length }; });
  const avg = docs.reduce((a, d) => a + d.n, 0) / docs.length, df = Object.create(null); docs.forEach(d => Object.keys(d.f).forEach(w => df[w] = (df[w] || 0) + 1));
  function search(q) {
    const words = toks(q).filter(w => !STOP.has(w)), terms = Object.create(null); words.forEach(w => { terms[stem(w)] = 1; (Object.hasOwn(SAME, w) ? SAME[w] : []).forEach(x => { const k = stem(x); terms[k] = Math.max(terms[k] || 0, .55); }); });
    const res = docs.map(d => { let s = 0; for (const w in terms) { const f = d.f[w]; if (f) s += terms[w] * Math.log(1 + (docs.length - df[w] + .5) / (df[w] + .5)) * f * 2.2 / (f + 1.2 * (.4 + .6 * d.n / avg)); } return { d, s }; }).filter(r => r.s > 0).sort((a, b) => b.s - a.s).slice(0, 3);
    return { res, terms, words };
  }
  return { docs, search, stem, esc };
})();
