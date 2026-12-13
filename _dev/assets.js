// Tải toàn bộ tài nguyên (ảnh, font, audio, animate.css) từ trang gốc về thư mục dự án.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const h = fs.readFileSync(path.join(ROOT, 'page.html'), 'utf8');
const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'event_data.json'), 'utf8'));
const rules = JSON.parse(fs.readFileSync(path.join(ROOT, 'rules.json'), 'utf8'));

// id phần tử -> tên file ảnh
const IMAGES = {
  o186e2jo: 'flower', ddw2g4s5: 'hero-bg', z2j6pae9: 'hero-decor',
  '3ix4x4bv': 'countdown-photo', jagbuzf6: 'bride', rfur2w34: 'groom', ygy227yv: 'divider',
  tau33igw: 'album-1', '11vmadhl': 'album-2', '75cpqx9z': 'album-3', lsoikk4o: 'album-4',
  ckrig35s: 'album-5', szglvgx1: 'album-6', qic7pzee: 'album-7',
  xjpeqofq: 'gift-qr', q893gtlr: 'thanks-photo', yvchzu74: 'popup-qr'
};

function bgUrl(id) {
  const r = rules.find(r => r[0] === `#w-${id} .image-background`);
  if (!r) return null;
  const m = r[1].match(/url\(\"?(https?:[^)\"]+)\"?\)/);
  return m ? m[1] : null;
}
function ext(u) {
  if (/\/fwebp/.test(u)) return 'webp';
  const m = u.match(/t:image\/(\w+)/);
  return m ? (m[1] === 'jpeg' ? 'jpg' : m[1]) : 'jpg';
}
async function dl(url, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(res.status + ' ' + url);
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  console.log('OK', path.relative(ROOT, dest), fs.statSync(dest).size);
}
(async () => {
  const manifest = {};
  for (const [id, name] of Object.entries(IMAGES)) {
    const u = bgUrl(id) || (d.runtime.vm[id].specials || {}).src;
    if (!u) { console.log('NOURL', id); continue; }
    const f = `image/${name}.${ext(u)}`;
    manifest[id] = f;
    try { await dl(u, path.join(ROOT, f)); } catch (e) { console.log('FAIL', id, e.message); }
  }
  fs.writeFileSync(path.join(ROOT, 'manifest.json'), JSON.stringify(manifest, null, 1));
  // og + favicon
  const og = h.match(/property="og:image" content="([^"]+)"/)[1];
  try { await dl(og, path.join(ROOT, 'image/og-image.jpg')); } catch (e) { console.log('FAIL og', e.message); }
  // audio
  const au = h.match(/<audio id="bgm">\s*<source src="([^"]+)"/)[1];
  try { await dl(au, path.join(ROOT, 'audio/music.mp3')); } catch (e) { console.log('FAIL audio', e.message); }
  // fonts
  const fonts = {
    'HoaTay1.ttf': /font-family:\s*"hoa tay 1";\s*src:\s*url\("([^"]+)"/,
    'MTD.woff': /font-family:\s*"MTD";\s*src:\s*url\("([^"]+)"/,
    'Lora-Regular.ttf': /font-family:\s*"Lora-Regular.ttf";\s*src:\s*url\("([^"]+)"/,
    'PinyonScript-Regular.ttf': /font-family:\s*"PinyonScript-Regular.ttf";\s*src:\s*url\("([^"]+)"/
  };
  for (const [f, re] of Object.entries(fonts)) {
    const m = h.match(re); if (!m) { console.log('NOFONT', f); continue; }
    try { await dl(m[1], path.join(ROOT, 'fonts', f)); } catch (e) { console.log('FAIL font', f, e.message); }
  }
  try { await dl('https://api.webcake.io/animate/animatev4.css?v=1', path.join(ROOT, 'css/animate.css')); } catch (e) { console.log('FAIL animate', e.message); }
})();

