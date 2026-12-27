// Add portrait/gallery files here when ready. All other content comes from the supplied résumé.
const photos = { portrait: '', gallery: [] };
const companies = [
  { name: 'Intellias', logo: 'intellias.svg', short: 'intellias', role: 'Senior Gen AI Engineer', dates: 'Sep 2026 — Present', location: 'Spain (Remote) / India', work: ['Working on the zooplus iOS e-commerce application with Swift, SwiftUI, and UIKit.', 'Developing Product Detail Page features and improving app performance and stability.', 'Improving accessibility, including Dynamic Type support up to 200%, alongside testing and code reviews.'], stack: 'Swift · SwiftUI · UIKit · REST APIs · XCTest' },
  { name: 'VR Telecom', logo: 'vr-telecom.png', short: 'VR Telecom', role: 'Senior Mobile & Generative AI Engineer', dates: 'Dec 2019 — Jan 2026', location: 'Spain (Remote) / India', work: ['Led iOS and Android development for Mobimi, a global VoIP calling and eSIM platform.', 'Built RAG applications, streaming chatbots, voice assistants, and document intelligence pipelines.', 'Developed FastAPI services and worked on retrieval quality, token usage, evaluation, monitoring, and Docker deployment.'], stack: 'Swift · Kotlin · Python · LangChain · FastAPI · Docker' },
  { name: 'Quick Link Consultancy Pvt. Ltd.', logo: 'quicklink.png', short: 'QuickLink', role: 'Senior iOS Developer', dates: 'Apr 2018 — Oct 2019', location: 'India', work: ['Designed and delivered iOS applications with cross-functional teams.', 'Implemented MVVM/MVC, REST APIs, Firebase, and APNS notifications.', 'Performed unit testing and performance optimization, and mentored junior developers.'], stack: 'iOS · MVVM · REST APIs · Firebase · APNS' },
  { name: 'Kleward Consulting Pvt. Ltd.', short: 'Kleward', role: 'Senior iOS Developer', dates: 'Apr 2015 — Dec 2017', location: 'India', work: ['Built iOS applications from the ground up with third-party SDKs, REST APIs, and analytics.', 'Improved performance and stability while adopting new iOS frameworks and architecture patterns.'], stack: 'iOS · REST APIs · SDK Integration · Analytics' },
  { name: 'Myzeal IT Solution', short: 'MYZEAL', role: 'iOS Developer', dates: 'Feb 2014 — Apr 2015', location: 'India', work: ['Developed iOS features across multiple client applications.', 'Wrote unit tests, resolved performance bottlenecks, and improved application stability.'], stack: 'iOS · Unit Testing · Performance Optimization' }
];
const projects = [
  { title: 'Intelligence, working together.', name: 'Multi-Agent AI Assistant', category: 'ai', type: 'Agentic AI · Orchestration', image: 'agents.svg', description: 'Specialized agents that research, retrieve, and turn information into action.', tags: ['LangGraph', 'OpenAI', 'FastAPI'], points: ['Designed a LangGraph multi-agent system for research, document analysis, retrieval, and task execution.', 'Implemented shared state, conditional routing, tool calling, and agent-to-agent workflows.', 'Integrated RAG, conversation memory, error handling, and fallback mechanisms through FastAPI services.'] },
  { title: 'A world closer together.', name: 'Mobimi — Global Calls & eSIM', category: 'mobile', type: 'iOS & Android · Telecom', image: 'mobimi.svg', description: 'A global calling and eSIM experience, built for staying connected across borders.', tags: ['Swift', 'Kotlin / KMP', 'Linphone'], points: ['Developed international VoIP calling and eSIM management for iOS and Android.', 'Integrated Linphone SIP calling, eSIM provisioning, push notifications, contact sync, and chat.', 'Built MVVM architecture with REST APIs, Firebase Analytics, and Crashlytics; worked on store releases, battery usage, and network reliability.'], url: 'https://play.google.com/store/apps/details?id=com.vrmobi', link: 'View Mobimi on Google Play' },
  { title: 'Your documents. Clear answers.', name: 'Enterprise Document Intelligence', category: 'ai', type: 'Generative AI · Retrieval', image: 'rag.svg', description: 'Turning scattered documents into searchable, context-aware knowledge.', tags: ['LangChain', 'FAISS / ChromaDB', 'Python'], points: ['Built an end-to-end RAG pipeline for document ingestion, parsing, chunking, embeddings, retrieval, and LLM responses.', 'Supported PDF, DOCX, TXT, and web sources using OpenAI APIs and Hugging Face models.', 'Designed scalable FastAPI services and deployment pipelines with Docker and cloud infrastructure.'] },
  { title: 'A conversation that flows.', name: 'AI Voice Assistant', category: 'ai', type: 'Conversational AI · Voice', image: 'voice.svg', description: 'A speech-to-speech assistant connecting natural conversation with real-time intelligence.', tags: ['Whisper', 'Llama 3 / Groq', 'Streamlit'], points: ['Connected Whisper speech recognition, Llama 3 via Groq, and text-to-speech in an end-to-end assistant.', 'Supported voice and text input, streaming responses, context-aware prompts, and conversation memory.', 'Created a Streamlit interface and optimized inference pipelines for responsive interactions.'] },
  { title: 'Care in every interaction.', name: 'zooplus iOS App', category: 'mobile', type: 'iOS · E-commerce · At Intellias', image: 'zooplus.svg', description: 'Making everyday pet shopping more accessible, dependable, and intuitive.', tags: ['SwiftUI', 'UIKit', 'Accessibility'], points: ['Developing and maintaining features for the zooplus iOS e-commerce application at Intellias.', 'Enhancing the Product Detail Page and integrating backend services through REST APIs.', 'Improving accessibility with Dynamic Type support up to 200%, unit testing, debugging, and performance improvements.'] },
  { title: 'Context for complex reports.', name: 'MediScan AI', category: 'ai', type: 'Document AI · Medical Domain', image: 'mediscan.svg', description: 'Domain-focused retrieval and summarization for medical documents and reports.', tags: ['BioMedLM', 'RAG', 'Semantic Search'], points: ['Developed a medical-domain conversational assistant using BioMedLM, PubMed datasets, and retrieval-augmented generation.', 'Built medical document indexing, semantic search, and context-aware response generation.', 'Designed APIs and evaluation workflows to assess answer quality and reduce hallucinations. This is an engineering project overview, not a diagnostic service.'] }
];
const stack = [
  ['⌘', 'Agentic AI & LLMs', ['LangGraph','LangChain','OpenAI GPT-4','Claude','Llama 3','Mistral','Tool Calling','Agent Orchestration']],
  ['⌕', 'Retrieval & Language', ['RAG','LlamaIndex','FAISS','ChromaDB','Embeddings','Hugging Face','BERT / mBERT','Whisper']],
  ['⌁', 'Mobile Engineering', ['Swift','SwiftUI','UIKit','Objective-C','Kotlin','Core Data','Core ML','XCTest']],
  ['{ }', 'Backend & Data', ['Python','FastAPI','REST APIs','WebSockets','SQL','Pandas','NumPy','Spark / Kafka']],
  ['◈', 'Machine Learning', ['PyTorch','TensorFlow','Keras','Scikit-learn','XGBoost','TensorFlow Lite']],
  ['⊞', 'Cloud & Delivery', ['Docker','Kubernetes','MLflow','Kubeflow','Vertex AI','LangSmith','Git','Firebase']]
];
const $ = selector => document.querySelector(selector);
const tagList = tags => `<div class="tags">${tags.map(tag => `<span>${tag}</span>`).join('')}</div>`;
const logo = company => company.logo ? `<img src="assets/${company.logo}" alt="${company.name} logo" loading="lazy">` : `<span class="word-logo">${company.short}</span>`;
$('#company-strip').innerHTML = companies.map(company => `<div class="company-mark" title="${company.name}">${logo(company)}</div>`).join('');
$('#experience-list').innerHTML = companies.map((company, i) => `<details class="job" ${i === 0 ? 'open' : ''}><summary>${company.logo ? `<img class="job-logo" src="assets/${company.logo}" alt="${company.name} logo" loading="lazy">` : `<span class="job-initials">${company.short}</span>`}<div><h3>${company.role}</h3><p class="job-company">${company.name}</p></div><span class="job-date">${company.dates}</span><span class="job-toggle" aria-hidden="true">+</span></summary><div class="job-body"><p><strong>${company.location}</strong></p><ul>${company.work.map(item => `<li>${item}</li>`).join('')}</ul><p>${company.stack}</p></div></details>`).join('');
$('#stack-grid').innerHTML = stack.map(([icon, title, items]) => `<div class="stack-group"><h3><span class="stack-icon" aria-hidden="true">${icon}</span>${title}</h3><div class="stack-tools">${items.map(item => `<span>${item}</span>`).join('')}</div></div>`).join('');

const track = $('#project-track');
function renderProjects(filter = 'all') {
  const visible = projects.filter(project => filter === 'all' || project.category === filter);
  track.innerHTML = visible.map((project, index) => `<article class="project-card" style="--card-index:${index}"><button class="project-image" data-project="${projects.indexOf(project)}" aria-label="Explore ${project.name}"><img src="assets/${project.image}" alt="Illustrative visual for ${project.name}" loading="lazy" width="800" height="520"><span class="project-open">Explore project +</span></button><p class="project-meta">${project.type}</p><h3>${project.title}</h3><p>${project.description}</p>${tagList(project.tags)}</article>`).join('');
  track.scrollTo({ left: 0, behavior: 'instant' });
  $('#project-count').textContent = `${visible.length} projects`;
  requestAnimationFrame(updateControls);
}
function updateControls() {
  $('#previous-project').disabled = track.scrollLeft < 5;
  $('#next-project').disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 5;
}
$('.filters').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  document.querySelectorAll('.filters button').forEach(item => { item.classList.toggle('active', item === button); item.setAttribute('aria-pressed', item === button); });
  renderProjects(button.dataset.filter);
});
let reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
function moveCarousel(element, direction) { element.scrollBy({ left: direction * (element.firstElementChild.getBoundingClientRect().width + 28), behavior: reducedMotion ? 'instant' : 'smooth' }); }
$('#previous-project').onclick = () => moveCarousel(track, -1);
$('#next-project').onclick = () => moveCarousel(track, 1);
track.addEventListener('scroll', updateControls, { passive: true });
window.addEventListener('resize', updateControls, { passive: true });
const dialog = $('#project-dialog');
track.addEventListener('click', event => {
  const button = event.target.closest('[data-project]');
  if (!button) return;
  const project = projects[button.dataset.project];
  $('#dialog-content').innerHTML = `<img class="dialog-image" src="assets/${project.image}" alt="Illustrative visual for ${project.name}"><div class="dialog-body"><p class="eyebrow">${project.type}</p><h2 id="dialog-title">${project.name}</h2><p>${project.description}</p><ul>${project.points.map(point => `<li>${point}</li>`).join('')}</ul>${tagList(project.tags)}${project.url ? `<a class="button" href="${project.url}" target="_blank" rel="noopener noreferrer">${project.link}</a>` : ''}</div>`;
  dialog.showModal();
  document.body.style.overflow = 'hidden';
});
$('.dialog-close').onclick = () => dialog.close();
dialog.addEventListener('click', event => { if (event.target === dialog) { const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close(); } });
dialog.addEventListener('close', () => { document.body.style.overflow = ''; });
const menu = $('.menu-toggle');
function closeMenu() { menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', 'Open menu'); $('#navigation').classList.remove('open'); }
menu.onclick = () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', open); menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); $('#navigation').classList.toggle('open', open); };
$('#navigation').addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
$('#copy-email').onclick = async () => {
  try { await navigator.clipboard.writeText('navin.sharma780@gmail.com'); $('#copy-email').textContent = 'Copied!'; $('#copy-status').textContent = 'Email address copied.'; }
  catch { $('#copy-status').textContent = 'Please select and copy the email address, or use the email link.'; $('#copy-email').textContent = 'Select email to copy'; }
  setTimeout(() => { $('#copy-email').textContent = 'Copy email'; }, 3000);
};
if (photos.portrait) $('.portrait-placeholder').innerHTML = `<img class="hero-portrait-img" src="${photos.portrait}" alt="Navin Sharma" fetchpriority="high">`;
if (photos.gallery.length) {
  $('#photo-section').hidden = false;
  $('#photo-track').innerHTML = photos.gallery.map(photo => `<img src="${photo.src}" alt="${photo.alt}" loading="lazy">`).join('');
  $('#previous-photo').onclick = () => moveCarousel($('#photo-track'), -1);
  $('#next-photo').onclick = () => moveCarousel($('#photo-track'), 1);
}
if ('IntersectionObserver' in window && !reducedMotion) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.remove('pending'); observer.unobserve(entry.target); } }), { threshold: .07 });
  document.querySelectorAll('.section-head, .stack-group, .about-copy, .job, .company-mark').forEach((element, index) => { element.classList.add('reveal', 'pending'); element.style.setProperty('--reveal-delay', `${index % 3 * 75}ms`); observer.observe(element); });
}
$('#year').textContent = new Date().getFullYear();
renderProjects();

// One scroll frame updates the hero, text treatment, and reading progress.
const heroArt = $('#hero-portrait');
const manifesto = $('.manifesto');
const contact = $('#contact');
const clamp = value => Math.max(0, Math.min(1, value));
let scrollQueued = false;
function updateScrollMotion() {
  scrollQueued = false;
  const y = window.scrollY;
  const height = window.innerHeight;
  document.documentElement.style.setProperty('--page-progress', clamp(y / Math.max(1, document.documentElement.scrollHeight - height)));
  if (reducedMotion) return;
  if (y < height * 1.5) heroArt.style.setProperty('--lift', `${Math.min(y * .075, 45)}px`);
  const bounds = manifesto.getBoundingClientRect();
  if (bounds.top < height && bounds.bottom > 0) {
    const progress = clamp((height * .8 - bounds.top) / (height * .85));
    manifesto.style.setProperty('--phrase-progress', progress);
    manifesto.style.setProperty('--phrase-shift', `${(1 - progress) * (innerWidth < 560 ? 18 : 65)}px`);
    manifesto.style.setProperty('--star-turn', `${progress * 150}deg`);
  }
  const contactTop = contact.getBoundingClientRect().top;
  if (contactTop < height) contact.style.setProperty('--contact-turn', `${clamp((height - contactTop) / height) * 110}deg`);
}
function queueScrollMotion() { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateScrollMotion); } }
window.addEventListener('scroll', queueScrollMotion, { passive: true });
window.addEventListener('resize', queueScrollMotion, { passive: true });
updateScrollMotion();
$('.hero-switch').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const mobile = button.dataset.scene === 'mobile';
  heroArt.dataset.scene = button.dataset.scene;
  document.querySelectorAll('.hero-switch button').forEach(item => { item.classList.toggle('active', item === button); item.setAttribute('aria-pressed', item === button); });
  if (!photos.portrait) {
    $('#hero-node-one').textContent = mobile ? 'SwiftUI' : 'LangGraph';
    $('#hero-node-two').textContent = mobile ? 'Kotlin' : 'Python';
    $('#hero-art-caption').innerHTML = mobile ? 'Built for people.<br>Made to feel natural.' : 'A little code.<br>A lot of possibility.';
  }
});
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  function tilt(element, event, strength, xName, yName) {
    if (reducedMotion) return;
    const box = element.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - .5;
    const y = (event.clientY - box.top) / box.height - .5;
    element.style.setProperty(xName, `${-y * strength}deg`);
    element.style.setProperty(yName, `${x * strength}deg`);
    element.style.setProperty('--pointer-x', `${(x + .5) * 100}%`);
    element.style.setProperty('--pointer-y', `${(y + .5) * 100}%`);
  }
  heroArt.addEventListener('pointermove', event => tilt(heroArt, event, 9, '--tilt-x', '--tilt-y'));
  heroArt.addEventListener('pointerleave', () => { heroArt.style.setProperty('--tilt-x', '0deg'); heroArt.style.setProperty('--tilt-y', '0deg'); });
  track.addEventListener('pointermove', event => { const card = event.target.closest('.project-image'); if (card) tilt(card, event, 5, '--card-x', '--card-y'); });
  track.addEventListener('pointerout', event => { const card = event.target.closest('.project-image'); if (card && !card.contains(event.relatedTarget)) { card.style.setProperty('--card-x', '0deg'); card.style.setProperty('--card-y', '0deg'); } });
  document.querySelectorAll('.button').forEach(button => {
    button.addEventListener('pointermove', event => { if (reducedMotion) return; const box = button.getBoundingClientRect(); button.style.setProperty('--magnet-x', `${(event.clientX - box.left - box.width / 2) * .1}px`); button.style.setProperty('--magnet-y', `${(event.clientY - box.top - box.height / 2) * .14}px`); });
    button.addEventListener('pointerleave', () => { button.style.setProperty('--magnet-x', '0px'); button.style.setProperty('--magnet-y', '0px'); });
  });
}
const motionButton = $('#motion-toggle');
function setMotion(paused) {
  reducedMotion = paused;
  document.body.classList.toggle('motion-paused', paused);
  motionButton.setAttribute('aria-label', paused ? 'Resume animations' : 'Pause animations');
  motionButton.setAttribute('aria-pressed', paused);
  motionButton.title = paused ? 'Resume animations' : 'Pause animations';
  if (!paused) queueScrollMotion();
}
setMotion(reducedMotion);
motionButton.onclick = () => setMotion(!reducedMotion);
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', event => setMotion(event.matches));
