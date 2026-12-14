/* ============================================================
   Opening scene v2 — a team of cursors builds the page.
   Five stand-in pointers, each with its own colour and a small
   role label, drop one block into place: the headline first,
   then the paragraph, the buttons, the nav items, and the work
   card last as the surprise. They cross paths, wait on each
   other and bump once. Hands over to the real pointer, which
   drives the scroll motion from there.
   Rules: transform/opacity only, one timeline, skippable,
   shorter on phones, silent under prefers-reduced-motion.
   ============================================================ */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hero = document.getElementById('hero');
  if (!hero) return;

  var seen = false;
  try { seen = sessionStorage.getItem('intro-seen') === '1'; } catch (e) {}
  function markSeen() { try { sessionStorage.setItem('intro-seen', '1'); } catch (e) {} }

  function showFinal() {
    doc.classList.add('ready');
    hero.classList.remove('scene-on');
  }

  /* ---- the cast: colour + role label, so it reads as a team at work ---- */
  var CAST = [
    { key: 'type',  color: '#0F766E', label: 'العنوان' },
    { key: 'type2', color: '#B5432A', label: 'العنوان' },
    { key: 'copy',  color: '#1D4ED8', label: 'الفقرة' },
    { key: 'nav',   color: '#7C3AED', label: 'الناف' },
    { key: 'work',  color: '#B45309', label: 'الأعمال' }
  ];

  var ARROW = '<svg viewBox="0 0 22 26" width="24" height="28" aria-hidden="true">' +
    '<path d="M2.5 2.2 18 11.3l-6.9 1.6-3.2 6.4z" fill="currentColor" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg>';

  var anims = [], cursors = {}, done = false, timer = 0, targets = [];

  function add(anim) { if (anim) anims.push(anim); return anim; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function makeCursor(c) {
    var el = document.createElement('div');
    el.className = 'scene-cur';
    el.style.color = c.color;
    el.style.setProperty('--c', c.color);
    /* no label: a coloured pointer reads as someone working, a label reads as a note */
    el.innerHTML = ARROW + '<s aria-hidden="true"></s><i aria-hidden="true"></i>';
    document.body.appendChild(el);
    cursors[c.key] = el;
    return el;
  }

  function clearAll() {
    anims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
    anims = [];
    targets.forEach(function (t) {
      if (!t.el) return;
      t.el.style.transition = 'none';
      t.el.style.transform = '';
      t.el.style.opacity = '';
    });
    Object.keys(cursors).forEach(function (k) {
      if (cursors[k]) { cursors[k].remove(); cursors[k] = null; }
    });
    clearTimeout(timer);
  }

  function finish() {
    if (done) return;
    done = true;
    doc.classList.add('ready');
    clearAll();
    markSeen();
    showFinal();
  }

  /* ---------------------------------------------------------------
     build: measure every block's home, scatter it, then run one
     timeline for the cursors and one per block
     --------------------------------------------------------------- */
  function build() {
    var mob = window.innerWidth < 760;
    var H = [];

    function pick(sel) { return [].slice.call(hero.querySelectorAll(sel)); }

    var words = pick('.hero-h1 .w');
    var lead = pick('.hero-lead.ar')[0] || pick('.hero-lead')[0];
    var cta = pick('.hero-cta')[0];
    var navItems = pick('.nav a');
    var work = pick('.hero-work')[0];
    var eyebrow = pick('.eyebrow')[0];
    var foot = pick('.hero-foot')[0];

    /* order matters: headline, paragraph, buttons, then the work card */
    var plan = [];
    if (mob) {
      /* phones: one hand places every word, three cursors, ~2.6s */
      words.slice(0, 4).forEach(function (w, i) {
        plan.push({ cur: 'type', els: [w], scatter: [[i % 2 ? 90 : -90, -120, i % 2 ? 5 : -5]], t0: i * 0.14, dur: 0.50 });
      });
    } else if (words.length > 1) {
      plan.push({ cur: 'type',  els: [words[0]], scatter: [[-120, -150, -7]], t0: 0.00, dur: 0.90 });
      plan.push({ cur: 'type2', els: [words[1]], scatter: [[140, -190, 6]],  t0: 0.05, dur: 0.90 });
      plan.push({ cur: 'type',  els: [words[2]], scatter: [[-90, 150, -5]],  t0: 0.80, dur: 0.85 });
      plan.push({ cur: 'type2', els: [words[3]], scatter: [[170, 120, 7]],   t0: 0.85, dur: 0.85 });
    } else if (words.length) {
      plan.push({ cur: 'type', els: [words[0]], scatter: [[-110, 140, -6]], t0: 0.00, dur: 0.9 });
    }
    if (lead) plan.push({ cur: 'copy', els: [lead], scatter: [[-120, 110, -4]], t0: mob ? 0.95 : 1.55, dur: mob ? 0.55 : 0.80 });
    if (cta) plan.push({ cur: 'type', els: [cta], scatter: [[120, 130, 5]], t0: mob ? 1.40 : 2.05, dur: mob ? 0.45 : 0.70 });
    if (work) plan.push({ cur: 'work', els: [work], scatter: [mob ? [-20, 120, -4] : [-230, 60, -9]], t0: mob ? 1.50 : 2.55, dur: mob ? 0.60 : 0.95 });
    if (!mob) navItems.forEach(function (n, i) {
      plan.push({ cur: 'nav', els: [n], scatter: [[0, -70 - i * 14, 0]], t0: 1.60 + i * 0.16, dur: 0.42, quick: true });
    });

    var END = mob ? 2.55 : 3.90;
    var total = END * 1000;

    /* scatter */
    plan.forEach(function (p) {
      p.els.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var sc = p.scatter[0];
        el.style.transform = 'translate3d(' + sc[0] + 'px,' + sc[1] + 'px,0) rotate(' + sc[2] + 'deg)';
        el.style.opacity = '0';
        H.push({ el: el, x: r.left + r.width / 2, y: r.top + r.height / 2 });
        targets.push({ el: el });
      });
    });
    if (eyebrow) { eyebrow.style.opacity = '0'; targets.push({ el: eyebrow }); }
    if (foot) { foot.style.opacity = '0'; targets.push({ el: foot }); }

    /* cursor routes: one shared keyframe list per cursor */
    var route = {};
    CAST.filter(function (c) { return !mob || c.key === 'type' || c.key === 'copy' || c.key === 'work'; }).forEach(function (c) {
      var el = makeCursor(c);
      route[c.key] = { el: el, kf: [] };
      var start = { type: [-160, 240], type2: [160, 300], copy: [-200, 180], nav: [60, -160], work: [-260, 140] }[c.key];
      route[c.key].kf.push({ offset: 0, transform: 'translate3d(' + start[0] + 'px,' + start[1] + 'px,0) scale(.9)', opacity: 0 });
      route[c.key].kf.push({ offset: 0.07, transform: 'translate3d(' + (start[0] + 30) + 'px,' + (start[1] - 20) + 'px,0) scale(1)', opacity: 1 });
    });

    plan.forEach(function (p) {
      var el = p.els[0];
      var rec = H.filter(function (h) { return h.el === el; })[0];
      var sc = p.scatter[0];
      var gx = rec.x + sc[0], gy = rec.y + sc[1];
      var r = route[p.cur];
      var s0 = p.t0 / END;
      var s1 = (p.t0 + p.dur * 0.26) / END;
      var s2 = (p.t0 + p.dur * 0.40) / END;
      var s3 = (p.t0 + p.dur * 0.80) / END;
      var s4 = (p.t0 + p.dur) / END;

      r.kf.push({ offset: Math.max(0, s0 - 0.01), transform: 'translate3d(' + (gx - 26) + 'px,' + (gy - 22) + 'px,0)', opacity: 1 });
      r.kf.push({ offset: s1, transform: 'translate3d(' + gx + 'px,' + gy + 'px,0)', opacity: 1 });
      r.kf.push({ offset: s2, transform: 'translate3d(' + gx + 'px,' + gy + 'px,0)', opacity: 1 });
      r.kf.push({ offset: s3, transform: 'translate3d(' + rec.x + 'px,' + rec.y + 'px,0)', opacity: 1 });
      r.kf.push({ offset: s4, transform: 'translate3d(' + (rec.x + 12) + 'px,' + (rec.y + 14) + 'px,0)', opacity: 1 });

      var kf = [
        { offset: 0, transform: 'translate3d(' + sc[0] + 'px,' + sc[1] + 'px,0) rotate(' + sc[2] + 'deg)', opacity: 0 },
        { offset: s0, transform: 'translate3d(' + sc[0] + 'px,' + sc[1] + 'px,0) rotate(' + sc[2] + 'deg)', opacity: 0 },
        { offset: s1, transform: 'translate3d(' + sc[0] + 'px,' + (sc[1] - 8) + 'px,0) rotate(' + sc[2] + 'deg)', opacity: 1 },
        { offset: s2, transform: 'translate3d(' + sc[0] + 'px,' + (sc[1] - 16) + 'px,0) rotate(' + (sc[2] * 0.5) + 'deg) scale(1.03)', opacity: 1 },
        { offset: s3, transform: 'translate3d(0,0,0) rotate(0deg) scale(1)', opacity: 1 },
        { offset: s4, transform: 'translate3d(0,' + (p.quick ? -2 : -5) + 'px,0) rotate(0deg) scale(1.006)', opacity: 1 },
        { offset: 1, transform: 'translate3d(0,0,0) rotate(0deg) scale(1)', opacity: 1 }
      ];
      add(el.animate(kf, { duration: total, fill: 'both', easing: 'linear' }));

      /* the grabbed ring pulses while this cursor is carrying */
      var ring = r.el.querySelector('i');
      if (ring) {
        add(ring.animate(
          [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(.3)', opacity: 0, offset: s1 - 0.02 },
           { transform: 'scale(1)', opacity: .85, offset: s1 + 0.02 }, { transform: 'scale(.3)', opacity: 0, offset: s3 }],
          { duration: total, fill: 'both' }
        ));
      }
    });

    /* a small bump where the two headline cursors meet */
    var t1 = route.type, t2 = route.type2;
    if (t1 && t2 && t1.kf.length > 3) {
      t1.kf.push({ offset: 0.30, transform: 'translate3d(' + (H[0].x - 14) + 'px,' + (H[0].y + 26) + 'px,0)', opacity: 1 });
      t2.kf.push({ offset: 0.34, transform: 'translate3d(' + (H[1].x + 16) + 'px,' + (H[1].y + 30) + 'px,0)', opacity: 1 });
    }

    /* everybody leaves, last one lingers a beat */
    var leaves = [['nav', 0.86], ['copy', 0.90], ['type', 0.94], ['type2', 0.96], ['work', 0.99]];
    leaves.forEach(function (pair) {
      var r = route[pair[0]];
      if (!r) return;
      r.kf.sort(function (a, b) { return a.offset - b.offset; });
      var last = r.kf[r.kf.length - 1];
      r.kf.push({ offset: Math.min(0.995, pair[1] - 0.03), transform: last.transform, opacity: 1 });
      r.kf.push({ offset: pair[1], transform: 'translate3d(' + (H[0].x + 130) + 'px,' + (H[0].y + 200) + 'px,0)', opacity: 0 });
      add(r.el.animate(r.kf, { duration: total, fill: 'both', easing: 'linear' }));
    });

    if (eyebrow) add(eyebrow.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: total - 620, fill: 'both' }));
    if (foot) add(foot.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: total - 700, fill: 'both' }));

    if (!window.__sceneHold) timer = setTimeout(finish, total + 60);
  }

  var started = false;
  function run() {
    if (started) return;
    started = true;
    hero.classList.add('scene-on');
    try { build(); } catch (e) { if (window.console) console.error('SCENE', e && e.message, e && e.stack); finish(); }
  }

  /* ---- entry ---- */
  if (reduce || seen || !document.querySelector('.hero-h1 .w')) {
    showFinal();
    return;
  }

  ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, finish, { passive: true, once: true });
  });
  window.addEventListener('scroll', finish, { passive: true, once: true });

  if (/[?&]hold=1/.test(location.search)) { window.__sceneHold = 1; window.__sceneAuto = 1; }
  if (!window.__sceneAuto) {
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { setTimeout(run, 30); });
    } else {
      setTimeout(run, 60);
    }
  }
  /* never let a slow font hold the page hostage */
  setTimeout(function () { if (!done && !anims.length && !window.__sceneAuto) run(); }, 900);

  /* a paused clock, so the opening can be captured frame by frame */
  function pause() { anims.forEach(function (a) { try { a.pause(); } catch (e) {} }); }
  function seek(ms) { anims.forEach(function (a) { try { a.currentTime = ms; } catch (e) {} }); }
  function play() { anims.forEach(function (a) { try { a.play(); } catch (e) {} }); }

  window.__scene = { finish: finish, run: run, pause: pause, seek: seek, play: play, total: function () { return anims.length ? anims[0].effect.getTiming().duration : 0; } };
})();
