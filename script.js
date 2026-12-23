const WHATSAPP_NUMBER = "525517964204"; // Único lugar donde vive el número de WhatsApp (formato internacional, sin +)

/* ==========================================================================
   LAPMA · script.js
   Orden: utilidades · idioma · WhatsApp · marquesinas · cargador · revelados · menú ·
          modos (pin/scroll horizontal) · bucle de scroll (scrub) · hero (canvas + sello 3D) ·
          tilt/cursor/imán · contadores · ficha · formulario
   ========================================================================== */
(function () {
  'use strict';
  window.__lapma = true;

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mqDesk = window.matchMedia('(min-width: 1024px)');
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var clamp = function (v, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return Math.min(b, Math.max(a, v)); };
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  var vh = window.innerHeight, vw = window.innerWidth;

  /* ---------- Idioma ES / EN ---------- */
  var lang = 'es';
  try { lang = localStorage.getItem('lapma-lang') || 'es'; } catch (e) {}
  if (lang !== 'en') lang = 'es';
  var stmt = $('#stmt');
  var words = [];

  function buildWords() {
    if (!stmt) return;
    var tmp = document.createElement('div');
    tmp.innerHTML = stmt.innerHTML;
    stmt.innerHTML = '';
    words = [];
    function addWords(text, key) {
      text.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { stmt.appendChild(document.createTextNode(' ')); return; }
        var s = document.createElement('span');
        s.className = 'w' + (key ? ' k' : '');
        s.textContent = part;
        stmt.appendChild(s);
        words.push(s);
      });
    }
    Array.prototype.forEach.call(tmp.childNodes, function (n) {
      if (n.nodeType === 3) addWords(n.textContent, false);
      else addWords(n.textContent, true);
    });
  }

  function setLang(l) {
    lang = l;
    $$('[data-en]').forEach(function (el) {
      if (el.dataset.es === undefined) el.dataset.es = el.innerHTML;
      el.innerHTML = l === 'en' ? el.dataset.en : el.dataset.es;
    });
    root.lang = l === 'en' ? 'en' : 'es-MX';
    document.title = l === 'en'
      ? 'LAPMA | Los Angeles Produce Market Association · Connecting markets Mexico–United States'
      : 'LAPMA | Los Angeles Produce Market Association · Conectando mercados México–Estados Unidos';
    $$('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === l)); });
    try { localStorage.setItem('lapma-lang', l); } catch (e) {}
    buildWords();
    setupWA();
    scheduleUpdate();
  }

  /* ---------- WhatsApp ---------- */
  function waUrl(msg) { return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg); }
  function setupWA() {
    $$('[data-wa]').forEach(function (a) {
      if (!WHATSAPP_NUMBER) { a.classList.add('wa-hidden'); return; }
      var msg = (lang === 'en' && a.dataset.waEn) ? a.dataset.waEn : a.dataset.wa;
      a.href = waUrl(msg);
      a.target = '_blank';
      a.rel = 'noopener';
    });
    if (!WHATSAPP_NUMBER) $$('.wa-only').forEach(function (el) { el.classList.add('wa-hidden'); });
  }

  /* ---------- Marquesinas (duplica el contenido para bucle continuo) ---------- */
  function setupMarquee() {
    if (reduce) return;
    $$('.mq').forEach(function (mq) {
      var track = $('.mq-track', mq);
      if (!track) return;
      var kids = Array.prototype.slice.call(track.children);
      var w = track.scrollWidth || 1;
      var copies = Math.max(2, Math.ceil((vw * 2) / w));
      copies = Math.ceil(copies / 2) * 2;
      for (var i = 1; i < copies; i++) {
        kids.forEach(function (k) { var c = k.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c); });
      }
      mq.classList.add('ready');
    });
  }

  /* ---------- Cargador ---------- */
  var loader = $('#loader'), ldCount = $('#ldCount'), hero = $('#inicio');
  var loaderDone = false, t0 = performance.now();
  function ldTick(now) {
    if (loaderDone) return;
    var t = Math.min(1, (now - t0) / 1900);
    if (ldCount) ldCount.textContent = String(Math.round(t * 100)).padStart(3, '0');
    if (t < 1) requestAnimationFrame(ldTick);
  }
  function finishLoader() {
    if (loaderDone) return;
    loaderDone = true;
    if (ldCount) ldCount.textContent = '100';
    if (loader) { loader.classList.add('out'); setTimeout(function () { loader.classList.add('gone'); }, 800); }
    if (hero) hero.classList.add('go');
  }
  requestAnimationFrame(ldTick);
  setTimeout(finishLoader, reduce ? 400 : 2000);
  setTimeout(function () { if (hero) hero.classList.add('go'); }, 3300);

  /* ---------- Revelados con respaldo por geometría ---------- */
  var tiles = $$('.tile');
  tiles.forEach(function (t, i) { t.style.setProperty('--d', (Math.floor(i / 3) + (i % 3)) * 90 + 'ms'); });
  var rvs = $$('.rv').concat(tiles);
  function show(el) { el.classList.add('in'); }
  var io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rvs.forEach(function (el) { io.observe(el); });
  } else { rvs.forEach(show); }
  function sweep() {
    rvs.forEach(function (el) {
      if (el.classList.contains('in')) return;
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.96 && r.bottom > 0) show(el);
    });
  }

  /* ---------- Menú móvil ---------- */
  var burger = $('.burger'), menu = $('#menu');
  function setMenu(open) {
    if (!menu || !burger) return;
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', String(!open));
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  if (menu) $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Referencias de secciones ---------- */
  var hdr = $('#hdr'), corr = $('#corredor'), fresc = $('#frescura'), prod = $('#productos'), track = $('#track');
  var frame = $('#frFrame'), frImg = frame ? $('img', frame) : null;
  var route = $('#route'), truck = $('#truck'), nodes = $$('#nodes .nd'), stages = $$('.stg'), stagesEl = $('.stages');
  var cards = $$('.scard'), lgItems = $$('.lg-item'), lgPhotos = $$('.logi-ph .arch-frame');
  var ocards = $$('.ocard'), pars = $$('img.par'), parH = $$('.par-h');
  var themed = $$('[data-theme]');
  var railIds = ['inicio', 'nosotros', 'productos', 'socios', 'oportunidades', 'logistica', 'patrocinio', 'contacto'];
  var railSecs = railIds.map(function (id) { return document.getElementById(id); });
  var railDots = $$('.rd'), rail = $('.rail'), railTruck = $('.rail-truck');
  var seal = $('#seal'), seal3d = $('#seal3d');
  var routeLen = 0, nodeFr = [0.03, 0.3, 0.62, 0.95], trackW = 0, heroVisible = true;

  function setupRoute() {
    if (!route) return;
    try {
      routeLen = route.getTotalLength();
      nodes.forEach(function (n, i) {
        var p = route.getPointAtLength(routeLen * nodeFr[i]);
        n.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')');
      });
      if (corr) corr.classList.add('mapready');
    } catch (e) { routeLen = 0; }
  }

  function applyModes() {
    var pinOn = mqDesk.matches && !reduce;
    if (corr) corr.classList.toggle('pin', pinOn);
    if (prod) prod.classList.toggle('hs', pinOn);
    if (fresc) fresc.classList.toggle('live', !reduce);
    if (route) {
      if (pinOn && routeLen) { route.style.strokeDasharray = routeLen; route.style.strokeDashoffset = routeLen; }
      else { route.style.strokeDasharray = ''; route.style.strokeDashoffset = ''; }
    }
    if (prod) {
      if (pinOn && track) {
        trackW = track.scrollWidth;
        var h = trackW - vw + vh;
        prod.style.height = (h > vh ? h : vh * 5.2) + 'px';
      } else { prod.style.height = ''; track && track.style.removeProperty('--tx'); }
    }
  }

  /* ---------- Bucle de scroll: todo el scrub en un único rAF ---------- */
  var ticking = false;
  function scheduleUpdate() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  function update() {
    ticking = false;
    vh = window.innerHeight; vw = window.innerWidth;
    var sy = window.scrollY || window.pageYOffset;
    var max = Math.max(1, root.scrollHeight - vh);
    var sp = clamp(sy / max);
    root.style.setProperty('--sp', sp.toFixed(4));

    // Tema del encabezado según la sección que queda bajo la barra
    var light = false;
    for (var i = 0; i < themed.length; i++) {
      var tr = themed[i].getBoundingClientRect();
      if (tr.top <= 50 && tr.bottom > 50) { light = themed[i].dataset.theme === 'light'; break; }
    }
    if (hdr) hdr.classList.toggle('on-light', light);

    // Riel de ruta
    if (rail && rail.offsetParent !== null) {
      var rh = rail.clientHeight - 18;
      rail.style.setProperty('--ty', (sp * rh).toFixed(1) + 'px');
      var active = 0;
      railSecs.forEach(function (s, k) { if (s && s.getBoundingClientRect().top <= vh * 0.5) active = k; });
      railDots.forEach(function (d, k) { d.classList.toggle('on', k === active); });
    }

    // Hero: visibilidad y parallax del sello
    if (hero) {
      var hr = hero.getBoundingClientRect();
      heroVisible = hr.bottom > 0 && hr.top < vh;
      if (seal && heroVisible && !reduce) {
        var hp = clamp(-hr.top / Math.max(1, hr.height));
        seal.style.transform = 'translateY(' + (-12 * hp).toFixed(2) + '%) rotateZ(' + (6 * hp).toFixed(2) + 'deg)';
      }
    }

    // S2 · palabras que se encienden
    if (stmt && words.length) {
      var sr = stmt.getBoundingClientRect();
      var p2 = clamp((vh * 0.85 - sr.top) / (sr.height + vh * 0.25));
      var n = words.length;
      words.forEach(function (w, k) {
        var t = clamp((p2 * (n + 8) - k) / 8);
        w.style.opacity = (0.16 + 0.84 * t).toFixed(3);
      });
    }

    // S3 · tarjetas apiladas
    for (var c = 0; c < cards.length - 1; c++) {
      var cr = cards[c].getBoundingClientRect(), nr = cards[c + 1].getBoundingClientRect();
      var q = clamp((cr.bottom - nr.top) / Math.max(1, cr.height));
      cards[c].style.setProperty('--sc', (1 - 0.06 * q).toFixed(4));
      cards[c].style.setProperty('--cov', q.toFixed(3));
    }

    // S4 · corredor
    if (corr) {
      var rr = corr.getBoundingClientRect();
      if (corr.classList.contains('pin')) {
        var p4 = clamp(-rr.top / Math.max(1, rr.height - vh));
        var idx = Math.min(3, Math.floor(p4 * 4));
        stages.forEach(function (s, k) { s.classList.toggle('on', k === idx); });
        nodes.forEach(function (nd, k) { nd.classList.toggle('on', k <= idx); });
        if (routeLen) {
          route.style.strokeDashoffset = (routeLen * (1 - p4)).toFixed(1);
          var f = nodeFr[0] + p4 * (nodeFr[3] - nodeFr[0]);
          var pt = route.getPointAtLength(routeLen * f), pt2 = route.getPointAtLength(Math.min(routeLen, routeLen * f + 2));
          var ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI;
          var flip = Math.abs(ang) > 90 ? ' scale(1 -1)' : '';
          truck.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')' + flip);
        }
      } else {
        stages.forEach(function (s) { s.classList.remove('on'); });
        nodes.forEach(function (nd) { nd.classList.add('on'); });
        if (stagesEl) {
          var sr2 = stagesEl.getBoundingClientRect();
          stagesEl.style.setProperty('--lp', clamp((vh * 0.8 - sr2.top) / Math.max(1, sr2.height)).toFixed(3));
        }
      }
    }

    // S5 · imagen que se abre
    if (fresc && frame) {
      if (fresc.classList.contains('live')) {
        var fr = fresc.getBoundingClientRect();
        var p5 = clamp(-fr.top / Math.max(1, fr.height - vh));
        var e5 = ease(clamp(p5 / 0.7));
        var mob = vw < 768;
        var tb = (mob ? 0.2 : 0.16) * vh * (1 - e5), lr = (mob ? 0.07 : 0.22) * vw * (1 - e5), rad = 32 * (1 - e5);
        frame.style.clipPath = 'inset(' + tb.toFixed(1) + 'px ' + lr.toFixed(1) + 'px ' + tb.toFixed(1) + 'px ' + lr.toFixed(1) + 'px round ' + rad.toFixed(1) + 'px)';
        if (frImg) frImg.style.setProperty('--sc', (1.25 - 0.25 * e5 - 0.0 * p5).toFixed(4));
        fresc.classList.toggle('show', p5 > 0.6);
      } else { frame.style.clipPath = ''; if (frImg) frImg.style.removeProperty('--sc'); fresc.classList.add('show'); }
    }

    // S6 · scroll horizontal anclado
    if (prod && prod.classList.contains('hs') && track) {
      var pr = prod.getBoundingClientRect();
      var p6 = clamp(-pr.top / Math.max(1, pr.height - vh));
      track.style.setProperty('--tx', (-p6 * Math.max(0, trackW - vw)).toFixed(1) + 'px');
      parH.forEach(function (im) {
        var ir = im.parentNode.getBoundingClientRect();
        var off = clamp(((ir.left + ir.width / 2) - vw / 2) / vw, -1, 1);
        im.style.setProperty('--px', (-off * 6).toFixed(2) + '%');
      });
    }

    // Parallax interno de fotos en marco
    pars.forEach(function (im) {
      var r = im.parentNode.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var off = clamp(((r.top + r.height / 2) - vh / 2) / vh, -1, 1);
      im.style.setProperty('--py', (off * -5).toFixed(2) + '%');
    });

    // S8 · tarjetas con parallax diferencial
    if (mqDesk.matches && !reduce) {
      ocards.forEach(function (oc, k) {
        var r = oc.getBoundingClientRect();
        var off = clamp(((r.top + r.height / 2) - vh / 2) / vh, -1, 1);
        oc.style.setProperty('--py', (off * (k % 2 ? -26 : 26)).toFixed(1) + 'px');
      });
    }

    // S9 · ítem de logística activo
    var lgSec = $('#logistica');
    if (lgSec && lgItems.length) {
      var lr = lgSec.getBoundingClientRect();
      if (lr.top < vh && lr.bottom > 0) {
        var best = 0, bd = 1e9;
        lgItems.forEach(function (it, k) {
          var r = it.getBoundingClientRect();
          var d = Math.abs((r.top + r.height / 2) - vh / 2);
          if (d < bd) { bd = d; best = k; }
        });
        lgItems.forEach(function (it, k) { it.classList.toggle('on', k === best); });
        lgPhotos.forEach(function (ph, k) { ph.classList.toggle('on', k === (best < 5 ? 0 : 1)); });
      }
    }

    // Contadores
    $$('.cnt b').forEach(function (b) {
      if (b.dataset.done) return;
      var r = b.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0) runCounter(b);
    });

    sweep();
  }

  function runCounter(b) {
    b.dataset.done = '1';
    var target = parseInt(b.dataset.count, 10) || 0;
    if (reduce) { b.textContent = target; return; }
    var start = performance.now(), dur = 1400;
    b.textContent = '0';
    (function step(now) {
      var t = clamp((now - start) / dur);
      b.textContent = Math.round(ease(t) * target);
      if (t < 1) requestAnimationFrame(step); else b.textContent = target;
    })(start);
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', function () { applyModes(); scheduleUpdate(); resizeCanvas(); });
  if (mqDesk.addEventListener) mqDesk.addEventListener('change', function () { applyModes(); scheduleUpdate(); });

  /* ---------- Hero: canvas de flujo + sello 3D ---------- */
  var cv = $('#flow'), ctx = cv && cv.getContext ? cv.getContext('2d') : null;
  var parts = [], cw = 0, ch = 0, dpr = 1;
  var ptr = { x: -9999, y: -9999 }, tgt = { rx: 0, ry: 0 }, cur = { rx: 0, ry: 0 }, lastMove = -1e9;
  var colors = ['247,148,29', '246,227,43', '70,200,130', '244,239,224'];

  function resizeCanvas() {
    if (!cv || !ctx) return;
    var r = cv.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = vw < 768 ? 90 : 220;
    if (parts.length !== count) {
      parts = [];
      for (var i = 0; i < count; i++) {
        parts.push({ x: Math.random() * cw, y: Math.random() * ch, r: 1.5 + Math.random() * 2, a: 0.35 + Math.random() * 0.55, s: 0.6 + Math.random() * 0.9, ph: Math.random() * 6.28, c: colors[Math.floor(Math.random() * colors.length)] });
      }
    }
  }
  function stepParts(t) {
    parts.forEach(function (p) {
      var ang = Math.sin(p.x * 0.003 + t * 0.0004 + p.ph) + Math.cos(p.y * 0.004 - t * 0.0003);
      var vx = 0.9 * p.s + Math.cos(ang) * 0.7, vy = Math.sin(ang) * 0.9;
      var dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy;
      if (d2 < 14400) { var d = Math.sqrt(d2) || 1, f = (120 - d) / 120; vx += (dx / d) * f * 3; vy += (dy / d) * f * 3; }
      p.x += vx; p.y += vy;
      if (p.x > cw + 10) { p.x = -10; p.y = Math.random() * ch; }
      if (p.y < -10) p.y = ch + 10; else if (p.y > ch + 10) p.y = -10;
    });
  }
  function drawParts() {
    parts.forEach(function (p) {
      ctx.fillStyle = 'rgba(' + p.c + ',' + p.a + ')';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
    });
  }
  function heroLoop(now) {
    requestAnimationFrame(heroLoop);
    if (!heroVisible) return;
    if (ctx) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, 0, cw, ch);
      ctx.globalCompositeOperation = 'source-over';
      stepParts(now); drawParts();
    }
    if (seal3d) {
      if (now - lastMove > 2200) { tgt.ry = Math.sin(now / 9000 * 6.2832) * 14; tgt.rx = Math.sin(now / 7000 * 6.2832) * 4; }
      cur.rx += (tgt.rx - cur.rx) * 0.06; cur.ry += (tgt.ry - cur.ry) * 0.06;
      seal3d.style.setProperty('--rx', cur.rx.toFixed(2) + 'deg');
      seal3d.style.setProperty('--ry', cur.ry.toFixed(2) + 'deg');
    }
  }
  if (ctx) {
    resizeCanvas();
    if (reduce) { for (var s = 0; s < 120; s++) stepParts(s * 16); drawParts(); }
  }
  if (!reduce) requestAnimationFrame(heroLoop);
  if (hero && !reduce) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
      var sr = seal ? seal.getBoundingClientRect() : r;
      var cx = sr.left + sr.width / 2, cy = sr.top + sr.height / 2;
      tgt.ry = clamp((e.clientX - cx) / (vw / 2), -1, 1) * 22;
      tgt.rx = clamp((e.clientY - cy) / (vh / 2), -1, 1) * -16;
      lastMove = performance.now();
    });
    hero.addEventListener('pointerleave', function () { ptr.x = ptr.y = -9999; });
    window.addEventListener('deviceorientation', function (e) {
      if (e.gamma == null || e.beta == null) return;
      tgt.ry = clamp(e.gamma / 45, -1, 1) * 20;
      tgt.rx = clamp((e.beta - 45) / 45, -1, 1) * -14;
      lastMove = performance.now();
    });
  }

  /* ---------- Tilt 3D, resplandor de cursor, botones magnéticos ---------- */
  if (canHover && !reduce) {
    $$('[data-tilt]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--rx', ((0.5 - y) * 12).toFixed(2) + 'deg');
        el.style.setProperty('--ry', ((x - 0.5) * 14).toFixed(2) + 'deg');
        el.style.setProperty('--gx', (x * 100).toFixed(0) + '%');
        el.style.setProperty('--gy', (y * 100).toFixed(0) + '%');
        el.style.setProperty('--go', '1');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); el.style.setProperty('--go', '0');
      });
    });
    $$('.mag').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = clamp(((e.clientX - r.left) / r.width - 0.5) * 16, -8, 8), y = clamp(((e.clientY - r.top) / r.height - 0.5) * 16, -8, 8);
        el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
    var glow = $('.cursor-glow'), gx = 0, gy = 0, tx = 0, ty = 0;
    if (glow) {
      window.addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; glow.classList.add('on'); }, { passive: true });
      (function glowLoop() {
        gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
        glow.style.transform = 'translate(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px)';
        requestAnimationFrame(glowLoop);
      })();
    }
  }

  /* ---------- Ficha "Así se publica una oportunidad" (escritura en bucle) ---------- */
  var trans = { 'Nombre de la empresa': 'Company name', 'México': 'Mexico', 'Estados Unidos': 'United States', 'Canadá': 'Canada', 'Categoría de producto': 'Product category', 'Compra': 'Buy', 'Venta': 'Sell', 'Distribución': 'Distribution', 'Cantidad por confirmar': 'Quantity to be confirmed', 'Persona de contacto': 'Contact person', 'Descripción breve de la oportunidad': 'Short description of the opportunity' };
  var tr = function (t) { return lang === 'en' ? (trans[t] || t) : t; };
  var fichaEl = $('#ficha');
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function fichaLoop() {
    var rows = $$('dd', fichaEl).map(function (dd) { return { dd: dd, opts: dd.dataset.v.split('|'), i: 0 }; });
    while (true) {
      for (var k = 0; k < rows.length; k++) {
        var s = rows[k];
        while (true) { var fr = fichaEl.getBoundingClientRect(); if (fr.top < vh && fr.bottom > 0) break; await sleep(600); }
        var txt = tr(s.opts[s.i % s.opts.length]);
        s.dd.textContent = ''; s.dd.classList.add('typing');
        for (var c = 0; c < txt.length; c++) { s.dd.textContent += txt.charAt(c); await sleep(26); }
        s.dd.classList.remove('typing'); s.i++;
        await sleep(220);
      }
      await sleep(2600);
    }
  }
  if (fichaEl && !reduce) { setTimeout(function () { fichaLoop(); }, 1500); }

  /* ---------- Formulario → WhatsApp ---------- */
  var form = $('#form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (!WHATSAPP_NUMBER) return;
      var v = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
      var motivoEl = form.querySelector('input[name="motivo"]:checked');
      var motivo = motivoEl ? motivoEl.value : '';
      var msg;
      if (lang === 'en') {
        msg = 'Hello LAPMA, I am ' + v('f-nombre') + ' from ' + v('f-empresa') + ' (' + v('f-pais') + '). Sector: ' + v('f-sector') + '. Reason: ' + motivo + '.';
        if (v('f-tel')) msg += ' Phone: ' + v('f-tel') + '.';
        if (v('f-correo')) msg += ' Email: ' + v('f-correo') + '.';
        if (v('f-msg')) msg += ' Message: ' + v('f-msg');
      } else {
        msg = 'Hola LAPMA, soy ' + v('f-nombre') + ' de ' + v('f-empresa') + ' (' + v('f-pais') + '). Sector: ' + v('f-sector') + '. Motivo: ' + motivo + '.';
        if (v('f-tel')) msg += ' Teléfono: ' + v('f-tel') + '.';
        if (v('f-correo')) msg += ' Correo: ' + v('f-correo') + '.';
        if (v('f-msg')) msg += ' Mensaje: ' + v('f-msg');
      }
      window.open(waUrl(msg), '_blank', 'noopener');
    });
  }
  // Los CTA que llevan al formulario preseleccionan el motivo
  var gotoMap = { afiliacion: 'Afiliación', oportunidad: 'Publicar oportunidad' };
  $$('[data-goto]').forEach(function (a) {
    a.addEventListener('click', function () {
      var val = gotoMap[a.dataset.goto];
      var input = form && form.querySelector('input[name="motivo"][value="' + val + '"]');
      if (input) input.checked = true;
    });
  });

  /* ---------- Botón flotante: tooltip a los 4 s ---------- */
  var waFloat = $('.wa-float');
  if (waFloat) {
    setTimeout(function () { waFloat.classList.add('tip'); setTimeout(function () { waFloat.classList.remove('tip'); }, 5000); }, 4000);
  }

  /* ---------- Selector de idioma ---------- */
  $$('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.lang); }); });

  /* ---------- Arranque ---------- */
  setupMarquee();
  if (lang === 'en') setLang('en'); else { buildWords(); setupWA(); }
  setupRoute();
  applyModes();
  update();
  window.addEventListener('load', function () { setupRoute(); applyModes(); update(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { applyModes(); update(); });
  setTimeout(function () { applyModes(); update(); }, 2000);
  setTimeout(update, 4500);
})();
