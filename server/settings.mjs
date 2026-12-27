import fs from 'node:fs';
import path from 'node:path';
/* Reads settings.env. TextEdit may add curly quotes or save it as settings.env.txt, so allow for both. */
export function readSettings(root) {
  for (const name of ['settings.env', 'settings.env.txt', '.env']) {
    let text; try { text = fs.readFileSync(path.join(root, name), 'utf8'); } catch { continue; } const out = {};
    for (const line of text.split(/\r?\n/)) { const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)$/); if (m) out[m[1]] = m[2].replace(/[\u0000-\u001f\u007f-\u00a0\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, ' ').trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim(); }
    return Object.fromEntries(Object.entries(out).filter(e => e[1]));
  }
  return {};
}
/* settings.env wins over anything already set in the Terminal, so an old key there can't take over. */
export function localEnv(root) { return { ...process.env, ...readSettings(root) }; }
