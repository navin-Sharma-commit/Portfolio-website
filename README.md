# Navin Sharma, portfolio

Twelve static pages in black, white, orange and lime, with real-time 3D pins. Plain HTML, CSS and JavaScript, no packages, plus an AI assistant you can type or talk to.

## See it

    node local-server.mjs

Then open http://localhost:4173. You need Node 20 or newer from https://nodejs.org. Double-clicking `dist/index.html` also works, but without the AI: the chat then falls back to searching your résumé.

## Turn on the chatbot

1. Make a key at https://aistudio.google.com/apikey.
2. Open `settings.env` in TextEdit, paste the key straight after `GEMINI_API_KEY=` and save.
3. Run `node check-chat.mjs`. It asks six test questions with your key and tells you if anything is wrong.
4. Run `node local-server.mjs` and try it.

Never put the key in `dist`, in a chat, in an email or on GitHub. If it leaks, delete it in AI Studio and make a new one.

## Put it online

The chatbot needs a host that can run a small server function, because the key must stay on the server. A static-only host shows the site, but the chat only searches the résumé there. The project is ready for Vercel:

1. In this folder run `npx vercel`. `settings.env` is never uploaded.
2. In the Vercel project, open Settings, then Environment Variables. Add `GEMINI_API_KEY` with your key and mark it as sensitive.
3. Run `npx vercel --prod`.

Then set a monthly spend cap in AI Studio, on the Spend page. Google says it can lag by about ten minutes.

## How the chatbot stays safe

- The key is read only in `server/chat-core.mjs`, on the server. It is sent to Google in a header and never to the browser.
- It knows only `server/facts.mjs`, which `build.mjs` makes from `src/content.mjs`. To teach it something, edit `src/content.mjs` and build.
- Gemini must name the facts behind each answer. The server drops answers with no real fact, with numbers that are not in the facts, with links, or with parts of its own instructions. Off-topic questions always get a fixed reply.
- Requests from other websites are refused. Each visitor gets 8 questions a minute and 60 a day, and the whole site 500 a day. These counts live in memory, so on Vercel they reset when a new copy of the function starts. The spend cap is the real limit on cost.
- Questions are not logged. On Google's free tier, Google may use them to improve its products, so the chat window asks visitors to leave out private details.
- Every page is served with a strict content security policy and related headers from `server/headers.mjs`.
- Voice uses the browser's own speech recognition, which works in Chrome, Edge and Safari. The microphone is only on while the wave is moving.

## Change it

Words, projects, jobs and skills are all in `src/content.mjs`. After editing, run `node build.mjs` to rewrite the pages in `dist`. Edits made directly to the HTML files work too, but the next build replaces them.

| File | What it does |
| --- | --- |
| `src/content.mjs` | All text and data |
| `build.mjs` | Turns the content into pages, and holds the About page text |
| `dist/style.css` | Layout and colours |
| `dist/pins.js` | The 3D pin screen, its shapes and colour themes |
| `dist/demos.js` | The demos on the project pages |
| `dist/app.js` | Navigation and page behaviour |
| `dist/chat.js` | The chat window and voice |
| `server/`, `api/chat.js` | The private side of the chatbot |
| `settings.env` | Your Gemini key. Keep it private |

## Add your photo

1. For the big Home picture, use a cut-out with a transparent background (PNG or WebP). Save it as `dist/assets/navin-cutout.png` and set `heroPhoto: 'assets/navin-cutout.png'` in `src/content.mjs`. It replaces the 3D pins in front of the word ENGINEER.
2. For the tiles on Home and the pins on About, save an ordinary photo as `dist/assets/portrait.jpg` and set `portrait: 'assets/portrait.jpg'`.
3. Run `node build.mjs`.

The pins can only draw your saved photo when the site runs on a server, because browsers block it when the file is opened by double-click.

## Good to know

- The voice, agent and medical demos are scripted and say so. The résumé search is real and runs in the browser.
- The pin screen lowers its own detail on slower machines. The button in the header pauses motion, and the system's reduced-motion setting is respected.
- Earlier versions: `version-3-before-chat.zip` (this site without the chatbot), `version-2-pins.zip` (the colourful pin site) and `previous-version/` (the first one-page site).
- Company logos belong to their owners. Mona Sans is under the SIL Open Font License, see `dist/assets/mona-sans-license.txt`. Land shapes come from Natural Earth (public domain).
- `og:image` uses a relative path. Put your full domain in front of it in `build.mjs` once the site has an address.
