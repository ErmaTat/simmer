/* Simmer — hero concepts
   - Hero switcher (buttons, list, [ and ] keys, ?hero= link, remembered choice)
   - Mobile menu
   - Signature-dish rotator (03)
   - Reel videos and sound toggle (05)
*/
(function () {
  'use strict';

  var STORAGE_KEY = 'simmer:hero';
  var heroes = Array.prototype.slice.call(document.querySelectorAll('[data-hero]'));
  var ids = heroes.map(function (h) { return h.dataset.hero; });
  var current = -1;

  /* ---------------- Videos ---------------- */
  function startVideos(section) {
    section.querySelectorAll('video').forEach(function (v) {
      v.muted = v.hasAttribute('data-unmuted') ? false : true;
      var offset = parseFloat(v.dataset.offset || '0');
      var seek = function () {
        if (offset && v.duration && !v.dataset.seeked) {
          v.currentTime = offset % v.duration;
          v.dataset.seeked = '1';
        }
      };
      if (v.readyState >= 1) seek(); else v.addEventListener('loadedmetadata', seek, { once: true });
      if (v.preload !== 'auto') v.preload = 'auto';
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    });
  }
  function stopVideos(section) {
    section.querySelectorAll('video').forEach(function (v) { v.pause(); });
  }

  /* ---------------- Dish rotator (03) ---------------- */
  var rotator = (function () {
    var root = document.querySelector('[data-dish-rotator]');
    if (!root) return { start: function () {}, stop: function () {} };
    var imgs = Array.prototype.slice.call(root.querySelectorAll('.dish-card__media img'));
    var bars = root.querySelector('[data-dish-bars]');
    var course = root.querySelector('[data-dish-course]');
    var name = root.querySelector('[data-dish-name]');
    var desc = root.querySelector('[data-dish-desc]');
    var count = root.querySelector('[data-dish-count]');
    var idx = 0, timer = null;
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };

    imgs.forEach(function (img, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Show ' + img.dataset.course.toLowerCase());
      b.appendChild(document.createElement('span'));
      b.addEventListener('click', function () { show(i); start(); });
      bars.appendChild(b);
    });

    function show(i) {
      idx = i;
      imgs.forEach(function (img, j) { img.classList.toggle('is-active', j === i); });
      Array.prototype.forEach.call(bars.children, function (b, j) { b.setAttribute('aria-current', j === i ? 'true' : 'false'); });
      var img = imgs[i];
      course.textContent = img.dataset.course;
      name.textContent = img.dataset.name;
      desc.textContent = img.dataset.desc;
      count.textContent = pad(i + 1) + ' / ' + pad(imgs.length);
    }
    function start() {
      stop();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      timer = setInterval(function () { show((idx + 1) % imgs.length); }, 4500);
    }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    show(0);
    return { start: start, stop: stop };
  })();

  /* ---------------- Reel sound (05) ---------------- */
  document.querySelectorAll('[data-sound-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var section = btn.closest('[data-hero]');
      var v = section.querySelector('[data-sound-target]');
      if (!v) return;
      var on = btn.getAttribute('aria-pressed') !== 'true';
      v.muted = !on;
      if (on) v.setAttribute('data-unmuted', ''); else v.removeAttribute('data-unmuted');
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    });
  });

  /* ---------------- Switcher ---------------- */
  var switcher = document.querySelector('[data-switcher]');
  var list = switcher.querySelector('#switcher-list');
  var listBtn = switcher.querySelector('[data-switch="list"]');
  var numEl = switcher.querySelector('[data-switch-num]');
  var itemsEl = switcher.querySelector('[data-switch-items]');
  var announce = document.querySelector('[data-switch-announce]');
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };

  heroes.forEach(function (h, i) {
    var li = document.createElement('li');
    var b = document.createElement('button');
    b.type = 'button';
    b.dataset.index = i;
    b.innerHTML = '<span>' + pad2(i + 1) + '</span>' + h.dataset.title;
    b.addEventListener('click', function () { go(i); closeList(); listBtn.focus(); });
    li.appendChild(b);
    itemsEl.appendChild(li);
  });

  function go(i, opts) {
    opts = opts || {};
    i = (i + heroes.length) % heroes.length;
    if (i === current) return;
    if (current >= 0) {
      heroes[current].hidden = true;
      stopVideos(heroes[current]);
    }
    current = i;
    var h = heroes[i];
    h.hidden = false;
    startVideos(h);
    if (h.dataset.hero === 'triptych') rotator.start(); else rotator.stop();

    numEl.textContent = pad2(i + 1);
    itemsEl.querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-current', Number(b.dataset.index) === i ? 'true' : 'false');
    });
    document.title = 'Simmer — ' + h.dataset.title;
    if (!opts.silent) announce.textContent = 'Showing hero ' + (i + 1) + ' of ' + heroes.length + ': ' + h.dataset.title;

    try { localStorage.setItem(STORAGE_KEY, h.dataset.hero); } catch (e) {}
    var url = new URL(window.location.href);
    url.searchParams.set('hero', h.dataset.hero);
    history.replaceState(null, '', url);
  }

  function openList() { list.hidden = false; listBtn.setAttribute('aria-expanded', 'true'); var c = itemsEl.querySelector('[aria-current="true"]'); if (c) c.focus(); }
  function closeList() { list.hidden = true; listBtn.setAttribute('aria-expanded', 'false'); }

  switcher.addEventListener('click', function (e) {
    var b = e.target.closest('[data-switch]');
    if (!b) return;
    var a = b.dataset.switch;
    if (a === 'prev') go(current - 1);
    if (a === 'next') go(current + 1);
    if (a === 'list') list.hidden ? openList() : closeList();
  });
  document.addEventListener('click', function (e) { if (!switcher.contains(e.target)) closeList(); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeList(); closeMenu(); return; }
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName))) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === ']') { go(current + 1); e.preventDefault(); }
    if (e.key === '[') { go(current - 1); e.preventDefault(); }
  });

  // Hide the switcher entirely with ?switcher=off (for a launched site)
  var params = new URLSearchParams(window.location.search);
  if (params.get('switcher') === 'off') switcher.hidden = true;

  var wanted = params.get('hero');
  var stored = null;
  try { stored = localStorage.getItem(STORAGE_KEY); } catch (e) {}
  var start = ids.indexOf(wanted);
  if (start < 0) start = ids.indexOf(stored);
  if (start < 0) start = 0;
  go(start, { silent: true });

  /* ---------------- Mobile menu ---------------- */
  var overlay = document.getElementById('menu-overlay');
  var lastOpener = null;
  function openMenu(opener) {
    lastOpener = opener;
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    overlay.querySelector('[data-close-menu]').focus();
  }
  function closeMenu() {
    if (overlay.hidden) return;
    overlay.hidden = true;
    document.body.style.overflow = '';
    if (lastOpener) lastOpener.focus();
  }
  document.querySelectorAll('[data-open-menu]').forEach(function (b) {
    b.setAttribute('aria-controls', 'menu-overlay');
    b.addEventListener('click', function () { openMenu(b); });
  });
  overlay.querySelector('[data-close-menu]').addEventListener('click', closeMenu);
  overlay.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); });

  /* ---------------- Booking forms ---------------- */
  // Default the date fields to today. Submitting is not wired to a booking system yet.
  var today = new Date();
  var iso = today.getFullYear() + '-' + pad2(today.getMonth() + 1) + '-' + pad2(today.getDate());
  document.querySelectorAll('input[type="date"]').forEach(function (d) { d.value = iso; d.min = iso; });
  document.querySelectorAll('form.booking').forEach(function (f) {
    f.addEventListener('submit', function (e) { e.preventDefault(); });
  });
})();
