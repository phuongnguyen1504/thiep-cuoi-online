// Sinh index.html + css/style.css từ trang gốc (chạy 1 lần để dựng khung). Nội dung thật nằm ở data/content.json
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const rules = JSON.parse(rd('rules.json'));
const manifest = JSON.parse(rd('manifest.json'));
let body = rd('body.txt');

/* ---------- 1. Khối HTML ---------- */
function blockRange(html, id) {
  const k = html.indexOf(`id="w-${id}"`);
  if (k < 0) return null;
  const start = html.lastIndexOf('<div', k);
  let depth = 0, i = start;
  const re = /<div\b|<\/div>/g;
  re.lastIndex = start;
  let m;
  while ((m = re.exec(html))) {
    if (m[0] === '</div>') { depth--; if (depth === 0) return [start, re.lastIndex]; } else depth++;
  }
  return null;
}
function removeBlock(id) {
  const r = blockRange(body, id);
  if (!r) { console.log('!! missing block', id); return; }
  body = body.slice(0, r[0]) + body.slice(r[1]);
}
function editBlock(id, fn) {
  const r = blockRange(body, id);
  if (!r) { console.log('!! missing block', id); return; }
  body = body.slice(0, r[0]) + fn(body.slice(r[0], r[1])) + body.slice(r[1]);
}

// bỏ wrapper ngoài
body = body.replace(/<SCRIPT\/>/g, '').replace(/<audio[\s\S]*?<\/audio>/g, '');
body = body.replace(/<body[^>]*>/, '').replace(/<\/body>[\s\S]*$/, '').replace(/<\/html>/, '');
body = body.replace(/<div id='webcake-alert-msg'[^>]*><\/div>/, '');
body = body.replace(/\s+lazy"/g, '"').replace(/ lazy /g, ' ');
body = body.replace(/<div\s+id=/g, '<div id=').replace(/ class="com-section"data-section >/g, ' class="com-section" data-section>');
body = body.replace(/ >/g, '>');
body = body.replace('<div class="pageview">', '<div class="sections">');

// Xoá: nhóm nhạc gốc (làm lại bằng nút riêng), icon footer, các ô lịch tĩnh
['nhz0pre1', 'tza8jjru', 'beud8pfx', 'au0o7yap'].forEach(id => body.includes(`id="w-${id}"`) && removeBlock(id));
const calRemove = ['s38fd418','8hmzfylk','vkr0bqjw','b8s37b5r','zgdn7e75','idkxn3ox','xicmrpih',
  '1k3xwuzl','lqxk6zo4','vg8zgr93','skgye9vp','skjsk5r1','2gdbp392','irww6dt9','ym9jvda9','llwn8bcy','bk58gxt0','rybb3cdf','j1s46z4x','ket49w69',
  '7kse2tnj','w53twjbj','a7y29hxz','pum53zw0','bh6q1bfi','hzhqhvp7','1btfau53','rk5f9hx9','tsbk7n9d','e4qmxh9n','gq071fw4','52z5wgl3','zil03tg4','na517v4j',
  'd92cp9sb','5b1ea64c','whly6pwm','287qatde'];
calRemove.forEach(removeBlock);
// chèn vùng lịch sau tiêu đề tháng
const gr = blockRange(body, 'grokn6ne');
body = body.slice(0, gr[1]) + '<div class="calendar" data-calendar></div>' + body.slice(gr[1]);

// bindings
const TEXT = {
  s654xrsx: 'hero.names', '1k9b6fil': 'wedding.date|date', ybwixb31: 'hero.subtitle', hi8bzneo: 'hero.tagline',
  grokn6ne: 'calendar.titleFormat|calTitle',
  '63zn2g7u': 'invitation.intro', upnuhfxd: 'invitation.names',
  dyfonbab: 'invitation.bride|family', h8gca6ok: 'invitation.groom|family',
  n58nrenm: 'events.0.title', '83cyu6gp': 'events.0|eventTime', ho9ncvzo: 'events.0|eventDate', irm7cyh4: 'events.0.lunarDate',
  ognthsn9: 'events.0.venue', unx16u7i: 'events.0.address',
  '1f8kucgp': 'events.1.title', ae3x4wr2: 'events.1|eventTime', kg07lwaw: 'events.1|eventDate', j9jwg2yh: 'events.1.lunarDate',
  bfswf6ev: 'events.1.venue', jtqdyxty: 'events.1.address',
  'rr1x5d5w': 'album.title',
  jgaxat9v: 'rsvp.message',
  gxdzbk86: 'gift.title', '25p5kq8l': 'gift.accountName', nuho1a5w: 'gift.bank', '5pggmvek': 'gift.message',
  uznnvyfx: 'thanks.message', j9jj5u4z: 'thanks.title',
  '83bpzjrw': 'footer.text'
};
const IMG = {
  ddw2g4s5: 'hero.background', o186e2jo: 'hero.flower', '3r6kdhz1': 'hero.flower', z2j6pae9: 'hero.decor',
  '3ix4x4bv': 'countdown.photo', jagbuzf6: 'invitation.bridePhoto', rfur2w34: 'invitation.groomPhoto', ygy227yv: 'invitation.divider',
  tau33igw: 'album.photos.0', '11vmadhl': 'album.photos.1', '75cpqx9z': 'album.photos.2', lsoikk4o: 'album.photos.3',
  ckrig35s: 'album.photos.4', szglvgx1: 'album.photos.5', qic7pzee: 'album.photos.6',
  xjpeqofq: 'gift.qr', q893gtlr: 'thanks.photo'
};
for (const [id, spec] of Object.entries(TEXT)) {
  const [p, fmt] = spec.split('|');
  const attrs = `data-bind="${p}"` + (fmt ? ` data-fmt="${fmt}"` : '');
  editBlock(id, blk => blk.replace(/(<h\d class="text-block-css[^"]*")([^>]*>)([\s\S]*?)(<\/h\d>)/, (m, a, b, c, d) => `${a} ${attrs}${b}${d}`));
}
for (const [id, p] of Object.entries(IMG)) {
  editBlock(id, blk => blk.replace(/(<div class="image-background[^"]*")/, `$1 data-img="${p}"`));
}
// nút "xem bản đồ"
[['egmpznx7', 0], ['n8glp3kt', 1]].forEach(([id, i]) => editBlock(id, blk =>
  blk.replace('<div class="com-button', `<div data-href="events.${i}.mapUrl" class="com-button`)
     .replace(/(<div class="button-text[^"]*")>([\s\S]*?)<\/div>/, `$1 data-bind="events.${i}.mapButton"></div>`)));
// nút gửi form
editBlock('gwfybvg1', blk => blk.replace(/(<div class="button-text[^"]*")>([\s\S]*?)<\/div>/, `$1 data-bind="rsvp.button"></div>`));
// ô nhập
const FIELDS = { qjbp8h2i: 'rsvp.fields.name', lgs3c5vv: 'rsvp.fields.relation', '95o7z0z6': 'rsvp.fields.wish' };
for (const [id, p] of Object.entries(FIELDS)) {
  editBlock(id, blk => blk.replace(/placeholder='[^']*'/, `data-placeholder="${p}"`).replace('<input ', '<input required '));
}
editBlock('m0tg5sjf', blk => blk.replace(/<select([^>]*)>[\s\S]*?<\/select>/, `<select$1 required data-select="rsvp.fields.attend"></select>`));
// khối đếm ngược
editBlock('pldjiggh', blk => blk
  .replace(/(countdown-item-day[^>]*>)<div>00<\/div><div class="text"([^>]*)>[^<]*</, '$1<div>00</div><div class="text"$2 data-bind="countdown.labels.day"><')
  .replace(/(countdown-item-hour[^>]*>)<div>00<\/div><div class="text"([^>]*)>[^<]*</, '$1<div>00</div><div class="text"$2 data-bind="countdown.labels.hour"><')
  .replace(/(countdown-item-minute[^>]*>)<div>00<\/div><div class="text"([^>]*)>[^<]*</, '$1<div>00</div><div class="text"$2 data-bind="countdown.labels.minute"><')
  .replace(/(countdown-item-second[^>]*>)<div>00<\/div><div class="text"([^>]*)>[^<]*</, '$1<div>00</div><div class="text"$2 data-bind="countdown.labels.second"><'));
// heart lịch: đánh dấu để JS định vị
editBlock('pcsw4a1i', blk => blk.replace('<div id="w-pcsw4a1i"', '<div data-cal-heart id="w-pcsw4a1i"'));
// giữ id section dễ đọc
body = body.replace('id="w-kmasbnuk"', 'id="w-kmasbnuk" data-section-calendar');

function pretty(h) {
  const VOID = /^<(br|input|img|source|meta|link|hr)\b/;
  const lines = h.replace(/>\s*</g, '>\n<').split('\n');
  let ind = 0; const out = [];
  for (let l of lines) {
    l = l.trim(); if (!l) continue;
    if (/^<\//.test(l)) ind = Math.max(0, ind - 1);
    out.push('  '.repeat(ind + 3) + l);
    if (/^<\w/.test(l) && !VOID.test(l) && !/\/>$/.test(l)) {
      const tag = l.match(/^<(\w+)/)[1];
      if (!new RegExp(`</${tag}>\\s*$`).test(l)) ind++;
    }
  }
  return out.join('\n');
}

const og = '';
const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>NGỌC DIỄM &amp; VIẾT HUYNH WEDDING</title>
  <meta name="description" content="Trân trọng kính mời Quý Khách đến dự và chung vui cùng gia đình chúng tôi!">
  <!-- Open Graph: các thẻ này phải nằm tĩnh trong HTML để Zalo/Facebook đọc được. Sửa tay khi đổi thiệp. -->
  <meta property="og:type" content="website">
  <meta property="og:title" content="NGỌC DIỄM &amp; VIẾT HUYNH WEDDING">
  <meta property="og:description" content="Trân trọng kính mời Quý Khách đến dự và chung vui cùng gia đình chúng tôi!">
  <meta property="og:image" content="image/og-image.jpg">
  <meta name="theme-color" content="#840b1e">
  <link rel="icon" href="image/og-image.jpg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Tinos:wght@400;700&family=Roboto:wght@400;700&display=swap">
  <link rel="stylesheet" href="css/animate.css">
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <div class="backdrop" aria-hidden="true"></div>

  <div class="stage" id="stage">
  <main class="pageview" id="app">
${pretty(body)}
  </main>
  </div>

  <!-- Nút bật/tắt nhạc -->
  <button class="music-btn" id="music-btn" type="button" aria-label="Bật/tắt nhạc" hidden>
    <svg class="ic-on" viewBox="0 0 24 24"><path d="M12 2c.43 0 .84.14 1.17.37 2.61 1.88 5.22 3.75 5.94 5.94.72 2.19-.11 4.69-1.61 7.19C20 9 13 7.5 13 7.5V18c0 2.21-2 4-4.5 4S4 20.21 4 18s2-4 4.5-4c.53 0 1.03.08 1.5.23V4a2 2 0 0 1 2-2z"/></svg>
    <svg class="ic-off" viewBox="0 0 24 24"><path d="M2 5.27 3.28 4 20 20.72 18.73 22 13 16.27V18c0 2.21-2 4-4.5 4S4 20.21 4 18s2-4 4.5-4c.53 0 1.03.08 1.5.23v-.96l-8-8M12 2c.43 0 .84.14 1.17.37 2.61 1.88 5.22 3.75 5.94 5.94.72 2.19-.11 4.69-1.61 7.19C20 9 13 7.5 13 7.5v3.68l-3-3V4a2 2 0 0 1 2-2z"/></svg>
  </button>
  <audio id="bgm" preload="none" loop></audio>

  <!-- Popup cảm ơn sau khi gửi RSVP -->
  <div class="modal" id="thanks-modal" hidden>
    <div class="modal-box" id="thanks-box">
      <button class="modal-close" type="button" aria-label="Đóng" data-close-modal>&times;</button>
      <div class="modal-text">
        <div class="modal-title" data-bind="rsvp.thankTitle"></div>
        <div class="modal-msg" data-bind="rsvp.thankMessage"></div>
      </div>
    </div>
  </div>

  <script src="js/app.js"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'index.html'), html);

/* ---------- 2. CSS ---------- */
const DROP_IDS = new Set(['nhz0pre1', 'tza8jjru', 'beud8pfx', 'au0o7yap', ...calRemove, 'a9v3a9vd', '57hfzxhe', '8076kr9g', 'hd0bnnl4',
  '0mlg1vkj', '6893ya0m', 'etni5asu', 'cjkhgbnt_x']);
const kept = [];
const odd = [];
for (const [sel, decl] of rules) {
  if (!/^#w-|^\.|^@|^\w/.test(sel)) { odd.push(sel); continue; }
  const m = sel.match(/^#w-([a-z0-9]+)/);
  if (m && DROP_IDS.has(m[1])) continue;
  if (/^#(__popup|zo7jt7tc)|popup/.test(sel)) continue;
  if (/image-background-compare/.test(sel)) continue;
  let d = decl
    .replace(/url\(\s*"?https?:[^)]*\)/g, '')       // ảnh sẽ nạp từ JSON
    .replace(/--type:0;?/g, '')
    .replace(/[\w-]+:\s*undefined;?/g, '')
    .replace(/z-index:\s*(null)?;/g, '')
    .replace(/z-index:\s*null/g, '')
    .replace(/background:\s*;/g, '')
    .replace(/filter:\s*;/g, '')
    .replace(/\s*\n\s*/g, ' ').trim();
  if (!d || d === ';') continue;
  kept.push(`${sel}{${d}}`);
}
if (odd.length) console.log('odd selectors:', odd.slice(0, 10));
const base = rd('s0.css');
fs.writeFileSync(path.join(ROOT, 'css/_generated.css'), kept.join('\n'));
fs.writeFileSync(path.join(ROOT, 'css/_base.css'), base);
console.log('rules kept', kept.length, 'html', html.length);

fs.writeFileSync(path.join(ROOT,'css/style.css'), '/* G?c: b? c?c t? trang thi?p m?u (420px). Ch?nh s?a responsive ? cu?i file. */\n/* ===== Base ===== */\n'+base+'\n\n/* ===== B? c?c t?ng ph?n t? (mobile 420px) ===== */\n'+kept.join('\n')+'\n\n'+fs.readFileSync(path.join(ROOT,'tools/extra.css'),'utf8'));


