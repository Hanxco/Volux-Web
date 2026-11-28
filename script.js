/* Volux landing page scripts. */

/* Mark JavaScript as available. The styles depend on the .js class, so this
   runs while the <head> is parsed, before the first paint. */
document.documentElement.classList.add('js');

(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }

  function onReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  /* Runs one feature on its own. An error in one feature must never stop the others,
     and above all must never leave the page hidden (see initReveal). */
  function safeRun(name, fn) {
    try { fn(); } catch (err) { console.error('Volux: "' + name + '" failed to start.', err); }
  }

  /* MediaQueryList.addEventListener does not exist in Safari 13 and older. */
  function onMediaChange(mq, handler) {
    if (mq.addEventListener) mq.addEventListener('change', handler);
    else if (mq.addListener) mq.addListener(handler);
  }

  /* ───── Reveal on scroll ───── */
  /* Must run first: the .js class hides every .reveal element until it gets .in. */
  function initReveal() {
    var reveals = document.querySelectorAll('.reveal');
    function showAll() {
      Array.prototype.forEach.call(reveals, function (el) { el.classList.add('in'); });
    }
    if (!('IntersectionObserver' in window)) { showAll(); return; }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    Array.prototype.forEach.call(reveals, function (el) { observer.observe(el); });
  }

  /* ───── Footer year ───── */
  function initYear() {
    var el = $('year');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ───── Header and mobile menu ───── */
  function initHeader() {
    var header = $('header');
    var toggle = $('menu-toggle');
    var nav = $('nav');
    if (!header || !toggle || !nav) return;

    function onScroll() {
      var y = window.scrollY;
      header.classList.toggle('scrolled', y > 24);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    function setMenu(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      nav.classList.toggle('open', open);
      header.classList.toggle('menu-open', open);
    }
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); }
    });
    onMediaChange(window.matchMedia('(min-width: 881px)'), function (mq) {
      if (mq.matches) setMenu(false);
    });

    /* Active link based on the visible section. #home is observed too, so the
       highlight is cleared when the visitor scrolls back to the top. */
    if (!('IntersectionObserver' in window)) return;
    var navLinks = Array.prototype.slice.call(nav.querySelectorAll('a:not(.btn)'));
    var sectionObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + entry.target.id;
          a.classList.toggle('active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    var sectionIds = navLinks.map(function (a) { return a.getAttribute('href').slice(1); });
    sectionIds.push('home');
    sectionIds.forEach(function (id) {
      var section = $(id);
      if (section) sectionObs.observe(section);
    });
  }

  /* ───── Hero chat: rotating use cases ───── */
  function initChat() {
    var chat = $('chat');
    var wrap = $('chat-wrap') || chat;
    var body = $('chat-body');
    var avatar = $('chat-avatar');
    var nameEl = $('chat-name');
    var tag = $('chat-tag');
    var tagIco = $('chat-tag-ico');
    var tagTitle = $('chat-tag-title');
    var tagSub = $('chat-tag-sub');
    var pauseBtn = $('chat-pause');
    if (!chat || !body || !avatar || !nameEl || !tag || !tagIco || !tagTitle || !tagSub) return;

    /* Icons are fixed markup from this file; user input never reaches innerHTML. */
    function icon(paths, size, sw) {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
    }
    var ICONS = {
      physio: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>',
      house: '<path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
      garage: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
      restaurant: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
      shop: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>'
    };
    var TAG_ICONS = {
      cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
      check: '<path d="M20 6 9 17l-5-5"/>'
    };

    /* Use cases. To add or change one, edit this list:
       side 'in' = customer message, 'out' = assistant reply. */
    var SCENES = [
      { icon: 'physio', name: 'Fisio Equilibrio', tagIcon: 'cal',
        tag: ['Cita añadida al calendario', 'Fuera de horario, sin intervención'],
        msgs: [
          ['in', 'Hola, ¿tenéis hueco mañana por la tarde para un masaje de espalda?', '22:47'],
          ['out', '¡Hola! Mañana tengo libre a las 17:00 y a las 18:30. ¿Cuál te viene mejor?', '22:47'],
          ['in', 'A las 18:30 perfecto', '22:48'],
          ['out', 'Hecho ✅ Masaje mañana a las 18:30. Te enviaré un recordatorio 2 horas antes.', '22:48']
        ] },
      { icon: 'house', name: 'Inmobiliaria Hogar', tagIcon: 'cal',
        tag: ['Visita agendada', 'Contacto guardado en tu CRM'],
        msgs: [
          ['in', 'Buenas, me interesa el piso de 3 habitaciones del centro. ¿Sigue disponible?', '21:12'],
          ['out', '¡Hola! Sí, sigue disponible: 98 m², terraza y ascensor. ¿Quieres verlo?', '21:12'],
          ['in', 'Sí, ¿puedo ir el sábado por la mañana?', '21:13'],
          ['out', 'Hecho ✅ Te espero el sábado a las 11:00. Te envío la ubicación y la ficha.', '21:13']
        ] },
      { icon: 'garage', name: 'Taller Motor Norte', tagIcon: 'cal',
        tag: ['Cita y ficha del vehículo creadas', 'Te avisa cuando el coche esté listo'],
        msgs: [
          ['in', 'Hola, me salta el testigo del aceite y suena raro al arrancar.', '07:58'],
          ['out', 'Gracias por avisar. Puedo darte cita hoy a las 16:00 para revisarlo. ¿Te va bien?', '07:58'],
          ['in', 'Sí, a las 16:00 voy', '07:59'],
          ['out', 'Hecho ✅ Hoy a las 16:00. Cuando el coche esté listo, te aviso por aquí.', '07:59']
        ] },
      { icon: 'restaurant', name: 'Restaurante La Brasa', tagIcon: 'cal',
        tag: ['Reserva registrada', 'Confirmación y recordatorio automáticos'],
        msgs: [
          ['in', 'Hola, ¿tenéis mesa para 6 este sábado a las 21:00?', '23:05'],
          ['out', '¡Hola! Sí, tengo mesa para 6 a las 21:00. ¿A nombre de quién la reservo?', '23:05'],
          ['in', 'A nombre de Laura', '23:06'],
          ['out', 'Reservado ✅ Sábado a las 21:00, 6 personas, a nombre de Laura.', '23:06']
        ] },
      { icon: 'shop', name: 'Zapatería Paso Firme', tagIcon: 'check',
        tag: ['Pedido guardado en tienda', 'Stock actualizado en tu hoja'],
        msgs: [
          ['in', 'Hola, ¿tenéis las zapatillas blancas del 40? Las vi en la web.', '19:40'],
          ['out', '¡Hola! Sí, nos quedan 2 pares del 40. ¿Te las guardo para recogerlas?', '19:40'],
          ['in', 'Sí, porfa. Paso mañana', '19:41'],
          ['out', 'Hecho ✅ Te las guardo hasta mañana a las 20:00 en el mostrador.', '19:41']
        ] }
    ];

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function setHead(scene) {
      avatar.innerHTML = icon(ICONS[scene.icon], 20, 2.2);
      nameEl.textContent = scene.name;
      tagIco.innerHTML = icon(TAG_ICONS[scene.tagIcon], 16, 2.5);
      tagTitle.textContent = scene.tag[0];
      tagSub.textContent = scene.tag[1];
    }
    function makeMsg(m, shown) {
      var d = document.createElement('div');
      d.className = 'msg ' + m[0] + (shown ? ' show' : '');
      d.appendChild(document.createTextNode(m[1]));
      var t = document.createElement('time');
      t.textContent = m[2];
      d.appendChild(t);
      return d;
    }
    function makeTyping() {
      var d = document.createElement('div');
      d.className = 'typing';
      d.innerHTML = '<span></span><span></span><span></span>';
      return d;
    }

    /* Fixed height: that of the longest scene, so the page does not jump when switching scenes. */
    function lockHeight() {
      body.style.minHeight = '0px';
      var max = 0;
      SCENES.forEach(function (scene) {
        body.textContent = '';
        scene.msgs.forEach(function (m) { body.appendChild(makeMsg(m, true)); });
        max = Math.max(max, body.offsetHeight);
      });
      body.textContent = '';
      body.style.minHeight = max + 'px';
    }

    if (reduceMotion) {
      // No animation: show the first scene complete and still, without a pause control.
      var first = SCENES[0];
      setHead(first);
      body.textContent = '';
      first.msgs.forEach(function (m) { body.appendChild(makeMsg(m, true)); });
      tag.classList.add('show');
      if (pauseBtn) pauseBtn.hidden = true;
      return;
    }

    /* Pause control (WCAG 2.2.2): a button, plus pausing while a mouse is over the chat. */
    var userPaused = false;
    var pointerInside = false;
    function isPaused() { return userPaused || pointerInside; }
    if (pauseBtn) {
      pauseBtn.addEventListener('click', function () {
        userPaused = !userPaused;
        pauseBtn.setAttribute('aria-pressed', String(userPaused));
      });
    }
    wrap.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pointerInside = true; });
    wrap.addEventListener('pointerleave', function () { pointerInside = false; });

    var run = 0, index = 0, running = false;

    /* Like setTimeout, but time only counts while the animation is not paused. */
    function wait(ms) {
      return new Promise(function (resolve) {
        var left = ms, last = Date.now();
        (function tick() {
          var now = Date.now();
          if (!isPaused()) left -= now - last;
          last = now;
          if (left <= 0) resolve(); else setTimeout(tick, Math.min(left, 100));
        })();
      });
    }

    async function play(id) {
      while (id === run) {
        var scene = SCENES[index];
        setHead(scene);
        body.textContent = '';
        tag.classList.remove('show');
        chat.classList.remove('switching');
        await wait(500);
        for (var i = 0; i < scene.msgs.length; i++) {
          if (id !== run) return;
          var m = scene.msgs[i];
          if (m[0] === 'out') {
            var typing = makeTyping();
            body.appendChild(typing);
            await wait(1000);
            if (id !== run) return;
            body.removeChild(typing);
          } else if (i > 0) {
            await wait(900);
            if (id !== run) return;
          }
          var el = makeMsg(m, false);
          body.appendChild(el);
          void el.offsetWidth;            // force the initial state to render before animating
          el.classList.add('show');
          await wait(650);
        }
        if (id !== run) return;
        tag.classList.add('show');
        await wait(4200);
        if (id !== run) return;
        tag.classList.remove('show');
        chat.classList.add('switching');
        await wait(450);
        if (id !== run) return;          // a stopped run must not advance the scene
        index = (index + 1) % SCENES.length;
      }
    }

    var visible = false;
    function sync() {
      var should = visible && !document.hidden;
      if (should && !running) { running = true; play(++run); }
      else if (!should && running) { running = false; run++; }
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        sync();
      }, { threshold: 0.2 }).observe(chat);
    } else {
      visible = true;
    }
    document.addEventListener('visibilitychange', sync);

    var resizeT;
    window.addEventListener('resize', function () {
      clearTimeout(resizeT);
      resizeT = setTimeout(function () {
        var was = running;
        running = false; run++;
        lockHeight();
        if (was) sync();
      }, 200);
    });

    lockHeight();
    body.textContent = '';
    sync();
  }

  /* ───── Sector tabs ───── */
  function initTabs() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;

    function selectTab(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = $(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
      tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectTab(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') next = tabs[0];
        if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); selectTab(next, true); }
      });
    });
  }

  /* ───── Carousel ───── */
  function initCarousel() {
    var track = $('carousel-track');
    var prev = $('carousel-prev');
    var next = $('carousel-next');
    var dotsBox = $('carousel-dots');
    if (!track || !prev || !next || !dotsBox || !track.children.length) return;
    var slides = Array.prototype.slice.call(track.children);

    function step() {
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return (slides[0].getBoundingClientRect().width + gap) || 1;
    }
    function maxIndex() {
      var visible = Math.max(1, Math.round(track.clientWidth / step()));
      return Math.max(0, slides.length - visible);
    }
    function currentIndex() {
      return Math.min(maxIndex(), Math.round(track.scrollLeft / step()));
    }
    function goTo(i) {
      i = Math.max(0, Math.min(i, maxIndex()));
      track.scrollTo({ left: i * step() });
    }

    var dots = [];
    function buildDots() {
      dotsBox.innerHTML = '';
      dots = [];
      for (var i = 0; i <= maxIndex(); i++) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Ir al ejemplo ' + (i + 1));
        b.setAttribute('aria-controls', 'carousel-track');
        b.addEventListener('click', goTo.bind(null, i));
        dotsBox.appendChild(b);
        dots.push(b);
      }
      update();
    }
    function update() {
      var i = currentIndex();
      dots.forEach(function (d, k) {
        if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    }

    prev.addEventListener('click', function () { goTo(currentIndex() - 1); });
    next.addEventListener('click', function () { goTo(currentIndex() + 1); });
    track.addEventListener('keydown', function (e) {
      if (e.target !== track) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(currentIndex() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(currentIndex() - 1); }
    });
    var scrollTimer;
    track.addEventListener('scroll', function () {
      cancelAnimationFrame(scrollTimer);
      scrollTimer = requestAnimationFrame(update);
    }, { passive: true });
    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(buildDots, 150);
    });
    buildDots();
  }

  /* ───── Form ───── */
  function initForm() {
    var form = $('contact-form');
    var button = $('submit-btn');
    var statusBox = $('form-status');
    var honeypot = $('contact-extra');          // checkbox "botcheck"
    var card = $('form-card');
    var captchaError = $('captcha-error');
    if (!form || !button || !statusBox || !honeypot || !card || !captchaError) return;
    var buttonLabel = button.querySelector('.btn-label') || button;

    var MESSAGES = {
      name: { valueMissing: 'Escribe tu nombre.' },
      email: {
        valueMissing: 'Escribe tu email para poder responderte.',
        typeMismatch: 'Revisa el email: debe tener el formato nombre@dominio.com.'
      },
      phone: { patternMismatch: 'Revisa el teléfono: usa solo números, espacios y, si quieres, el prefijo +34.' },
      message: { valueMissing: 'Cuéntanos brevemente qué te gustaría automatizar.' },
      consent: { valueMissing: 'Debes aceptar el tratamiento de tus datos para que pueda responderte.' }
    };
    var PHONE_CHARS_RE = /^\+?[\d\s().-]+$/;
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    /* A phone number needs real digits: 6 to 15, as in the E.164 standard. */
    function isValidPhone(val) {
      var digits = val.replace(/\D/g, '').length;
      return PHONE_CHARS_RE.test(val) && digits >= 6 && digits <= 15;
    }

    function errorFor(field) {
      var msgs = MESSAGES[field.id] || {};
      var val = field.type === 'checkbox' ? '' : field.value.trim();
      switch (field.id) {
        case 'name':
        case 'message':
          return val ? '' : msgs.valueMissing;
        case 'email':
          if (!val) return msgs.valueMissing;
          return EMAIL_RE.test(val) ? '' : msgs.typeMismatch;
        case 'phone':
          return !val || isValidPhone(val) ? '' : msgs.patternMismatch;
        case 'consent':
          return field.checked ? '' : msgs.valueMissing;
      }
      return '';
    }

    function validateField(field) {
      var text = errorFor(field);
      var box = $(field.id + '-error');
      if (box) box.textContent = text;
      if (text) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid');
      return !text;
    }

    var fields = ['name', 'email', 'phone', 'message', 'consent'].map($).filter(Boolean);
    fields.forEach(function (field) {
      var isCheckbox = field.type === 'checkbox';
      // The checkbox is only validated on submit and once it has shown an error:
      // tabbing past it must not raise an error early.
      if (!isCheckbox) {
        field.addEventListener('blur', function () {
          if (field.value.trim() === '' && !field.hasAttribute('aria-invalid')) return;
          validateField(field);
        });
      }
      field.addEventListener(isCheckbox ? 'change' : 'input', function () {
        if (field.hasAttribute('aria-invalid')) validateField(field);
      });
    });

    /* ── hCaptcha ──
       The Web3Forms script renders the widget (class "h-captcha") and hCaptcha adds a
       textarea named "h-captcha-response" to the form. Its value is the token, which is
       single use: after a failed request the widget must be reset to get a new one. */
    function captchaField() { return form.querySelector('[name="h-captcha-response"]'); }
    function setCaptchaError(text) { captchaError.textContent = text; }
    function checkCaptcha() {
      var field = captchaField();
      if (!field) {
        // The widget never loaded: blocked by an extension, or the network failed.
        setCaptchaError('No se ha podido cargar la verificación anti-spam. Recarga la página o desactiva el bloqueador de contenido.');
        return false;
      }
      if (!field.value) {
        setCaptchaError('Completa la verificación anti-spam para poder enviar.');
        return false;
      }
      setCaptchaError('');
      return true;
    }
    function resetCaptcha() {
      if (window.hcaptcha && typeof window.hcaptcha.reset === 'function') {
        try { window.hcaptcha.reset(); } catch (err) { /* nothing to reset */ }
      }
    }
    // hCaptcha refuses to run on pages opened as files ("Solicitud no permitida"): it needs a real host.
    if (location.protocol === 'file:') {
      console.warn('Volux: hCaptcha does not work on file:// pages. Serve the folder over http, e.g. run "python3 -m http.server 8000" and open http://localhost:8000');
    }
    // Called by hCaptcha (data-callback / data-expired-callback in the HTML).
    window.voluxCaptchaSolved = function () { setCaptchaError(''); };
    window.voluxCaptchaExpired = function () { setCaptchaError('La verificación ha caducado. Vuelve a completarla.'); };

    function setStatus(text, type) {
      statusBox.className = 'status' + (type ? ' is-' + type : '');
      statusBox.textContent = text;
    }
    var isSending = false;
    function setSending(sending) {
      isSending = sending;
      button.disabled = sending;
      button.setAttribute('aria-busy', String(sending));
      buttonLabel.textContent = sending ? 'Enviando…' : 'Enviar';
    }
    function showSuccess() {
      card.innerHTML =
        '<div class="success-panel" tabindex="-1" role="status">' +
          '<div class="ok" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></div>' +
          '<h3>Mensaje enviado</h3>' +
          '<p>Gracias, te respondemos en menos de 24 horas.</p>' +
        '</div>';
      var panel = card.querySelector('.success-panel');
      if (panel) panel.focus();
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (isSending) return;
      setStatus('', null);

      // A ticked honeypot means a bot: fake success and send nothing.
      if (honeypot.checked) { showSuccess(); return; }

      var firstInvalid = null;
      fields.forEach(function (field) {
        if (!validateField(field) && !firstInvalid) firstInvalid = field;
      });
      var captchaOk = checkCaptcha();
      if (firstInvalid || !captchaOk) {
        setStatus('Revisa los campos marcados en rojo.', 'error');
        if (firstInvalid) firstInvalid.focus();
        else {
          var frame = form.querySelector('.h-captcha iframe');
          if (frame) frame.focus();
        }
        return;
      }

      var accessKey = form.querySelector('[name="access_key"]');
      if (!accessKey || !accessKey.value || accessKey.value.indexOf('YOUR_') !== -1) {
        setStatus('El formulario aún no está configurado: falta la clave de envío.', 'error');
        console.warn('Volux: set your Web3Forms access key in the hidden access_key field.');
        return;
      }

      setSending(true);
      var controller = 'AbortController' in window ? new AbortController() : null;
      var timeout = controller ? setTimeout(function () { controller.abort(); }, 15000) : null;

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' },
        credentials: 'omit',
        signal: controller ? controller.signal : undefined
      })
        .then(function (response) {
          return response.json().catch(function () { return {}; }).then(function (data) {
            // Web3Forms replies with JSON: {success:true} on success, {success:false, message} otherwise.
            return response.ok && data.success !== false;
          });
        })
        .catch(function () { return false; })
        .then(function (sent) {
          if (timeout) clearTimeout(timeout);
          // Only the network outcome decides success. A rendering problem must never
          // be reported as "not sent", or the visitor would send the message twice.
          if (sent) { form.reset(); showSuccess(); return; }
          setSending(false);
          resetCaptcha();
          setCaptchaError('Vuelve a completar la verificación para reintentar.');
          setStatus('No se ha podido enviar el mensaje. Comprueba tu conexión e inténtalo de nuevo en unos minutos.', 'error');
        });
    });
  }

  onReady(function () {
    safeRun('reveal', initReveal);    // first, so a later failure cannot leave the page hidden
    safeRun('year', initYear);
    safeRun('header', initHeader);
    safeRun('chat', initChat);
    safeRun('tabs', initTabs);
    safeRun('carousel', initCarousel);
    safeRun('form', initForm);
  });
})();
