/* Thiệp cưới online – toàn bộ nội dung lấy từ data/content.json */
(function () {
  'use strict';

  var DESIGN_W = 420; // bề rộng thiết kế mobile gốc (px)
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- tiện ích ---------- */
  function get(obj, path) {
    return String(path).split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, obj);
  }
  function pad(n, l) { n = String(n); while (n.length < (l || 2)) n = '0' + n; return n; }
  function parseDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function fmtDate(tpl, d) {
    return String(tpl).replace(/\{(YYYY|MM|DD|M|D)\}/g, function (_, t) {
      return { YYYY: d.getFullYear(), MM: pad(d.getMonth() + 1), DD: pad(d.getDate()), M: d.getMonth() + 1, D: d.getDate() }[t];
    });
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- co giãn theo màn hình (mobile-first) ---------- */
  function fit() {
    var w = document.documentElement.clientWidth || window.innerWidth;
    var col = w <= 480 ? w : (w < 1024 ? 480 : 520); // PC: cột giữa rộng hơn một chút
    var root = document.documentElement.style;
    root.setProperty('--zoom', (col / DESIGN_W).toFixed(4));
    root.setProperty('--col', col + 'px');
    var page = $('#app'), stage = $('#stage');
    if (page && stage) stage.style.height = Math.ceil(page.offsetHeight * (col / DESIGN_W)) + 'px';
  }
  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('load', fit);
  if (window.ResizeObserver) new ResizeObserver(fit).observe($('#app')); // chiều cao đổi (lịch 6 hàng, font load...)

  /* ---------- đổ dữ liệu vào trang ---------- */
  var C = null;

  var FORMATS = {
    date: function (v) { return fmtDate(C.wedding.dateFormat, parseDate(v)); },
    calTitle: function (tpl) { return fmtDate(tpl, parseDate(C.wedding.date)); },
    eventDate: function (ev) { return fmtDate(C.wedding.dateFormat, parseDate(ev.date || C.wedding.date)); },
    eventTime: function (ev, node) {
      node.textContent = '';
      node.appendChild(document.createTextNode(ev.timePrefix + ' '));
      node.appendChild(el('b', null, ev.time));
      return null;
    },
    family: function (f, node) {
      node.textContent = '';
      node.appendChild(document.createTextNode(f.label + '\n' + f.parent + '\n'));
      node.appendChild(el('i', null, (f.address || []).join('\n')));
      return null;
    }
  };

  function bindAll() {
    $$('[data-bind]').forEach(function (n) {
      var v = get(C, n.getAttribute('data-bind'));
      if (v == null) return;
      var f = n.getAttribute('data-fmt');
      if (f) {
        var r = FORMATS[f](v, n);
        if (r === null) return;
        v = r;
      }
      n.textContent = v;
    });
    $$('[data-img]').forEach(function (n) {
      var v = get(C, n.getAttribute('data-img'));
      if (v) n.style.backgroundImage = 'url("' + v + '")';
    });
    $$('[data-href]').forEach(function (n) {
      var url = get(C, n.getAttribute('data-href'));
      if (!url) return;
      n.addEventListener('click', function () { window.open(url, '_blank', 'noopener'); });
    });
    $$('[data-placeholder]').forEach(function (n) {
      var v = get(C, n.getAttribute('data-placeholder'));
      if (v) n.setAttribute('placeholder', v);
    });
    var sel = $('[data-select]');
    if (sel) {
      var cfg = get(C, sel.getAttribute('data-select'));
      sel.textContent = '';
      var ph = el('option', null, cfg.placeholder);
      ph.value = ''; ph.disabled = true; ph.selected = true;
      sel.appendChild(ph);
      cfg.options.forEach(function (o) { var op = el('option', null, o); op.value = o; sel.appendChild(op); });
      sel.addEventListener('change', function () { sel.classList.add('select'); });
    }
    // meta
    document.title = C.meta.title;
    var d = $('meta[name="description"]'); if (d) d.content = C.meta.description;
    var ic = $('link[rel="icon"]'); if (ic && C.meta.favicon) ic.href = C.meta.favicon;
    if (C.hero.background) document.documentElement.style.setProperty('--backdrop', 'url("' + new URL(C.hero.background, document.baseURI).href + '")');
  }

  /* ---------- lịch tháng ---------- */
  function buildCalendar() {
    var box = $('[data-calendar]');
    var date = parseDate(C.wedding.date);
    if (!box || !date) return;
    var y = date.getFullYear(), m = date.getMonth();
    var first = (new Date(y, m, 1).getDay() + 6) % 7; // thứ Hai = 0
    var days = new Date(y, m + 1, 0).getDate();
    box.textContent = '';
    var LEFT = 35, STEP_X = 50, HEAD_TOP = 78, ROW_TOP = 120, STEP_Y = 31;
    C.calendar.weekdays.forEach(function (w, i) {
      var c = el('div', 'cal-cell cal-head', w); c.style.left = (LEFT + i * STEP_X) + 'px'; c.style.top = HEAD_TOP + 'px'; box.appendChild(c);
    });
    var heart = $('[data-cal-heart]');
    for (var d = 1; d <= days; d++) {
      var idx = first + d - 1, col = idx % 7, row = Math.floor(idx / 7);
      var c = el('div', 'cal-cell', d);
      var left = LEFT + col * STEP_X, top = ROW_TOP + row * STEP_Y;
      c.style.left = left + 'px'; c.style.top = top + 'px';
      if (d === date.getDate()) {
        c.classList.add('is-wedding');
        if (heart) { heart.style.left = (left + 7) + 'px'; heart.style.top = (top - 4) + 'px'; }
      }
      box.appendChild(c);
    }
    var rows = Math.ceil((first + days) / 7);
    var sec = $('[data-section-calendar]');
    if (sec && rows > 5) sec.style.height = (283 + (rows - 5) * STEP_Y) + 'px';
  }

  /* ---------- đếm ngược ---------- */
  function startCountdown() {
    var target = new Date(C.wedding.countdownTo).getTime();
    var map = {
      day: $('.countdown-item-day > div'), hour: $('.countdown-item-hour > div'),
      minute: $('.countdown-item-minute > div'), second: $('.countdown-item-second > div')
    };
    function tick() {
      var s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      map.day.textContent = pad(Math.floor(s / 86400));
      map.hour.textContent = pad(Math.floor(s % 86400 / 3600));
      map.minute.textContent = pad(Math.floor(s % 3600 / 60));
      map.second.textContent = pad(s % 60);
    }
    tick(); setInterval(tick, 1000);
  }

  /* ---------- hiệu ứng khi cuộn tới (kể cả 2 cánh cửa nằm ngoài khung 420px) ---------- */
  function preloadImages(urls, done) {
    var list = (urls || []).filter(Boolean), left = list.length, finished = false;
    function finish() { if (!finished) { finished = true; done(); } }
    if (!left) return finish();
    setTimeout(finish, 300);
    list.forEach(function (u) {
      var img = new Image();
      img.onload = img.onerror = function () { if (--left <= 0) finish(); };
      img.src = u;
    });
  }

  function startAnimations() {
    var pending = $$('.is-animation');
    function check() {
      var vh = window.innerHeight || document.documentElement.clientHeight || 800;
      var limit = vh * 1.1;
      pending = pending.filter(function (n) {
        var r = n.getBoundingClientRect();
        if (!r.width && !r.height) return true;
        if (r.bottom > 0 && r.top <= limit) {
          n.classList.add('animation');
          return false;
        }
        return true;
      });
      if (!pending.length) {
        window.removeEventListener('scroll', check);
        window.removeEventListener('resize', check);
      }
    }
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    requestAnimationFrame(check);
  }

  /* ---------- nhạc nền ---------- */
  function setupMusic() {
    var audio = $('#bgm'), btn = $('#music-btn');
    if (!C.music || !C.music.src) return;
    audio.src = C.music.src;
    btn.hidden = false;
    function sync() { btn.classList.toggle('is-playing', !audio.paused); }
    function play() { var p = audio.play(); if (p && p.catch) p.catch(function () {}); }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (audio.paused) play(); else audio.pause();
    });
    audio.addEventListener('play', sync); audio.addEventListener('pause', sync);
    if (C.music.autoplay) {
      var first = function () {
        document.removeEventListener('click', first); document.removeEventListener('touchstart', first);
        play();
      };
      document.addEventListener('click', first); document.addEventListener('touchstart', first, { passive: true });
    }
    sync();
  }

  /* ---------- form RSVP ---------- */
  function setupForm() {
    var form = $('#app form');
    var btn = $('.com-button', form);
    var modal = $('#thanks-modal');
    if (C.rsvp.thankImage) $('#thanks-box').style.backgroundImage = 'url("' + C.rsvp.thankImage + '")';
    btn.addEventListener('click', function () { if (form.reportValidity()) form.requestSubmit(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {};
      $$('input,select', form).forEach(function (f) { if (f.name) data[f.name] = f.value; });
      data.time = new Date().toISOString();
      var done = function () { modal.hidden = false; form.reset(); $$('select', form).forEach(function (s) { s.classList.remove('select'); }); };
      if (C.rsvp.endpoint) {
        btn.classList.add('is-loading');
        fetch(C.rsvp.endpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) })
          .catch(function () {}).then(function () { btn.classList.remove('is-loading'); done(); });
      } else {
        try {
          var list = JSON.parse(localStorage.getItem('rsvp') || '[]'); list.push(data);
          localStorage.setItem('rsvp', JSON.stringify(list));
        } catch (err) {}
        done();
      }
    });
    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.hasAttribute('data-close-modal')) modal.hidden = true;
    });
  }

  /* ---------- khởi động ---------- */
  fetch('data/content.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (json) {
      C = json;
      bindAll();
      buildCalendar();
      startCountdown();
      setupMusic();
      setupForm();
      document.documentElement.classList.add('ready');
      preloadImages([C.hero && C.hero.decor, C.hero && C.hero.background], startAnimations);
    })
    .catch(function (err) {
      console.error('Không đọc được data/content.json', err);
      document.body.insertAdjacentHTML('afterbegin',
        '<p style="padding:16px;font:14px sans-serif;color:#fff;background:#840b1e">Không tải được data/content.json. ' +
        'Nếu mở trực tiếp file index.html, hãy chạy server cục bộ (xem README.md).</p>');
    });
})();


