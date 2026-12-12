(function () {
  var root = document.documentElement;
  var lang = (root.lang || 'es').slice(0, 2);
  var T = {
    es: {
      formDemo: 'Formulario de demostración: el envío aún no está conectado.',
      formSending: 'Enviando…',
      formOk: '¡Gracias! Hemos recibido tu solicitud. En unos minutos te llegará un email de confirmación (revisa también la carpeta de spam).',
      formErr: 'No se ha podido enviar. Comprueba tu conexión e inténtalo de nuevo.',
      formFix: 'Revisa los campos marcados: nombre, clínica y un email válido.',
      formPriv: 'Para continuar, acepta la política de privacidad.',
      again: 'Ver de nuevo', open: 'Menú', close: 'Cerrar'
    },
    en: {
      formDemo: 'Demo form: submissions are not connected yet.',
      formSending: 'Sending…',
      formOk: 'Thank you! We have received your request. A confirmation email will arrive in a few minutes (please check your spam folder too).',
      formErr: 'We could not send it. Check your connection and try again.',
      formFix: 'Please check the highlighted fields: name, clinic and a valid email.',
      formPriv: 'To continue, please accept the privacy policy.',
      again: 'Watch again', open: 'Menu', close: 'Close'
    }
  }[lang] || {};

  // Capturas por sección (?shot=<id>): usado por cook/tools/harness.py
  var shot = new URLSearchParams(location.search).get('shot');
  if (shot) {
    var target = shot === 'hero' ? document.getElementById('inicio') : shot === 'footer' ? document.querySelector('.ft') : document.getElementById(shot);
    if (target) { document.body.classList.add('shot'); target.classList.add('shot-on'); }
  }
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var motion = !shot && !reduce;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  // ---------- Scroll suave (Lenis, el mismo que usa la referencia) ----------
  var lenis = null;
  if (motion && window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95 });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  }
  function scrollToEl(el) {
    var y = el === document.getElementById('inicio') ? 0 : el.getBoundingClientRect().top + scrollY;
    if (lenis) lenis.scrollTo(y, { duration: 1.6 });
    else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }

  // ---------- Menú a pantalla completa ----------
  var menu = document.getElementById('menu');
  var menuBtn = document.querySelector('.hd-menu');
  var menuTxt = document.querySelector('.hd-menu-txt');
  function setMenu(open) {
    if (!menu) return;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    root.classList.toggle('menu-open', open);
    if (menuTxt) menuTxt.textContent = open ? T.close : T.open;
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add('is-open'); });
      if (lenis) lenis.stop();
      var first = menu.querySelector('a'); if (first) setTimeout(function () { first.focus(); }, 300);
    } else {
      menu.classList.remove('is-open');
      setTimeout(function () { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 800);
      if (lenis) lenis.start();
    }
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); } });

  // ---------- Enlaces internos con el mismo scroll suave ----------
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var el = document.getElementById(a.getAttribute('href').slice(1));
    if (!el) return;
    e.preventDefault();
    var wasOpen = root.classList.contains('menu-open');
    if (wasOpen) setMenu(false);
    setTimeout(function () { scrollToEl(el); }, wasOpen ? 350 : 0);
  });

  // ---------- Aparición al hacer scroll ----------
  var REVEAL = '.page .eyebrow, .ft .eyebrow, .h2, .lead, .spec-body, .tile, .spec-text > .btn, .spec-media, .award-feats li, .team-body, .team-arrows, .member, .video-frame, .press-logos a, .perks > div, .founders-note, .form, .pf-rail, .pf-note, .ft-nav a, .ft-lang, .ft-claim, .legal';
  var items = Array.prototype.filter.call(document.querySelectorAll(REVEAL), function (el) { return !el.closest('.s-hero'); });
  items.forEach(function (el) {
    if (el.classList.contains('h2')) {
      var m = document.createElement('span'); m.className = 'h2-mask';
      while (el.firstChild) m.appendChild(el.firstChild);
      el.appendChild(m);
    } else if (el.classList.contains('eyebrow')) {
      Array.prototype.slice.call(el.childNodes).forEach(function (n) {
        if (n.nodeType === 3 && n.textContent.trim()) { var s = document.createElement('span'); s.className = 'eb-txt'; s.textContent = n.textContent; el.replaceChild(s, n); }
      });
    }
    el.setAttribute('data-r', '');
  });
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  function runCounter(c) {
    var to = +c.getAttribute('data-count'), from = +(c.getAttribute('data-from') || 0), t0 = performance.now(), dur = 1600;
    (function step(t) {
      var k = clamp((t - t0) / dur, 0, 1);
      c.textContent = Math.round(from + (to - from) * (1 - Math.pow(2, -10 * k)));
      if (k < 1) requestAnimationFrame(step); else c.textContent = to;
    })(t0);
  }
  if (!motion || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    counters.forEach(function (c) { c.textContent = c.getAttribute('data-from') || '0'; });
    var io = new IntersectionObserver(function (entries) {
      var k = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, d = 0.05 + k * 0.09; k++;
        el.style.setProperty('--d', d + 's');
        el.classList.add('is-in');
        Array.prototype.forEach.call(el.querySelectorAll('[data-count]'), function (c) { setTimeout(function () { runCounter(c); }, d * 1000 + 150); });
        setTimeout(function () { el.removeAttribute('data-r'); el.style.removeProperty('--d'); }, (d + 1.4) * 1000);
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  // ---------- Movimiento ligado al scroll ----------
  var hd = document.querySelector('.hd');
  var probe = document.querySelector('.probe');
  var probeMm = document.querySelector('.probe-mm');
  var hero = document.getElementById('inicio');
  var heroCopy = document.querySelector('.hero-copy');
  var heroTooth = document.querySelector('.hero-tooth');
  var drive = document.querySelector('[data-drive]');
  var vframe = document.querySelector('.video-frame');
  var speeds = Array.prototype.slice.call(document.querySelectorAll('[data-speed]'));
  var tones = Array.prototype.slice.call(document.querySelectorAll('main [data-tone], .ft[data-tone]'));
  function toneAt(y) {
    var t = 'dark';
    tones.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) t = s.getAttribute('data-tone'); });
    return t;
  }
  var ticking = false;
  function update() {
    ticking = false;
    var ih = innerHeight, y = scrollY;
    var max = document.documentElement.scrollHeight - ih;
    var p = max > 0 ? clamp(y / max, 0, 1) : 0;
    if (hd) hd.setAttribute('data-tone', toneAt(38));
    if (probe) { probe.style.setProperty('--p', p.toFixed(4)); probe.setAttribute('data-tone', toneAt(ih / 2)); if (probeMm) probeMm.textContent = (p * 6).toFixed(1).replace('.', lang === 'es' ? ',' : '.') + ' mm'; }
    if (!motion) return;
    var hh = hero.offsetHeight;
    var hp = clamp(y / hh, 0, 1);
    if (heroCopy) { heroCopy.style.transform = 'translateY(' + (y * 0.32).toFixed(1) + 'px)'; heroCopy.style.opacity = (1 - hp * 1.3).toFixed(3); }
    if (heroTooth) heroTooth.style.setProperty('--sp', hp.toFixed(3));
    speeds.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > ih + 200) return;
      var off = (r.top + r.height / 2) - ih / 2;
      el.style.translate = '0 ' + (-off * parseFloat(el.getAttribute('data-speed'))).toFixed(1) + 'px';
    });
    if (drive) {
      var r = drive.getBoundingClientRect();
      var k = clamp((ih - r.top) / (ih * 0.75), 0, 1);
      drive.style.setProperty('--drive', ((1 - easeOut(k)) * -Math.min(innerWidth * 0.75, 1100)).toFixed(1) + 'px');
    }
    if (vframe) {
      var rv = vframe.getBoundingClientRect();
      var kv = clamp((ih - rv.top) / (ih * 0.85), 0, 1);
      vframe.style.setProperty('--vs', (0.72 + 0.28 * easeOut(kv)).toFixed(4));
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();

  // Diente del hero: se inclina hacia el puntero
  if (heroTooth && motion && matchMedia('(hover: hover)').matches) {
    hero.addEventListener('pointermove', function (e) {
      var r = heroTooth.getBoundingClientRect();
      heroTooth.style.setProperty('--ry', ((e.clientX - (r.left + r.width / 2)) / innerWidth * 30).toFixed(2) + 'deg');
      heroTooth.style.setProperty('--rx', (-(e.clientY - (r.top + r.height / 2)) / innerHeight * 22).toFixed(2) + 'deg');
    });
    hero.addEventListener('pointerleave', function () { heroTooth.style.setProperty('--ry', '0deg'); heroTooth.style.setProperty('--rx', '0deg'); });
  }

  // ---------- Plataforma: línea de 5 pasos ----------
  var pfSec = document.getElementById('plataforma');
  var pfTabs = Array.prototype.slice.call(document.querySelectorAll('.pf-tabs [role="tab"]'));
  var pfPanels = Array.prototype.slice.call(document.querySelectorAll('.pf-panel'));
  var pfBgs = Array.prototype.slice.call(document.querySelectorAll('.pf-bgs img'));
  var pfTabsBox = document.querySelector('.pf-tabs');
  var pfCur = 0, pfTimer = null, pfUser = false;
  function setPf(i, focus) {
    pfCur = (i + pfTabs.length) % pfTabs.length;
    pfTabs.forEach(function (t, k) { var on = k === pfCur; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; });
    pfPanels.forEach(function (p, k) { var on = k === pfCur; p.classList.toggle('is-on', on); p.hidden = !on; });
    pfBgs.forEach(function (b, k) { b.classList.toggle('is-on', k === pfCur); });
    if (pfTabsBox) pfTabsBox.style.setProperty('--pf', ((pfCur + 1) / pfTabs.length * 100) + '%');
    if (focus) pfTabs[pfCur].focus();
  }
  function stopAuto() { pfUser = true; clearInterval(pfTimer); }
  pfTabs.forEach(function (t, k) {
    t.addEventListener('click', function () { stopAuto(); setPf(k); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); stopAuto(); setPf(pfCur + (e.key === 'ArrowRight' ? 1 : -1), true); }
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-pf-step]'), function (b) {
    b.addEventListener('click', function () { stopAuto(); setPf(pfCur + Number(b.getAttribute('data-pf-step'))); });
  });
  if (pfTabs.length) setPf(0);
  if (motion && pfSec && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        clearInterval(pfTimer);
        if (e.isIntersecting && !pfUser) pfTimer = setInterval(function () { setPf(pfCur + 1); }, 6500);
      });
    }, { threshold: 0.5 }).observe(pfSec);
    pfSec.addEventListener('pointerenter', function () { clearInterval(pfTimer); });
  }

  // ---------- Equipo: flechas sobre el carrusel nativo ----------
  var track = document.querySelector('.team-track');
  Array.prototype.forEach.call(document.querySelectorAll('[data-team]'), function (b) {
    b.addEventListener('click', function () {
      var card = track.querySelector('.member');
      var step = card ? card.getBoundingClientRect().width + 20 : 300;
      track.scrollBy({ left: step * Number(b.getAttribute('data-team')), behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  // ---------- Vídeo ----------
  if (vframe) {
    var video = vframe.querySelector('video');
    var play = vframe.querySelector('.video-play');
    play.addEventListener('click', function () {
      video.controls = true;
      vframe.classList.add('is-playing');
      var pr = video.play(); if (pr && pr.catch) pr.catch(function () {});
    });
    video.addEventListener('ended', function () {
      vframe.classList.remove('is-playing');
      video.controls = false;
      play.querySelector('.video-play-txt').textContent = T.again;
    });
  }

  // ---------- Formulario: envía a Google Apps Script (data-endpoint del <form>) ----------
  var form = document.querySelector('.form');
  if (form) {
    var msg = form.querySelector('.form-msg');
    var say = function (text, isError) { msg.textContent = text; msg.classList.toggle('is-error', !!isError); };
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    form.addEventListener('input', function (e) { e.target.removeAttribute('aria-invalid'); });
    form.addEventListener('change', function (e) { e.target.removeAttribute('aria-invalid'); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.classList.contains('is-sending')) return;

      // Validación
      var bad = [];
      ['nombre', 'clinica'].forEach(function (n) { if (!form.elements[n].value.trim()) bad.push(form.elements[n]); });
      if (!EMAIL_RE.test(form.elements.email.value.trim())) bad.push(form.elements.email);
      var priv = form.elements.privacidad;
      form.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
      bad.forEach(function (el) { el.setAttribute('aria-invalid', 'true'); });
      if (!priv.checked) priv.setAttribute('aria-invalid', 'true');
      if (bad.length) { say(T.formFix, true); bad[0].focus(); return; }
      if (!priv.checked) { say(T.formPriv, true); priv.focus(); return; }

      var endpoint = form.getAttribute('data-endpoint');
      if (!endpoint) { say(T.formDemo, true); return; }

      // Qué botón se pulsó: «Reservar mi plaza» (plaza) o «Demo remota» (demo)
      var by = e.submitter || document.activeElement;
      form.elements.solicitud.value = by && by.value === 'demo' ? 'demo' : 'plaza';

      var data = new URLSearchParams(new FormData(form));
      data.set('idioma', lang);
      data.set('pagina', location.href.split('#')[0]);

      var buttons = form.querySelectorAll('button');
      form.classList.add('is-sending');
      buttons.forEach(function (b) { b.disabled = true; });
      say(T.formSending);

      // no-cors: Apps Script no deja leer la respuesta; si la red responde, el envío ha llegado.
      fetch(endpoint, { method: 'POST', mode: 'no-cors', body: data })
        .then(function () { form.reset(); say(T.formOk); })
        .catch(function () { say(T.formErr, true); })
        .then(function () {
          form.classList.remove('is-sending');
          buttons.forEach(function (b) { b.disabled = false; });
        });
    });
  }
})();
