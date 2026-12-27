// Writes every page in dist/ from src/content.mjs. No packages needed: `node build.mjs`
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { headers } from './server/headers.mjs';
import { site, home, projects, jobs, stack } from './src/content.mjs';
const root = path.dirname(fileURLToPath(import.meta.url)), out = path.join(root, 'dist');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const R = { ENGINEER: 3.778, WORKS: 2.917, NAVIN: 2.370 }; // width of each giant word at 1em, so it fills the page exactly
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const icon = {
  in: svg('<path d="M4.500 9.500h3.300V20H4.500zM6.150 4.200a1.900 1.900 0 1 1 0 3.800 1.900 1.900 0 0 1 0-3.800zM10 9.500h3.150v1.450c.5-.9 1.600-1.750 3.250-1.750 3.300 0 4.100 2.100 4.100 5V20h-3.300v-5.200c0-1.300 0-2.800-1.750-2.800s-2.100 1.300-2.100 2.700V20H10z"/>'),
  mail: svg('<path d="M3 6h18v12H3zm1.800 1.700v.5l7.200 4.900 7.200-4.900v-.5zM19.200 10.300 12 15.200l-7.200-4.900v6h14.400z" fill-rule="evenodd"/>'),
  phone: svg('<path d="M6.600 3.500 10 4.300l.9 4-2 1.500a12 12 0 0 0 5.300 5.300l1.500-2 4 .9.800 3.400c0 1.700-1.300 3-3 3C10.300 20.400 3.600 13.700 3.600 6.500c0-1.700 1.300-3 3-3z"/>'),
  up: svg('<path d="M12 5.200 5.500 11.700l1.500 1.500 3.900-3.900V19h2.200V9.300l3.900 3.900 1.500-1.500z"/>'),
  go: svg('<path d="M7 6v2.200h7.300L5.500 17l1.500 1.500 8.800-8.800V17H18V6z"/>'),
  x: svg('<path d="m6.500 5 5.500 5.500L17.500 5 19 6.500 13.500 12l5.500 5.500-1.500 1.500-5.500-5.500L6.500 19 5 17.500l5.500-5.500L5 6.500z"/>')
};
const logoDots = [[5, 5], [5, 13], [5, 21], [5, 29], [13, 13], [21, 21], [29, 5], [29, 13], [29, 21], [29, 29]].map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.600" fill="${i === 4 || i === 5 ? '#ff5a00' : '#0a0b0f'}"/>`).join('');
const byId = Object.fromEntries(projects.map(p => [p.id, p]));
const nav = [['work.html', 'Work'], ['experience.html', 'Experience'], ['stack.html', 'Stack'], ['about.html', 'About'], ['contact.html', 'Contact']];

function page({ file, title, desc, theme = 'neutral', kind, body, demos, footer = true, current }) {
  const html = `<!doctype html>
<html lang="en" id="top" data-theme="${theme}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:image" content="assets/still-${byId[theme] ? theme : 'mobimi'}.webp">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="style.css">
<script src="boot.js"></script>
<script src="pins.js" defer></script>${demos ? '\n<script src="demos.js" defer></script>' : ''}
<script src="app.js" defer></script>
<script src="chat.js" defer></script>
</head>
<body data-page="${kind}">
<div class="loader" aria-hidden="true"><span>${[...'Loading'].map((c, i) => `<i style="--i:${i}">${c}</i>`).join('')}</span></div>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <a class="tile name" href="index.html"${file === 'index.html' ? ' aria-current="page"' : ''}><svg viewBox="0 0 34 34" aria-hidden="true">${logoDots}</svg>Navin</a>
  <div class="quick"><a class="tile" href="${site.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn">${icon.in}</a><a class="tile" href="mailto:${site.email}" aria-label="Email">${icon.mail}</a><a class="tile" href="tel:${site.tel}" aria-label="Phone">${icon.phone}</a></div>
  <button class="tile motion" type="button" aria-pressed="false" aria-label="Pause motion"><svg viewBox="0 0 20 20" aria-hidden="true"><g class="i-pause"><rect x="5" y="4" width="3.4" height="12" rx="1"/><rect x="11.6" y="4" width="3.4" height="12" rx="1"/></g><path class="i-play" d="M6.500 4v12l9.500-6z"/></svg></button>
  <button class="tile burger" type="button" aria-haspopup="dialog" aria-label="Open menu"><svg viewBox="0 0 20 20" aria-hidden="true">${[4, 10, 16].flatMap(y => [4, 10, 16].map(x => `<circle cx="${x}" cy="${y}" r="1.700"/>`)).join('')}</svg></button>
  <a class="btn cv" href="${site.resume}" target="_blank" rel="noopener">Download CV</a>
</header>
<dialog class="menu" aria-label="Menu">
  <div class="menu-l"><nav aria-label="Main">
${[['index.html', 'Home'], ...nav].map((n, i) => `    <a href="${n[0]}" style="--i:${i}"${n[0] === (current || (kind === 'home' ? 'index.html' : '')) ? ' aria-current="page"' : ''}><span>${n[1]}</span>${icon.go}</a>`).join('\n')}
  </nav></div>
  <div class="menu-r"><button type="button" class="menu-x" aria-label="Close menu">${icon.x}</button>
    <div><h2>Contact</h2><p>${site.place}</p><p><a href="mailto:${site.email}">${site.email}</a></p><p><a href="tel:${site.tel}">${site.phone}</a></p></div>
    <p class="menu-s"><a href="${site.linkedin}" target="_blank" rel="noopener">LinkedIn</a><a href="${site.resume}" target="_blank" rel="noopener">Résumé</a></p></div>
</dialog>
<main id="main">
${body}
</main>
<footer class="foot">
${footer ? `  <div class="wrap talkto">
    <div>
      <h2 class="letters">Let’s build something useful</h2>
      <p class="lime"><a href="mailto:${site.email}">${site.email}</a> <span aria-hidden="true">//</span> <a href="tel:${site.tel}">${site.phone}</a></p>
      <div class="who"><img src="assets/still-ns.webp" width="900" height="1000" alt="" loading="lazy"><div><b>${site.name}</b><p>${site.title}</p><p class="who-l"><a class="tile" href="${site.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn">${icon.in}</a><a class="tile" href="mailto:${site.email}" aria-label="Email">${icon.mail}</a><a class="tile" href="tel:${site.tel}" aria-label="Phone">${icon.phone}</a></p></div></div>
    </div>
    <form class="mail">
      <label>Your name<input name="n" type="text" autocomplete="name"></label>
      <label>Your company<input name="c" type="text" autocomplete="organization"></label>
      <label>Message<textarea name="m" rows="4" required></textarea></label>
      <button class="btn lime-b" type="submit">Write the email</button>
      <p class="fine">Opens your email app with this message in it.</p>
    </form>
  </div>` : ''}
  <div class="wrap base"><p><b>Quick links</b><span>${nav.map(n => `<a href="${n[0]}">${n[1]}</a>`).join(', ')}</span></p><a class="up" href="#top" aria-label="Back to top">${icon.up}</a><p><b>${site.place}</b><span>© 2026 ${site.name}</span></p></div>
  <div class="fit giant" aria-hidden="true"><span style="--r:${R.NAVIN}">${[...'Navin'].map((c, i) => `<i style="--i:${i}">${c}</i>`).join('')}</span></div>
</footer>
<a class="to-top" href="#top" aria-label="Back to top">${icon.up}</a>
</body>
</html>
`;
  fs.writeFileSync(path.join(out, file), html);
}

const ask = `<form class="ask" data-demo="ask" role="search">
      <label for="q">Your question</label>
      <div class="ask-box"><input id="q" name="q" type="text" autocomplete="off" placeholder="Has he worked with voice?" enterkeyhint="search"><button class="btn" type="submit">Search</button></div>
      <div class="ask-tries" aria-label="Examples"><button type="button">Has he led a mobile app?</button><button type="button">How does he reduce hallucinations?</button><button type="button">Experience with Docker</button><button type="button">Where did he study?</button></div>
      <div class="ask-out"><div class="ask-doc" aria-hidden="true"></div><ol class="ask-hits" aria-live="polite"></ol></div>
    </form>`;
const up = t => t.replace(/iOS/g, '<span class="nc">iOS</span>'); // keep iOS as iOS inside upper-case headings
const fill = (t, tag = 'h2', c = '') => `<${tag} class="fill ${c}">${t}</${tag}>`;

/* ---------- home ---------- */
const count = (n, unit, label, c = '') => `<li class="${c}"><b><span data-count="${n}">${n}</span>${unit}</b>${label}</li>`;
page({
  file: 'index.html', kind: 'home', demos: true, title: 'Navin Sharma, AI and mobile engineer', desc: 'Navin Sharma is a senior mobile and generative AI engineer in Noida, India. 13 years in software: multi-agent systems, document search, voice assistants, and iOS and Android apps.',
  body: `<section class="hero">
  <h1><span class="sr">Navin Sharma, AI and mobile engineer</span><span class="fit" aria-hidden="true"><span style="--r:${R.ENGINEER}">${[...'Engineer'].map((c, i) => `<i style="--i:${i}">${c}</i>`).join('')}</span></span></h1>
  <div class="hero-art"${site.heroPhoto ? '' : ' data-pins'}>${site.heroPhoto ? `<img src="${site.heroPhoto}" alt="Navin Sharma">` : ''}</div>
  <div class="hero-l tile-s">
    <p class="cap">Hello! I’m Navin,<br>a mobile and AI<br>engineer.</p>
    <ul>${home.does.map(x => `<li>${x}</li>`).join('')}</ul>
  </div>
  <ul class="hero-r tile-s">
    ${count(13, '', 'Years in software')}
    ${count(6, '', 'Projects to explore', 'dark')}
    ${count(5, '', 'Companies so far')}
  </ul>
</section>
<section class="notch"><div>
  <i class="pulse" aria-hidden="true"></i>
  <p class="outline">AI systems and mobile apps, built to be used.</p>
  <a class="btn" href="work.html">View projects</a>
</div></section>
<section class="state wrap">
  <ul class="side-stats">${count(3.8, '+', 'Years in generative AI')}${count(200, '%', 'Text size supported on iOS')}</ul>
  ${fill(home.statement)}
</section>
<section class="me wrap">
  <div class="mosaic" role="img" aria-label="${site.portrait ? 'Navin Sharma' : 'The initials N S, made of 3D pins'}">${Array.from({ length: 12 }, (_, i) => `<i style="--x:${i % 3};--y:${Math.floor(i / 3)};background-image:url(${site.portrait || 'assets/still-ns.webp'})"></i>`).join('')}</div>
  <div class="me-t">${home.about.map(p => `<p>${p}</p>`).join('')}
    <a class="years" href="about.html"><b>13</b>Years of experience<span class="sr">, read more about me</span></a>
  </div>
</section>
<section class="services">
  <h2 class="sr">What I do</h2>
  <div class="ticker" aria-hidden="true"><div>${Array.from({ length: 6 }, (_, i) => `<span class="${i % 2 ? 'o' : ''}">What I do</span><i></i>`).join('')}</div></div>
  <div class="wrap pills">
${home.services.map((v, i) => `    <a class="pill" href="${v.href}"><span class="no" aria-hidden="true">0${i + 1}<i></i></span><span class="pill-t"><b>${up(v.name)}</b><span class="dots-l">${v.tags.map(t => `<span>${t}</span>`).join('')}</span></span><img src="assets/still-${v.img}.webp" width="1200" height="800" alt="" loading="lazy"></a>`).join('\n')}
  </div>
</section>
<section class="works">
  <h2 class="sr">Works</h2>
  <div class="works-w" aria-hidden="true"><div class="fit"><span style="--r:${R.WORKS}">Works</span></div></div>
  <div class="wrap cards">
${projects.map(p => `    <a class="card" href="${p.file}"><span class="card-h"><b>${up(p.name)}</b>${icon.go}</span><span class="dots-l">${[p.kind, p.tags[0]].map(t => `<span>${t}</span>`).join('')}</span><span class="card-i"><img src="assets/still-${p.id}.webp" width="1200" height="800" alt="" loading="lazy"></span></a>`).join('\n')}
    <a class="round" href="work.html"><span>See all projects ${icon.go}</span></a>
  </div>
</section>
<section class="table">
  <h2 class="sr">Where I’ve worked</h2>
  <div class="wrap">
    <ul>
${[...jobs].reverse().map((j, i) => `      <li><a href="experience.html#${j.id}" data-i="${i}"><b>${j.company}</b><span>${j.role}</span><time>${j.short}</time></a></li>`).join('\n')}
    </ul>
    <div class="peek" aria-hidden="true">${[...jobs].reverse().map(j => `<div>${j.logo ? `<img src="assets/${j.logo[0]}" width="${j.logo[1]}" height="${j.logo[2]}" alt="">` : `<b>${j.company}</b>`}</div>`).join('')}</div>
  </div>
</section>
<section class="asks wrap">
  ${fill('Ask my résumé anything. The answer comes straight from the page, not from a guess.')}
  ${ask}
</section>
<section class="logos wrap">
  <h2>Teams and products I’ve worked on</h2>
  <ul>${home.logos.map(l => `<li>${l[1] ? `<img src="assets/${l[1]}" alt="${l[0]}" width="${l[2]}" height="${l[3]}" loading="lazy">` : `<b>${l[0]}</b>`}</li>`).join('')}</ul>
</section>`
});

/* ---------- work ---------- */
page({
  file: 'work.html', kind: 'work', current: 'work.html', title: 'Work, Navin Sharma', desc: 'Six projects by Navin Sharma: a multi-agent assistant, Mobimi, document intelligence, a voice assistant, zooplus for iOS and MediScan AI.', theme: 'agents',
  body: `<section class="index">
  <div class="pins stage" data-pins></div>
  <div class="index-in">
    <h1>Work</h1>
    <div class="chips" role="group" aria-label="Show"><button type="button" data-f="all" aria-pressed="true">Everything</button><button type="button" data-f="ai" aria-pressed="false">AI systems</button><button type="button" data-f="mobile" aria-pressed="false">Mobile apps</button></div>
    <ul class="names">
${projects.map((p, i) => `      <li data-cat="${p.cat}" data-scene="${p.id}"${i ? '' : ' class="on"'}><a href="${p.file}"><b>${up(p.name)}</b><span>${p.short}<em>Open project</em></span></a></li>`).join('\n')}
    </ul>
  </div>
</section>`
});

/* ---------- projects ---------- */
const demoHtml = {
  agents: `<div class="agents" data-demo="agents">
      <div class="chips" role="group" aria-label="Requests"></div>
      <div class="ag-board"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg><div class="ag-nodes"></div></div>
      <div class="ag-side"><h3>Shared state</h3><p class="ag-now" aria-live="polite"></p><dl></dl></div>
      <label class="switch"><input type="checkbox"><i></i>Make one agent fail</label>
    </div>`,
  mobimi: `<div class="call" data-demo="call">
      <div class="call-globe"><canvas aria-label="Globe with the call route. Drag to turn it." role="img"></canvas></div>
      <div class="call-side">
        <div class="call-pick"><label>From<select name="a"></select></label><label>To<select name="b"></select></label></div>
        <button class="btn" type="button">Place call</button>
        <ol class="call-steps"></ol>
        <dl class="call-facts"></dl>
      </div>
    </div>`,
  rag: ask,
  voice: `<div class="talk" data-demo="talk">
      <canvas aria-hidden="true"></canvas>
      <ol class="talk-stages"><li>Speech to text</li><li>Memory</li><li>Reply</li><li>Text to speech</li></ol>
      <div class="talk-log" aria-live="polite"></div>
      <div class="row"><button class="btn" type="button" data-go></button><label class="switch"><input type="checkbox" checked><i></i>Speak out loud</label></div>
    </div>`,
  zooplus: `<div class="type" data-demo="type">
      <div class="type-ctl">
        <label for="ts">Text size <output>100%</output></label>
        <input id="ts" type="range" min="100" max="200" step="5" value="100">
        <label class="switch"><input type="checkbox" checked><i></i>Layout fixes on</label>
        <ul class="type-notes" aria-live="polite"></ul>
      </div>
      <div class="phone"><div class="screen"></div></div>
    </div>`,
  mediscan: `<div class="med" data-demo="med">
      <article class="med-doc"><h3>Sample blood report</h3></article>
      <div class="med-side"><div class="med-ask" role="group" aria-label="Questions"></div><div class="med-ans" aria-live="polite"></div></div>
    </div>`
};
projects.forEach((p, i) => {
  const n = projects[(i + 1) % projects.length];
  page({
    file: p.file, kind: 'project', theme: p.id, current: 'work.html', demos: true, title: `${p.name}, a project by Navin Sharma`, desc: p.lead,
    body: `<section class="cover">
  <div class="pins stage" data-pins data-scene="${p.id}"></div>
  <div class="cover-in">
    <h1>${up(p.name)}</h1>
    <p class="lead">${p.lead}</p>
    <dl class="facts">${p.facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl>
    <div class="row"><a class="btn" href="#demo">Try the demo</a>${p.link ? `<a class="link" href="${p.link[0]}" target="_blank" rel="noopener">${p.link[1]}</a>` : ''}</div>
  </div>
</section>
<section class="plain" id="demo">
  <div class="wrap">
    <div class="demo-head">${fill(p.demo.title)}<p>${p.demo.text}</p></div>
    ${demoHtml[p.id]}
    <p class="fine">${p.demo.note}</p>
  </div>
</section>
<section class="plain tint">
  <div class="wrap">
    ${fill('What I built')}
    <ul class="built">
${p.points.map(x => `      <li>${x}</li>`).join('\n')}
    </ul>
    <h3 class="with">Built with</h3>
    <ul class="tags">${p.tags.map(t => `<li>${t}</li>`).join('')}</ul>
  </div>
</section>
<a class="next" href="${n.file}" data-theme="${n.id}">
  <img src="assets/still-${n.id}.webp" width="1200" height="800" alt="" loading="lazy">
  <span class="next-in"><small>Next project</small><b>${up(n.name)}</b></span>
</a>`
  });
});

/* ---------- experience ---------- */
page({
  file: 'experience.html', kind: 'experience', current: 'experience.html', title: 'Experience, Navin Sharma', desc: 'Navin Sharma’s roles since 2014, from iOS developer to senior generative AI engineer, at Intellias, VR Telecom, Quick Link, Kleward and Myzeal.',
  body: `<div class="exp">
  <div class="exp-pins"><div class="pins stage" data-pins></div><div class="exp-labels" aria-hidden="true">${jobs.map((j, i) => `<span data-i="${i}">${j.short}</span>`).join('')}</div></div>
  <div class="exp-list">
    <header><h1>Experience</h1><p class="lead">I started in native iOS in 2014 and moved into generative AI from there. Each step on the staircase is a role. Scroll, or press one.</p></header>
${jobs.map((j, i) => [j, i]).reverse().map(([j, i]) => `    <article class="job" id="${j.id}" data-i="${i}">
      ${j.logo ? `<img src="assets/${j.logo[0]}" width="${j.logo[1]}" height="${j.logo[2]}" alt="${j.company}">` : `<p class="job-co">${j.company}</p>`}
      <h2>${up(j.role)}</h2>
      <p class="job-when">${j.logo ? j.company + ', ' : ''}${j.dates}<br>${j.place}</p>
      ${(j.groups || [[null, j.points]]).map(g => `${g[0] ? `<h3>${g[0]}</h3>` : ''}<ul>${g[1].map(x => `<li>${x}</li>`).join('')}</ul>`).join('\n      ')}
      ${j.see ? `<p>${j.see.map(s => `<a class="link" href="${byId[s].file}">See the ${byId[s].name} project</a>`).join(' ')}</p>` : ''}
    </article>`).join('\n')}
  </div>
</div>`
});

/* ---------- stack ---------- */
const users = [...projects.map(p => [p.id, p.name, `var(--p-${p.id})`]), ['vrtelecom', 'VR Telecom', '#0a8f8a'], ['quicklink', 'Quick Link', '#d9291c']];
page({
  file: 'stack.html', kind: 'stack', current: 'stack.html', title: 'Stack, Navin Sharma', desc: 'The tools Navin Sharma works with, from LangGraph and FastAPI to Swift and Kotlin, and the projects each one was used in.',
  body: `<section class="cover stack-cover">
  <div class="pins stage" data-pins></div>
  <div class="keys">${stack.map((g, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${g.name}</button>`).join('')}</div>
  <div class="cover-in">
    <h1>Stack</h1>
    <p class="lead">Mobile first, then machine learning, now agents. Press a key to see what is in it.</p>
    <p class="key-out" aria-live="polite"></p>
  </div>
</section>
<section class="plain">
  <div class="wrap">
    <div class="demo-head">${fill('What went where')}<p>Under each tool is where I used it. Pick a project or job to see its full set.</p></div>
    <div class="legend chips" role="group" aria-label="Highlight tools by project or job">${users.map(u => `<button type="button" data-u="${u[0]}" aria-pressed="false">${u[1]}</button>`).join('')}</div>
    <div class="matrix">
${stack.map((g, i) => `      <section id="g${i}"><h3>${up(g.name)}</h3><ul>${g.tools.map(t => { const u = t[1].split(' ').filter(Boolean); return `<li data-u="${t[1]}">${t[0]}${u.length ? `<small>${u.map(x => users.find(y => y[0] === x)[1]).join(', ')}</small>` : ''}</li>`; }).join('')}</ul></section>`).join('\n')}
    </div>
  </div>
</section>`
});

/* ---------- about ---------- */
page({
  file: 'about.html', kind: 'about', current: 'about.html', title: 'About Navin Sharma', desc: 'Navin Sharma is an engineer in Noida, India. Native mobile development first, generative AI since, and an interest in making both feel simple.',
  body: `<section class="cover about-cover">
  <div class="pins stage" data-pins data-portrait="${site.portrait}"></div>
  <div class="cover-in">
    <h1>I like the part where it starts to feel simple.</h1>
    <p class="lead">I’m Navin, an engineer in Noida. I turn complicated problems into things people can use without thinking about them.</p>
    <div class="row"><label class="btn file"><input type="file" accept="image/*">Put a photo on the pins</label><button class="link" type="button" data-reset hidden>Bring my initials back</button></div>
    <p class="fine">Choose or drop any picture. It stays in your browser.</p>
  </div>
</section>
<section class="plain">
  <div class="wrap story">
    ${fill('From apps to agents')}
    <div>
      <p>My work began with native mobile development. Over 13 years it has grown to include a global calling platform, e-commerce, and AI systems that retrieve, reason and respond.</p>
      <p>Today I bring the two together. Mobile taught me to care about the last few milliseconds and the smallest screen. Generative AI needs the same care: grounded answers, sensible fallbacks, and a way to see what the system is doing.</p>
      <p>I work with Swift and SwiftUI, Python and FastAPI, LangGraph and retrieval pipelines, and I aim for software that is maintainable, observable and ready for production.</p>
    </div>
  </div>
</section>
<section class="plain tint">
  <div class="wrap two">
    <div>${fill('Education')}
      <ul class="edu"><li><b>Master of Computer Applications</b><span>Uttar Pradesh Technical University, Lucknow</span><time>2011</time></li><li><b>Bachelor of Science, Computer Science</b><span>Chhatrapati Shahu Ji Maharaj University, Kanpur</span><time>2007</time></li></ul></div>
    <div>${fill('Certifications')}
      <ul class="edu"><li><b>Professional Certification in iOS Development</b></li><li><b>Generative AI Certifications</b></li><li><b>Advanced iOS Development</b></li><li><b>Python Using AI Tools</b></li></ul></div>
  </div>
</section>`
});

/* ---------- contact ---------- */
page({
  file: 'contact.html', kind: 'contact', current: 'contact.html', footer: false, title: 'Contact Navin Sharma', desc: 'Get in touch with Navin Sharma about AI systems, mobile apps or a role. Email, phone and LinkedIn.',
  body: `<section class="cover contact-cover">
  <div class="pins stage" data-pins></div>
  <div class="cover-in">
    <h1>Say hello</h1>
    <form class="hello" action="mailto:${site.email}">
      <label for="n">Your name</label>
      <input id="n" name="n" type="text" maxlength="14" autocomplete="given-name" placeholder="Type it and watch the pins">
      <fieldset><legend>It’s about</legend>
        ${['An AI system', 'A mobile app', 'A role', 'Something else'].map((t, i) => `<label class="opt"><input type="radio" name="t" value="${t}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}
      </fieldset>
      <button class="btn" type="submit">Write the email</button>
      <p class="fine">Opens your email app with the first lines filled in.</p>
    </form>
    <ul class="ways">
      <li><a class="link" href="mailto:${site.email}">${site.email}</a> <button type="button" class="copy" data-copy="${site.email}">Copy</button></li>
      <li><a class="link" href="tel:${site.tel}">${site.phone}</a></li>
      <li><a class="link" href="${site.linkedin}" target="_blank" rel="noopener">LinkedIn</a> <a class="link" href="${site.resume}" target="_blank" rel="noopener">Résumé (PDF)</a></li>
    </ul>
  </div>
</section>`
});

/* ---------- passages for the résumé search ---------- */
const P = [];
const add = (where, href, list) => list.forEach(t => P.push([t, where, href]));
add('Summary', 'about.html', ['Senior mobile and generative AI engineer with 13 years of software engineering experience, based in Noida, India.']);
[...jobs].reverse().forEach(j => (j.groups || [[null, j.points]]).forEach(g => add(`${j.role}, ${j.company}`, `experience.html#${j.id}`, g[1])));
projects.forEach(p => add(p.name, p.file, p.points));
stack.forEach((g, i) => add(`Stack, ${g.name}`, `stack.html#g${i}`, [`${g.name}: ${g.tools.map(t => t[0]).join(', ')}.`]));
add('Education', 'about.html', ['Master of Computer Applications (MCA), Uttar Pradesh Technical University, Lucknow, 2011.', 'Bachelor of Science in Computer Science, Chhatrapati Shahu Ji Maharaj University, Kanpur, 2007.']);
add('Certifications', 'about.html', ['Professional Certification in iOS Development, Generative AI Certifications, Advanced iOS Development, Python Using AI Tools.']);
fs.writeFileSync(path.join(out, 'data.js'), `/* made by build.mjs */\nwindow.SITE=${JSON.stringify({ projects: projects.map(p => ({ id: p.id, name: p.name })), jobs: jobs.map(j => ({ id: j.id })), stack: stack.map(g => ({ name: g.name, tools: g.tools.map(t => t[0]) })), passages: P })};\n`);
for (const f of fs.readdirSync(out).filter(f => f.endsWith('.html') && !f.startsWith('_'))) { const q = path.join(out, f); fs.writeFileSync(q, fs.readFileSync(q, 'utf8').replace('<script src="pins.js" defer>', '<script src="data.js" defer></script>\n<script src="search.js" defer></script>\n<script src="pins.js" defer>')); }
/* ---------- what the chatbot is allowed to know, and nothing else ---------- */
const F = [...P];
const say = (where, href, list) => list.forEach(t => F.push([t, where, href]));
say('About Navin', 'about.html', [`His name is ${site.name}. He is a ${site.title[0].toLowerCase() + site.title.slice(1)} based in ${site.place}.`, ...home.forChat, `He works on: ${home.does.join(', ')}.`, `He has worked at ${jobs.length} companies: ${[...jobs].reverse().map(j => j.company).join(', ')}.`, `He has more than 3.8 years of hands-on generative AI work.`]);
jobs.forEach(j => say(`Experience, ${j.company}`, `experience.html#${j.id}`, [`${j.role} at ${j.company}, ${j.dates}. Location: ${j.place}.${j.dates.includes('now') ? ' This is his current job.' : ''}`]));
say('Projects', 'work.html', [`The site shows ${projects.length} projects: ${projects.map(p => p.name).join(', ')}.`]);
projects.forEach(p => say(p.name, p.file, [`${p.name} (${p.kind}): ${p.lead}`, `${p.name} was built with ${p.tags.join(', ')}.`, ...(p.link ? [`${p.name} is available on Google Play. The link is on the project page.`] : [])]));
say('Contact', 'contact.html', [`Email: ${site.email}. Phone: ${site.phone}. LinkedIn and a contact form are on the contact page.`, 'His résumé can be downloaded with the Download CV button at the top of every page.']);
const facts = F.map((f, i) => ({ id: 'F' + (i + 1), text: f[0], where: f[1], href: f[2] }));
fs.writeFileSync(path.join(root, 'server/facts.mjs'), `// Made by build.mjs from src/content.mjs. Everything the chatbot knows.\nexport const facts = ${JSON.stringify(facts, null, 1)};\n`);
fs.writeFileSync(path.join(root, 'vercel.json'), JSON.stringify({ $schema: 'https://openapi.vercel.sh/vercel.json', framework: null, buildCommand: '', outputDirectory: 'dist', functions: { 'api/chat.js': { maxDuration: 20 } }, headers: [{ source: '/(.*)', headers: Object.entries(headers).map(([key, value]) => ({ key, value })) }] }, null, 2) + '\n');
console.log('Pages written:', fs.readdirSync(out).filter(f => f.endsWith('.html') && !f.startsWith('_')).join(', '), '| passages:', P.length);
