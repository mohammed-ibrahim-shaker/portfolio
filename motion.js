/* ============================================================
   Motion layer — hand-written, no libraries.
   Rules: transform/opacity only, one rAF loop, respect
   prefers-reduced-motion, lighter on touch devices.
   ============================================================ */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hero = document.getElementById('hero');

  var words = [].slice.call(document.querySelectorAll('.hero-h1 .w'));
  var wis = words.map(function (w) { return w.querySelector('.wi'); });

  /* the opening scene lives in scene.js — it owns the .ready hand-off */
  [].slice.call(document.querySelectorAll('[data-anim="up"]')).forEach(function (el, i) {
    el.style.transitionDelay = (i * 110) + 'ms';
  });
  if (reduce) { doc.classList.add('ready'); }
  setTimeout(function () {
    wis.forEach(function (wi) { if (wi) wi.style.transition = 'none'; });
  }, 5200);

  if (reduce || !hero) return;

  /* ---------- hero: scroll kinetic type + pointer parallax ---------- */
  var orb = hero.querySelector('.hero-orb');
  var ring = hero.querySelector('.hero-ring');
  var heroIn = hero.querySelector('.hero-in');
  var foot = hero.querySelector('.hero-foot');
  var y = window.pageYOffset || doc.scrollTop || 0;
  var heroH = hero.offsetHeight || 1;
  var tx = 0, ty = 0, px = 0, py = 0;
  var visible = true, running = true;

  function measure() { heroH = hero.offsetHeight || 1; }
  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('scroll', function () {
    y = window.pageYOffset || doc.scrollTop || 0;
  }, { passive: true });
  hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect();
    tx = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
    ty = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
  }, { passive: true });

  function frame() {
    if (!running) return;
    var p = Math.max(0, Math.min(1, y / (heroH * 0.8)));
    px += (tx - px) * 0.055;
    py += (ty - py) * 0.055;

    for (var i = 0; i < wis.length; i++) {
      var wi = wis[i];
      if (!wi) continue;
      var d = (i % 2 === 0) ? 1 : -1;
      wi.style.transform = 'translate3d(' + (p * d * 54).toFixed(1) + 'px,' +
        (-p * 46).toFixed(1) + 'px,0) rotate(' + (p * d * 1.8).toFixed(2) + 'deg)';
      wi.style.opacity = String(Math.max(0, 1 - p * 1.2));
    }
    if (orb) orb.style.translate = (px * 26).toFixed(1) + 'px ' + (py * 18).toFixed(1) + 'px';
    if (ring) ring.style.translate = (px * -18).toFixed(1) + 'px ' + (py * -14).toFixed(1) + 'px';
    if (heroIn) heroIn.style.transform = 'translate3d(' + (px * -7).toFixed(2) + 'px,' + (y * 0.09).toFixed(1) + 'px,0)';
    if (foot) foot.style.opacity = String(Math.max(0, 1 - y / (heroH * 0.45)));

    requestAnimationFrame(frame);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible && !running) { running = true; requestAnimationFrame(frame); }
      else if (!visible) { running = false; }
    }, { threshold: 0 }).observe(hero);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { running = false; }
    else if (visible && !running) { running = true; requestAnimationFrame(frame); }
  });
  requestAnimationFrame(frame);

  /* ---------- parallax layers elsewhere on the page ---------- */
  var layers = [].slice.call(document.querySelectorAll('[data-depth]'));
  if (layers.length) {
    var lTick = false;
    window.addEventListener('scroll', function () {
      if (lTick) return;
      lTick = true;
      requestAnimationFrame(function () {
        var sy = window.pageYOffset || doc.scrollTop || 0;
        for (var i = 0; i < layers.length; i++) {
          var el = layers[i];
          var r = el.getBoundingClientRect();
          var mid = r.top + r.height / 2 - window.innerHeight / 2;
          el.style.transform = 'translate3d(0,' + (mid * -parseFloat(el.getAttribute('data-depth') || '0.04')).toFixed(1) + 'px,0)';
        }
        lTick = false;
      });
    }, { passive: true });
  }

  /* ---------- work cards: tilt with the pointer ---------- */
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (fine) {
    [].slice.call(document.querySelectorAll('.case .frame')).forEach(function (c) {
      var wrap = c.closest('.case');
      if (wrap) wrap.style.perspective = '1300px';
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        var cx = (e.clientX - r.left) / r.width - 0.5;
        var cy = (e.clientY - r.top) / r.height - 0.5;
        c.style.transition = 'transform .1s linear';
        c.style.transform = 'rotateY(' + (cx * 8).toFixed(2) + 'deg) rotateX(' + (-cy * 7).toFixed(2) + 'deg)';
      });
      c.addEventListener('pointerleave', function () {
        c.style.transition = 'transform .65s cubic-bezier(.16,1,.3,1)';
        c.style.transform = '';
      });
    });
  }

  /* ---------- stagger the rows of lists that reveal in groups ---------- */
  [].slice.call(document.querySelectorAll('.svc')).forEach(function (list) {
    [].slice.call(list.children).forEach(function (li, i) { li.style.setProperty('--i', i); });
  });
  [].slice.call(document.querySelectorAll('.facts')).forEach(function (list) {
    [].slice.call(list.children).forEach(function (row, i) { row.style.setProperty('--i', i); });
  });

  /* ---------- a hairline that fills as the page is read ---------- */
  var bar = document.querySelector('.scroll-progress i');
  if (bar) {
    var pTick = false;
    var paintBar = function () {
      var sy = window.pageYOffset || doc.scrollTop || 0;
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var v = Math.max(0, Math.min(1, sy / max));
      bar.style.transform = 'scaleX(' + v.toFixed(4) + ')';
      pTick = false;
    };
    window.addEventListener('scroll', function () {
      if (pTick) return; pTick = true; requestAnimationFrame(paintBar);
    }, { passive: true });
    window.addEventListener('resize', paintBar, { passive: true });
    paintBar();
  }

  /* ---------- sticky section labels: progress-driven number shift ---------- */
  var secs = [].slice.call(document.querySelectorAll('.sec'));
  if (secs.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        en.target.classList.toggle('in-view', en.isIntersecting);
      });
    }, { threshold: 0.15 });
    secs.forEach(function (s) { io.observe(s); });
  }
})();
