// Decodes assets/*.webp.b64 (base64 text stored in Git, because the GitHub
// connector only pushes UTF-8 text) into real binary assets/*.webp files.
// Run automatically by the Netlify build (see netlify.toml) and locally
// with `node scripts/decode-assets.js`. No secrets involved.
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'assets');
let n = 0;
for (const f of fs.readdirSync(dir)) {
  if (!f.endsWith('.webp.b64')) continue;
  const out = path.join(dir, f.slice(0, -4));
  const b64 = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\s+/g, '');
  fs.writeFileSync(out, Buffer.from(b64, 'base64'));
  n++;
}
console.log('decoded', n, 'artwork images into assets/*.webp');
