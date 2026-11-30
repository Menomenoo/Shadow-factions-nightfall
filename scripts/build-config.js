// Injects SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY from the environment
// into config.js at build time. Reads a local .env file if present (dev only).
// Never injects a secret / service-role key — only the publishable key,
// which is safe to ship in client code.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const envFile = path.join(root, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.+?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}
const url = process.env.SUPABASE_URL || '';
const key = process.env.SUPABASE_PUBLISHABLE_KEY || '';
const cfgPath = path.join(root, 'config.js');
let cfg = fs.readFileSync(cfgPath, 'utf8');
cfg = cfg.replace('__SUPABASE_URL__', url);
cfg = cfg.replace('__SUPABASE_PUBLISHABLE_KEY__', key);
fs.writeFileSync(cfgPath, cfg);
console.log('config.js built. Supabase URL set:', Boolean(url), '| publishable key set:', Boolean(key));
if (!url || !key) console.warn('WARNING: SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY missing — the game will show a config warning until Netlify env vars are set.');
