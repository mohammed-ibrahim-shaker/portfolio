/* ============================================================
   Mohammed El-Sherbiny — portfolio
   Plain JavaScript. No libraries, no build step.
   ============================================================ */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- theme ---------- */
  var themeBtn = document.getElementById('themeBtn');
  var themeIcon = document.getElementById('themeIcon');
  var MOON = 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z';
  var SUN = 'M12 4v2m0 12v2M4 12h2m12 0h2M6.3 6.3l1.4 1.4m8.6 8.6 1.4 1.4m0-11.4-1.4 1.4m-8.6 8.6-1.4 1.4M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z';

  function setTheme(t) {
    doc.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#07070A' : '#F4F0E7');
    if (themeIcon) themeIcon.setAttribute('d', t === 'dark' ? SUN : MOON);
    try { localStorage.setItem('theme', t); } catch (e) {}
  }
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  setTheme(saved === 'dark' ? 'dark' : 'light');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      setTheme(doc.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* ---------- language ---------- */
  var langBtn = document.getElementById('langBtn');
  var langLbl = document.getElementById('langLbl');
  var TITLES = {
    ar: 'محمد الشربيني — مطور واجهات أمامية',
    en: 'Mohammed El-Sherbiny — Front-End Developer'
  };

  function setLang(l) {
    doc.setAttribute('lang', l);
    doc.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
    document.title = TITLES[l] || TITLES.ar;
    if (langLbl) langLbl.textContent = l === 'ar' ? 'EN' : 'ع';
    Array.prototype.forEach.call(document.querySelectorAll('#f-type option'), function (o) {
      var ar = o.getAttribute('data-ar') || o.getAttribute('data-ar-text');
      var en = o.getAttribute('data-en');
      if (!ar) { o.setAttribute('data-ar', o.textContent); ar = o.textContent; }
      o.textContent = l === 'ar' ? ar : (en || ar);
    });
    try { localStorage.setItem('lang', l); } catch (e) {}
  }
  var savedLang = null;
  try { savedLang = localStorage.getItem('lang'); } catch (e) {}
  if (savedLang === 'en') setLang('en');
  if (langBtn) {
    langBtn.addEventListener('click', function () {
      setLang(doc.getAttribute('lang') === 'ar' ? 'en' : 'ar');
    });
  }

  /* ---------- header, progress, menu ---------- */
  var hdr = document.getElementById('hdr');
  var bar = document.getElementById('progressBar');
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset || doc.scrollTop;
    if (hdr) hdr.classList.toggle('stuck', y > 24);
    if (bar) {
      var max = doc.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, y / max) : 0;
      bar.style.transform = 'scaleX(' + p + ')';
      bar.style.width = '100%';
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      doc.style.overflow = open ? 'hidden' : '';
    });
    Array.prototype.forEach.call(nav.querySelectorAll('a'), function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        doc.style.overflow = '';
      });
    });
  }

  /* ---------- reveal on scroll ---------- */
  var items = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(items, function (el) { el.classList.add('in'); });
  }

  /* ---------- marquee: duplicate for a seamless loop ---------- */
  var track = document.getElementById('stripTrack');
  if (track) track.innerHTML = track.innerHTML + track.innerHTML;

  /* ---------- hero WebGL shader ---------- */
  var canvas = document.getElementById('fx');
  var hero = document.getElementById('hero');

  function initShader() {
    if (!canvas || !hero || reduce) { if (hero) hero.classList.add('no-gl'); return; }
    var gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power' })
          || canvas.getContext('experimental-webgl');
    if (!gl) { hero.classList.add('no-gl'); return; }

    var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}';
    var FS = [
      'precision mediump float;',
      'uniform vec2 u_res;',
      'uniform float u_time;',
      'uniform vec2 u_ptr;',
      'uniform float u_str;',
      'uniform float u_zoom;',
      'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
      'float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);vec2 u=f*f*(3.0-2.0*f);',
      ' return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),u.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),u.x),u.y);}',
      'float fbm(vec2 p){float v=0.0;float a=0.5;for(int i=0;i<4;i++){v+=a*noise(p);p*=2.02;a*=0.5;}return v;}',
      'void main(){',
      ' vec2 p=(gl_FragCoord.xy-0.5*u_res)/u_res.y;',
      ' float t=u_time*0.075;',
      ' vec2 q=p*vec2(1.55,3.1)*u_zoom;',
      ' float w=fbm(q+vec2(t*0.7,-t*0.5));',
      ' float f=fbm(q*1.15+vec2(w*1.35,-w*0.95)+vec2(-t*0.35,t*0.22));',
      ' float m=smoothstep(0.42,0.95,f);m*=m;',
      ' vec2 pp=(u_ptr-0.5)*vec2(u_res.x/u_res.y,1.0)*2.0;',
      ' vec2 pp2=vec2(cos(t*0.33)*0.55,sin(t*0.27)*0.34);',
      ' float glow=exp(-length(p-pp)*length(p-pp)*2.4);',
      ' float glow2=exp(-length(p-pp2)*length(p-pp2)*1.6);',
      ' vec3 bg=vec3(0.027,0.027,0.039);',
      ' vec3 acc=vec3(1.0,0.60,0.34);',
      ' vec3 col=bg;',
      ' col+=acc*m*0.36*u_str;',
      ' col+=vec3(0.94,0.92,0.88)*pow(f,2.6)*0.05*u_str;',
      ' col+=acc*glow*0.20;',
      ' col+=acc*glow2*m*0.30*u_str;',
      ' float vig=smoothstep(1.6,0.15,length(p*vec2(0.66,1.0)));',
      ' col*=mix(0.30,1.0,vig);',
      ' col+=(hash(gl_FragCoord.xy+fract(u_time))-0.5)*0.013;',
      ' gl_FragColor=vec4(col,1.0);',
      '}'
    ].join('\n');

    function sh(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { return null; }
      return s;
    }
    var vs = sh(gl.VERTEX_SHADER, VS);
    var fs = sh(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) { hero.classList.add('no-gl'); return; }
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { hero.classList.add('no-gl'); return; }
    gl.useProgram(prog);

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    var uRes = gl.getUniformLocation(prog, 'u_res');
    var uTime = gl.getUniformLocation(prog, 'u_time');
    var uPtr = gl.getUniformLocation(prog, 'u_ptr');
    var uStr = gl.getUniformLocation(prog, 'u_str');
    var uZoom = gl.getUniformLocation(prog, 'u_zoom');

    var ptr = { x: 0.68, y: 0.42 };
    var target = { x: 0.68, y: 0.42 };
    var lite = /(?:\?|&)lite=1/.test(location.search);
    var scale = lite ? 0.3 : (window.innerWidth < 700 ? 0.6 : 0.75);
    var dpr = lite ? 1 : Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.35 : 1.6);
    var w = 0, h = 0, visible = true, running = true;

    function resize() {
      var r = hero.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width * dpr * scale));
      h = Math.max(1, Math.round(r.height * dpr * scale));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
      var small = window.innerWidth < 860;
      gl.uniform1f(uStr, small ? 0.44 : 0.95);
      gl.uniform1f(uZoom, small ? 1.95 : 1.0);
    }
    resize();
    window.addEventListener('resize', function () {
      scale = lite ? 0.3 : (window.innerWidth < 700 ? 0.6 : 0.75);
      dpr = lite ? 1 : Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.35 : 1.6);
      resize();
    }, { passive: true });

    function move(x, y) {
      var r = hero.getBoundingClientRect();
      target.x = Math.min(1, Math.max(0, (x - r.left) / r.width));
      target.y = Math.min(1, Math.max(0, 1 - (y - r.top) / r.height));
    }
    hero.addEventListener('pointermove', function (e) { move(e.clientX, e.clientY); }, { passive: true });
    hero.addEventListener('touchmove', function (e) {
      if (e.touches && e.touches[0]) move(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    var start = performance.now();
    function frame(now) {
      if (!running) return;
      var t = (now - start) / 1000;
      if (!ptr.touched) {
        target.x = 0.5 + Math.cos(t * 0.22) * 0.26;
        target.y = 0.5 + Math.sin(t * 0.31) * 0.22;
      }
      ptr.x += (target.x - ptr.x) * 0.045;
      ptr.y += (target.y - ptr.y) * 0.045;
      gl.uniform1f(uTime, t);
      gl.uniform2f(uPtr, ptr.x, ptr.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!canvas.classList.contains('ready')) canvas.classList.add('ready');
      requestAnimationFrame(frame);
    }
    hero.addEventListener('pointerdown', function () { ptr.touched = true; }, { passive: true });

    /* stop drawing when the hero is off-screen or the tab is hidden */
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
  }
  try { initShader(); } catch (e) { if (hero) hero.classList.add('no-gl'); }

  /* ---------- project request -> WhatsApp ---------- */
  var form = document.getElementById('reqForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (form.elements.name.value || '').trim();
      var type = form.elements.type.value || '';
      var details = (form.elements.details.value || '').trim();
      if (!name || !details) {
        var first = !name ? form.elements.name : form.elements.details;
        first.focus();
        first.style.borderColor = 'var(--accent)';
        return;
      }
      var ar = doc.getAttribute('lang') === 'ar';
      var msg = ar
        ? 'مرحبًا محمد،\nأنا ' + name + '.\nنوع المشروع: ' + type + '\n\n' + details
        : 'Hi Mohammed,\nI\'m ' + name + '.\nProject type: ' + type + '\n\n' + details;
      var url = 'https://wa.me/201042766336?text=' + encodeURIComponent(msg);
      window.open(url, '_blank', 'noopener');
      form.classList.add('ok');
      setTimeout(function () { form.classList.remove('ok'); }, 2400);
    });
  }
})();
