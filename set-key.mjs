// Puts the key you just copied into settings.env, then checks it: node set-key.mjs
// The key is never printed.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const file = path.join(path.dirname(fileURLToPath(import.meta.url)), 'settings.env');
let key = ''; try { key = execFileSync('pbpaste', { encoding: 'utf8' }).trim(); } catch { console.log('This command works on a Mac only. Paste the key into settings.env by hand.'); process.exit(1); }
if (!/^(AQ\.|AIza)[A-Za-z0-9._-]{20,120}$/.test(key)) { console.log('\nThe last thing you copied is not a Gemini key, so nothing was changed.\nIn AI Studio press the copy button next to the key, then type this command again:\n\n   node set-key.mjs\n'); process.exit(1); }
let text = ''; try { text = fs.readFileSync(file, 'utf8'); } catch { /* made below */ }
const line = 'GEMINI_API_KEY=' + key; text = /^\s*GEMINI_API_KEY\s*=.*$/m.test(text) ? text.replace(/^\s*GEMINI_API_KEY\s*=.*$/m, () => line) : `${text.trimEnd()}\n${line}\n`.trimStart();
fs.writeFileSync(file, text, { mode: 0o600 }); console.log('\nKey saved in settings.env.');
await import('./check-chat.mjs');
