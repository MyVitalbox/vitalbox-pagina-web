/**
 * Vitalbox — Main JS
 * Theme toggle, parallax, nav, carousel, form, modal, reCAPTCHA
 */

(function () {
  'use strict';

  // ========================================
  // PARAMS — redirect to app store
  // ========================================
  var params = new Proxy(new URLSearchParams(window.location.search), {
    get: function (sp, prop) { return sp.get(prop); }
  });
  if (params.descargar) {
    var ua = navigator.userAgent.toLowerCase();
    if (ua.includes('android')) {
      window.location.href = 'https://play.google.com/store/apps/details?id=com.vitalbox.myvitalbox&hl=es_CO&gl=US&pli=1';
    } else if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('ipod')) {
      window.location.href = 'https://apps.apple.com/us/app/myvitalbox/id1473141787';
    } else {
      window.location.href = 'https://app.myvitalbox.com/';
    }
  }

  // ========================================
  // THEME TOGGLE
  // ========================================
  function updateNavLogo(theme) {
    var logo = document.getElementById('navLogo');
    if (!logo) return;
    logo.src = theme === 'dark' ? logo.getAttribute('data-logo-dark') : logo.getAttribute('data-logo-light');
    var hubLogo = document.getElementById('hubLogo');
    if (hubLogo) {
      hubLogo.src = theme === 'dark' ? hubLogo.getAttribute('data-logo-dark') : hubLogo.getAttribute('data-logo-light');
    }
  }

  function initTheme() {
    var toggle = document.getElementById('themeToggle');
    if (!toggle) return;

    var saved = localStorage.getItem('vb-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    updateNavLogo(saved);

    toggle.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme');
      var next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('vb-theme', next);
      updateNavLogo(next);
    });
  }
  initTheme();

  // ========================================
  // PARALLAX BACKGROUND SHAPES
  // ========================================
  function initParallax() {
    var shapes = document.querySelectorAll('.bg-shape');
    if (!shapes.length) return;

    var mouseX = 0, mouseY = 0;
    var winW = window.innerWidth, winH = window.innerHeight;

    window.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    window.addEventListener('resize', function () {
      winW = window.innerWidth;
      winH = window.innerHeight;
    });

    function animate() {
      var cx = (mouseX / winW - 0.5) * 2; // -1 to 1
      var cy = (mouseY / winH - 0.5) * 2;

      shapes.forEach(function (shape) {
        var speed = parseFloat(shape.getAttribute('data-parallax')) || 1;
        var x = cx * 30 * speed;
        var y = cy * 30 * speed;
        shape.style.transform = 'translate(' + x + 'px, ' + y + 'px)';
      });

      requestAnimationFrame(animate);
    }
    animate();
  }
  initParallax();

  // ========================================
  // NAV SCROLL
  // ========================================
  (function () {
    var nav = document.querySelector('.nav');
    if (!nav) return;
    window.addEventListener('scroll', function () {
      if (window.scrollY > 50) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    });
  })();

  // ========================================
  // MOBILE NAV TOGGLE
  // ========================================
  (function () {
    var toggle = document.getElementById('navToggle');
    var links = document.getElementById('navLinks');
    if (!toggle || !links) return;
    toggle.addEventListener('click', function () {
      links.classList.toggle('open');
    });
    links.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        links.classList.remove('open');
      });
    });
  })();

  // ========================================
  // TESTIMONIAL CAROUSEL (Vanilla)
  // ========================================
  (function () {
    var slides = document.querySelectorAll('.testi-slide');
    var dots = document.querySelectorAll('.testi-dot');
    if (slides.length === 0 || dots.length === 0) return;

    var current = 0;
    var interval;

    function showSlide(index) {
      slides.forEach(function (s) { s.style.display = 'none'; });
      dots.forEach(function (d) { d.classList.remove('active'); });
      slides[index].style.display = 'block';
      dots[index].classList.add('active');
      current = index;
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        var idx = parseInt(dot.getAttribute('data-index'));
        showSlide(idx);
        resetAuto();
      });
    });

    function nextSlide() {
      showSlide((current + 1) % slides.length);
    }

    function resetAuto() {
      clearInterval(interval);
      interval = setInterval(nextSlide, 6000);
    }

    showSlide(0);
    interval = setInterval(nextSlide, 6000);
  })();

  // ========================================
  // ACCESS DROPDOWN
  // ========================================
  (function () {
    var btn = document.getElementById('accessBtn');
    var dropdown = document.getElementById('accessDropdown');
    if (!btn || !dropdown) return;

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var isOpen = dropdown.classList.contains('open');
      closeDropdown();
      if (!isOpen) {
        dropdown.classList.add('open');
        btn.classList.add('open');
      }
    });

    document.addEventListener('click', function () { closeDropdown(); });

    dropdown.querySelectorAll('.access-item').forEach(function (item) {
      item.addEventListener('click', function () { closeDropdown(); });
    });

    function closeDropdown() {
      dropdown.classList.remove('open');
      btn.classList.remove('open');
    }
  })();

  // ========================================
  // MODAL
  // ========================================
  (function () {
    var modal = document.getElementById('myModal');
    if (!modal) return;
    var closeBtn = modal.querySelector('.close');
    function closeModal() {
      modal.style.display = 'none';
      document.body.style.overflow = '';
      localStorage.setItem('closeSignUp', 'true');
    }
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.style.display = 'none';
  })();

  // ========================================
  // HL7 INTERACTIVE DEMO
  // ========================================
  (function () {
    var demo = document.getElementById('hl7Demo');
    if (!demo) return;

    var tabs = demo.querySelectorAll('.hl7-tab');
    var codeBlock = demo.querySelector('.hl7-code-block');
    var codePre = demo.querySelector('.hl7-code-block pre');
    var resultPanel = demo.querySelector('.hl7-result-panel');
    var transformBtn = demo.querySelector('.hl7-transform-btn');

    var messages = {
      adt: {
        code: '<span class="hl7-segment">MSH</span>|<span class="hl7-component">^~\\&amp;</span>|<span class="hl7-field">VITALBOX</span>|<span class="hl7-field">MEDELLIN</span>|<span class="hl7-field">HOSPITAL</span>|<span class="hl7-field">BOGOTA</span>|<span class="hl7-value">202406271200</span>||<span class="hl7-segment">ADT^A01</span>|<span class="hl7-value">MSG001</span>|<span class="hl7-field">P</span>|<span class="hl7-value">2.5</span>\n<span class="hl7-segment">EVN</span>||<span class="hl7-value">202406271200</span>\n<span class="hl7-segment">PID</span>|<span class="hl7-value">1</span>||<span class="hl7-value">CC1234567890</span><span class="hl7-component">^^^CO</span>||<span class="hl7-field">PACIENTE</span><span class="hl7-component">^EDWARD JOSE ROMERO AVILA</span>||<span class="hl7-value">19900115</span>|<span class="hl7-field">M</span>|||<span class="hl7-field">CL 67 #52-20</span><span class="hl7-component">^^MEDELLIN</span><span class="hl7-component">^ANTIOQUIA</span><span class="hl7-component">^05001</span>|<span class="hl7-value">(+57)3146152681</span>|||<span class="hl7-field">S</span>|<span class="hl7-field">CAT</span>|<span class="hl7-value">12345-0</span><span class="hl7-component">^EPS</span>\n<span class="hl7-segment">PV1</span>|<span class="hl7-value">1</span>|<span class="hl7-field">I</span>|<span class="hl7-field">UCI^101^01^HOSPITAL</span>|||<span class="hl7-value">12345</span><span class="hl7-component">^MEDICO</span><span class="hl7-component">^GARCIA</span><span class="hl7-component">^MARIA</span>|<span class="hl7-value">67890</span><span class="hl7-component">^MEDICO</span><span class="hl7-component">^LOPEZ</span><span class="hl7-component">^CARLOS</span>|||<span class="hl7-field">MEDICINA GENERAL</span>|||||<span class="hl7-field">A</span>',
        result: '<div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-hospital-user"></i> Paciente</div><div class="hl7-card-value">Edward Jose Romero Avila</div><div class="hl7-card-sub">CC 1234567890 · Nacimiento: 15/01/1990 · Sexo: Masculino</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-location-dot"></i> Dirección</div><div class="hl7-card-value">CL 67 #52-20, Medellín, Antioquia</div><div class="hl7-card-sub">Teléfono: (+57) 314 615 26 81</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-building-columns"></i> EPS</div><div class="hl7-card-value">EPS Contributiva (CAT)</div><div class="hl7-card-sub">Código: 12345-0</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-user-doctor"></i> Médico Tratante</div><div class="hl7-card-value">Dr. Carlos López</div><div class="hl7-card-sub">Especialidad: Medicina General · UCI 101, HOSPITAL</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-calendar-check"></i> Tipo de Evento</div><div class="hl7-card-value">ADT^A01 — Admisión de Paciente</div><div class="hl7-card-sub">Fecha: 27/06/2024 12:00 · Estado: Activo</div></div>'
      },
      orm: {
        code: '<span class="hl7-segment">MSH</span>|<span class="hl7-component">^~\\&amp;</span>|<span class="hl7-field">VITALBOX</span>|<span class="hl7-field">MEDELLIN</span>|<span class="hl7-field">LABORATORIO</span>|<span class="hl7-field">BOGOTA</span>|<span class="hl7-value">202406271430</span>||<span class="hl7-segment">ORM^O01</span>|<span class="hl7-value">ORD002</span>|<span class="hl7-field">P</span>|<span class="hl7-value">2.5</span>\n<span class="hl7-segment">PID</span>|<span class="hl7-value">1</span>||<span class="hl7-value">CC9876543210</span><span class="hl7-component">^^^CO</span>||<span class="hl7-field">GIRALDO</span><span class="hl7-component">^JULIANA JARAMILLO</span>||<span class="hl7-value">19850220</span>|<span class="hl7-field">F</span>\n<span class="hl7-segment">ORC</span>|<span class="hl7-field">NW</span>|<span class="hl7-value">ORD-2024-002</span>|||<span class="hl7-field">SC</span>||<span class="hl7-value">1</span><span class="hl7-component">^202406271500</span>|||<span class="hl7-value">12345</span><span class="hl7-component">^MEDICO</span><span class="hl7-component">^GARCIA</span><span class="hl7-component">^MARIA</span>\n<span class="hl7-segment">OBR</span>|<span class="hl7-value">1</span>||<span class="hl7-value">LAB001</span><span class="hl7-component">^HEMOGLOBINA</span>|<span class="hl7-field">L</span>|||<span class="hl7-value">202406271430</span>|||<span class="hl7-field">N</span>|||<span class="hl7-value">12345</span><span class="hl7-component">^MEDICO</span>|<span class="hl7-value">(+57)3001234567</span>\n<span class="hl7-segment">OBR</span>|<span class="hl7-value">2</span>||<span class="hl7-value">LAB002</span><span class="hl7-component">^GLUCOSA EN AYUNAS</span>|<span class="hl7-field">L</span>|||<span class="hl7-value">202406271430</span>',
        result: '<div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-hospital-user"></i> Paciente</div><div class="hl7-card-value">Juliana Jaramillo</div><div class="hl7-card-sub">CC 9876543210 · Nacimiento: 20/02/1985 · Sexo: Femenino</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-file-prescription"></i> Orden Médica</div><div class="hl7-card-value">ORD-2024-002 — Nueva orden (NW)</div><div class="hl7-card-sub">Fecha: 27/06/2024 14:30 · Programada: 15:00</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-flask"></i> Examen #1</div><div class="hl7-card-value">HEMOGLOBINA — LAB001</div><div class="hl7-card-sub">Tipo: Laboratorio · Urgencia: No · Profesional: Dr. García</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-flask"></i> Examen #2</div><div class="hl7-card-value">GLUCOSA EN AYUNAS — LAB002</div><div class="hl7-card-sub">Tipo: Laboratorio · Solicitado: 27/06/2024 14:30</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-user-doctor"></i> Médico Solicitante</div><div class="hl7-card-value">Dr. María García</div><div class="hl7-card-sub">ID: 12345 · Contacto: (+57) 300 123 4567</div></div>'
      },
      oru: {
        code: '<span class="hl7-segment">MSH</span>|<span class="hl7-component">^~\\&amp;</span>|<span class="hl7-field">LABORATORIO</span>|<span class="hl7-field">BOGOTA</span>|<span class="hl7-field">VITALBOX</span>|<span class="hl7-field">MEDELLIN</span>|<span class="hl7-value">202406271600</span>||<span class="hl7-segment">ORU^R01</span>|<span class="hl7-value">RES003</span>|<span class="hl7-field">P</span>|<span class="hl7-value">2.5</span>\n<span class="hl7-segment">PID</span>|<span class="hl7-value">1</span>||<span class="hl7-value">CC9876543210</span>||<span class="hl7-field">GIRALDO</span><span class="hl7-component">^JULIANA JARAMILLO</span>||<span class="hl7-value">19850220</span>|<span class="hl7-field">F</span>\n<span class="hl7-segment">OBR</span>|<span class="hl7-value">1</span>||<span class="hl7-value">LAB001</span><span class="hl7-component">^HEMOGLOBINA</span>|<span class="hl7-field">L</span>|||<span class="hl7-value">202406271500</span>|||||<span class="hl7-field">F</span>\n<span class="hl7-segment">OBX</span>|<span class="hl7-value">1</span>|<span class="hl7-field">NM</span>|<span class="hl7-value">718-7</span><span class="hl7-component">^HEMOGLOBINA^LN</span>||<span class="hl7-value">14.2</span>|<span class="hl7-field">g/dL</span>|<span class="hl7-value">13.0-17.0</span>|<span class="hl7-field">N</span>|||<span class="hl7-field">F</span>\n<span class="hl7-segment">OBX</span>|<span class="hl7-value">2</span>|<span class="hl7-field">NM</span>|<span class="hl7-value">2345-7</span><span class="hl7-component">^GLUCOSA^LN</span>||<span class="hl7-value">92</span>|<span class="hl7-field">mg/dL</span>|<span class="hl7-value">70-100</span>|<span class="hl7-field">N</span>|||<span class="hl7-field">F</span>\n<span class="hl7-segment">OBX</span>|<span class="hl7-value">3</span>|<span class="hl7-field">NM</span>|<span class="hl7-value">789-8</span><span class="hl7-component">^COLESTEROL TOTAL^LN</span>||<span class="hl7-value">210</span>|<span class="hl7-field">mg/dL</span>|<span class="hl7-value"><125</span>|<span class="hl7-field">H</span>|||<span class="hl7-field">F</span><span class="hl7-comment">  ← Fuera de rango</span>\n<span class="hl7-segment">NTE</span>|<span class="hl7-value">1</span>||<span class="hl7-field">COLESTEROL ELEVADO — VALORAR DIETA Y EJERCICIO</span>',
        result: '<div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-hospital-user"></i> Paciente</div><div class="hl7-card-value">Juliana Jaramillo</div><div class="hl7-card-sub">CC 9876543210 · Nacimiento: 20/02/1985 · Sexo: Femenino</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-vial-circle-check"></i> Resultado #1 — HEMOGLOBINA</div><div class="hl7-card-value">14.2 g/dL <span style="display:inline-block;background:rgba(126,231,135,0.15);color:#7ee787;padding:2px 10px;border-radius:10px;font-size:0.75rem;margin-left:8px;">Normal</span></div><div class="hl7-card-sub">Rango de referencia: 13.0 — 17.0 g/dL</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-vial-circle-check"></i> Resultado #2 — GLUCOSA</div><div class="hl7-card-value">92 mg/dL <span style="display:inline-block;background:rgba(126,231,135,0.15);color:#7ee787;padding:2px 10px;border-radius:10px;font-size:0.75rem;margin-left:8px;">Normal</span></div><div class="hl7-card-sub">Rango de referencia: 70 — 100 mg/dL</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-triangle-exclamation" style="color:var(--orange);"></i> Resultado #3 — COLESTEROL TOTAL</div><div class="hl7-card-value">210 mg/dL <span style="display:inline-block;background:rgba(244,126,32,0.15);color:var(--orange);padding:2px 10px;border-radius:10px;font-size:0.75rem;margin-left:8px;">Alto</span></div><div class="hl7-card-sub">Rango de referencia: <125 mg/dL · Nota: COLESTEROL ELEVADO — VALORAR DIETA Y EJERCICIO</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-clock"></i> Procesado</div><div class="hl7-card-value">27/06/2024 16:00 — ORU^R01</div><div class="hl7-card-sub">Resultados finales · Estado: Completado</div></div>'
      }
    };

    var activeTab = 'adt';
    var transformed = false;

    function setTab(type) {
      activeTab = type;
      transformed = false;
      tabs.forEach(function (t) { t.classList.remove('active'); });
      demo.querySelector('.hl7-tab[data-type="' + type + '"]').classList.add('active');
      codePre.innerHTML = messages[type].code;
      resultPanel.innerHTML = '<div class="hl7-result-empty"><span>Presiona <strong style="color:var(--cyan);">Transformar →</strong> para ver el mensaje en lenguaje natural.</span></div>';
      codeBlock.classList.remove('processing');
      transformBtn.style.display = 'block';
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        setTab(tab.getAttribute('data-type'));
      });
    });

    transformBtn.addEventListener('click', function () {
      if (transformed) return;
      transformed = true;

      codeBlock.classList.add('processing');
      transformBtn.style.display = 'none';

      setTimeout(function () {
        codeBlock.classList.remove('processing');
        resultPanel.innerHTML = messages[activeTab].result;
      }, 600);
    });

    // Initial load — show first tab with HL7 code, wait for user click
    setTab('adt');
  })();

  // ========================================
  // INTERACTIVE HUB — Click nodes to show details
  // ========================================
  (function () {
    var nodes = document.querySelectorAll('.arch-node');
    var detail = document.querySelector('.arch-detail-panel');
    var detailTitle = detail ? detail.querySelector('.arch-detail-title') : null;
    var detailBody = detail ? detail.querySelector('.arch-detail-body') : null;
    var closeBtn = detail ? detail.querySelector('.arch-detail-close') : null;
    if (!detail || !nodes.length) return;

    var data = {
      'HIS': { title: 'Sistemas Clínicos (HIS/EHR)', body: 'Conectores pre-construidos para Gomedisys, Tharsis, Sanitas y más de 15 sistemas de salud. Recibimos datos en HL7 v2, FHIR R4, JSON y XML a través de webhooks HTTP, TCP dedicado o lectura de bases de datos.' },
      'BullMQ': { title: 'BullMQ + Colas de Procesamiento', body: 'Motor de colas basado en Node.js que garantiza procesamiento asíncrono, reintentos automáticos con backoff exponencial y circuit breaker por destino. Nunca se pierde un mensaje.' },
      'Scripts': { title: 'Scripts & Transformers', body: 'Ejecutamos JavaScript en un sandbox aislado con timeout y límite de memoria. Soporta helpers nativos para HL7, FHIR, JSON y XML. La IA integrada puede generar, mejorar y depurar el código.' },
      'Destinos': { title: 'Destinos de Salida', body: 'Despachamos a HTTP, SOAP, TCP, bases de datos, archivos y otros canales. Conversión automática entre 12 rutas de formatos (HL7↔FHIR↔JSON↔XML). Templates con variables del sistema y personalizadas.' },
      'WebSocket': { title: 'WebSocket Streaming', body: 'Trazabilidad en tiempo real vía WebSocket. Suscripción por canal para ver cada mensaje procesándose en vivo. Fallback automático a HTTP polling si el WebSocket no está disponible.' },
      'Frontend': { title: 'Frontend Multiplataforma', body: 'Interfaz web responsive que funciona en cualquier dispositivo. Editor Monaco para scripts, panel de variables, carga de muestras HL7/JSON/XML, dry-run para probar transformaciones y dashboards de monitoreo.' }
    };

    nodes.forEach(function (node) {
      node.addEventListener('click', function () {
        var key = '';
        var spans = node.querySelectorAll('span');
        if (spans.length) key = spans[0].textContent.trim();
        for (var k in data) {
          if (key.includes(k) || (k === 'HIS' && key.includes('HIS')) || (k === 'BullMQ' && key.includes('BullMQ')) || (k === 'Scripts' && key.includes('Scripts')) || (k === 'Destinos' && key.includes('Destinos')) || (k === 'WebSocket' && key.includes('WebSocket')) || (k === 'Frontend' && key.includes('Frontend'))) {
            if (detailTitle) detailTitle.textContent = data[k].title;
            if (detailBody) detailBody.textContent = data[k].body;
            detail.classList.add('visible');
            nodes.forEach(function (n) { n.classList.remove('active'); });
            node.classList.add('active');
            break;
          }
        }
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        detail.classList.remove('visible');
        nodes.forEach(function (n) { n.classList.remove('active'); });
      });
    }

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.arch-node') && !e.target.closest('.arch-detail-panel')) {
        detail.classList.remove('visible');
        nodes.forEach(function (n) { n.classList.remove('active'); });
      }
    });
  })();

  // ========================================
  // PIPELINE DEMO V2 — Interactive with formats
  // ========================================
  (function () {
    var demo = document.getElementById('pipelineDemo');
    if (!demo) return;
    
    var processBtn = document.getElementById('processBtn2');
    var traceDiv = document.getElementById('demoTrace');
    var emptyDiv = document.getElementById('demoEmpty');
    var inFmt = document.getElementById('inFormat');
    var outFmt = document.getElementById('outFormat');
    var steps = document.querySelectorAll('.pipe-step');
    var running = false;

    var samples = {
      JSON: '{\n  "patientId": "CC1234567890",\n  "firstName": "Juan Carlos",\n  "lastName": "Paciente",\n  "birthDate": "1990-01-15",\n  "gender": "M",\n  "labOrders": [\n    { "code": "718-7", "name": "Hemoglobina" },\n    { "code": "2345-7", "name": "Glucosa en ayunas" },\n    { "code": "2093-3", "name": "Colesterol total" }\n  ],\n  "physician": "Dr. María García",\n  "facility": "Hospital Central — UCI 101"\n}',
      HL7_V2: 'MSH|^~\\&|VITALBOX|MEDELLIN|HOSPITAL|BOGOTA|202407141200||ORM^O01|MSG-001|P|2.5\nPID|1||CC1234567890^^^CO||PACIENTE^JUAN CARLOS||19900115|M|||CL 67 #52-20^^MEDELLIN\nOBR|1||LAB001^HEMOGLOBINA|L|||202407141200\nOBR|2||LAB002^GLUCOSA AYUNAS|L|||202407141200\nOBR|3||LAB003^COLESTEROL TOTAL|L|||202407141200',
      FHIR_R4: '{\n  "resourceType": "Bundle",\n  "type": "collection",\n  "entry": [{\n    "fullUrl": "urn:uuid:1",\n    "resource": {\n      "resourceType": "Patient",\n      "identifier": [{"value": "CC1234567890"}],\n      "name": [{"family": "Paciente","given": ["Juan Carlos"]}],\n      "birthDate": "1990-01-15",\n      "gender": "male"\n    }\n  },{\n    "fullUrl": "urn:uuid:2",\n    "resource": {\n      "resourceType": "ServiceRequest",\n      "code": {"coding": [{"code": "718-7","display": "Hemoglobina"}]}\n    }\n  }]\n}'
    };

    var traceTemplate = function (inF, outF, elapsed) {
      return '<div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-circle-arrow-down" style="color:var(--orange);"></i> RECEIVED — Mensaje recibido</div><div class="hl7-card-value">Webhook POST /lab-results</div><div class="hl7-card-sub">Formato detectado: ' + inF + ' · Timestamp: ' + new Date().toISOString() + '</div></div>' +
        '<div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-shield-halved" style="color:var(--blue);"></i> VALIDATED — Formato verificado</div><div class="hl7-card-value">✓ Mensaje ' + inF + ' válido</div><div class="hl7-card-sub">Estructura correcta · Sin errores de sintaxis</div></div>' +
        '<div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-code" style="color:var(--purple);"></i> PROCESSED — Scripts ejecutados (3/3)</div><div class="hl7-card-value">✓ validar_campos.js · ✓ extraer_lab.js · ✓ enriquecer_metadata.js</div><div class="hl7-card-sub">Sandbox JavaScript · 3 scripts completados sin errores</div></div>' +
        '<div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-shuffle" style="color:var(--cyan);"></i> TRANSFORMED — Conversión ' + inF + ' → ' + outF + '</div><div class="hl7-card-value">Payload convertido exitosamente</div><div class="hl7-card-sub">Ruta de conversión automática · Tamaño: ' + (Math.floor(Math.random()*300)+200) + ' bytes</div></div>' +
        '<div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-paper-plane" style="color:#7ee787;"></i> DISPATCHED — Entregado a 2/2 destinos</div><div class="hl7-card-value">✓ Lab System (HTTP 200) · ✓ EHR Central (HTTP 201)</div><div class="hl7-card-sub">Tiempo total: ' + elapsed + 'ms · Errores: 0 · Reintentos: 0</div></div>';
    };

    function resetPipeline() {
      running = false;
      steps.forEach(function (s) {
        var dot = s.querySelector('.pipe-dot');
        var label = s.querySelector('span');
        if (dot) { dot.style.borderColor = 'rgba(255,255,255,0.1)'; dot.style.background = 'rgba(0,0,0,0.3)'; dot.style.color = '#555'; dot.style.boxShadow = 'none'; }
        if (label) label.style.color = '#555';
      });
      if (traceDiv) traceDiv.style.display = 'none';
      if (emptyDiv) emptyDiv.style.display = 'flex';
      if (processBtn) processBtn.disabled = false;
    }

    function animatePipeline() {
      if (running) return;
      running = true;
      if (processBtn) processBtn.disabled = true;
      if (emptyDiv) emptyDiv.style.display = 'none';
      if (traceDiv) { traceDiv.style.display = 'flex'; }

      var delays = [0, 700, 1400, 2100, 2800];
      var colors = ['var(--orange)', 'var(--blue)', 'var(--purple)', 'var(--cyan)', '#7ee787'];
      var startTime = Date.now();

      delays.forEach(function (delay, i) {
        setTimeout(function () {
          steps.forEach(function (s) {
            var dot = s.querySelector('.pipe-dot');
            if (dot) { dot.style.borderColor = 'rgba(255,255,255,0.1)'; dot.style.background = 'rgba(0,0,0,0.3)'; dot.style.color = '#555'; dot.style.boxShadow = 'none'; }
          });
          if (steps[i]) {
            var dot = steps[i].querySelector('.pipe-dot');
            var label = steps[i].querySelector('span:last-child');
            if (dot) { dot.style.borderColor = colors[i]; dot.style.background = 'rgba(0,0,0,0.2)'; dot.style.color = colors[i]; dot.style.boxShadow = '0 0 16px ' + colors[i]; }
            if (label) label.style.color = 'var(--heading)';
          }
          if (i === 4) {
            running = false;
            if (processBtn) processBtn.disabled = false;
            var elapsed = Date.now() - startTime - 500;
            if (traceDiv) traceDiv.innerHTML = traceTemplate(inFmt ? inFmt.value : 'JSON', outFmt ? outFmt.value : 'JSON', Math.max(elapsed, 240));
            var cards = traceDiv ? traceDiv.querySelectorAll('.hl7-result-card') : [];
            cards.forEach(function (c, j) { c.style.animationDelay = (j * 0.1) + 's'; });
          }
        }, delay);
      });
    }

    if (processBtn) processBtn.addEventListener('click', animatePipeline);

    // Re-run on format change (reset + re-animate)
    if (inFmt) inFmt.addEventListener('change', function () { resetPipeline(); });
    if (outFmt) outFmt.addEventListener('change', function () { resetPipeline(); });
  })();

})();

// ========================================
// CONTACT FORM — reCAPTCHA (global)
// ========================================
function onSubmit(event) {
  var nombre = document.getElementById('name').value;
  var email = document.getElementById('email').value;
  var mensaje = document.getElementById('message').value;
  var checkbox = document.getElementById('checkbox');

  if (!nombre || !email || !mensaje || (checkbox && !checkbox.checked)) {
    event.preventDefault();
    return;
  }

  event.preventDefault();

  grecaptcha.ready(function () {
    grecaptcha
      .execute('6Le-1qAkAAAAALvVC7ll3cQK_Am3JpI5GJsI-KHk', { action: 'submit' })
      .then(function (token) {
        var data = { nombre: nombre, email: email, mensaje: mensaje, token: token };
        fetch('https://servermvbx.myvitalbox.com/api/NotificacionesUsuario/enviarCorreoContacto', {
          method: 'POST',
          body: JSON.stringify(data),
          headers: { 'Content-Type': 'application/json' }
        })
          .then(function (response) {
            if (response.status >= 200 && response.status < 300) {
              Swal.fire('Mensaje enviado', 'Tu mensaje fue enviado exitosamente', 'success');
              setTimeout(function () { window.location.reload(); }, 5000);
            } else {
              errorAlert();
            }
          })
          .catch(function () { errorAlert(); });
      });
  });
}

function errorAlert() {
  Swal.fire('Error', 'Hubo un error al enviar tu mensaje, intentalo de nuevo más tarde', 'error');
}

// Checkbox toggles submit button
(function () {
  var cb = document.getElementById('checkbox');
  var btn = document.querySelector('.submit-btn');
  if (cb && btn) {
    cb.addEventListener('change', function () { btn.disabled = !cb.checked; });
  }
})();

// ========================================
// INTERACTIVE HUB DIAGRAM — Node clicks + Dynamic lines
// ========================================
(function () {
  var hub = document.getElementById('archHub');
  if (!hub) return;

  var svg = hub.querySelector('.arch-hub-svg');
  var linesGroup = document.getElementById('archLines');
  var centerEl = hub.querySelector('.arch-hub-center');
  var nodes = hub.querySelectorAll('.arch-node');
  var detailPanel = document.getElementById('archDetail');
  var detailTitle = document.getElementById('archDetailTitle');
  var detailBody = document.getElementById('archDetailBody');
  var detailClose = document.getElementById('archDetailClose');
  var hubCenter = document.getElementById('hubCenter');

  var nodeDetails = {
    his: {
      title: 'HIS / EHR — REST API · FHIR R4',
      body: 'Los sistemas modernos publican recursos FHIR (Patient, Encounter, Condition, Observation) directamente contra el bus a trav\u00E9s de un API Gateway. Sin transformaciones intermedias, FHIR nativo.'
    },
    legacy: {
      title: 'Legacy HL7 — MLLP · Puerto 2575',
      body: 'Para sistemas que a\u00FAn hablan HL7 v2.x, exponemos un listener MLLP/TCP en el puerto 2575. Recibimos ADT, ORU y ORM y los convertimos al formato can\u00F3nico FHIR sin que tu proveedor deba cambiar nada.'
    },
    iot: {
      title: 'IoT & Monitoreo Remoto',
      body: 'Dispositivos domiciliarios (tensi\u00F3metros, gluc\u00F3metros, ox\u00EDmetros) transmiten mediciones que se transforman en recursos FHIR Observation, integrando el monitoreo remoto de pacientes cr\u00F3nicos al mismo flujo de interoperabilidad.'
    },
    ihce: {
      title: 'IHCE MinSalud — Plataforma Nacional',
      body: 'El RDA validado se transmite de forma segura a la plataforma nacional de interoperabilidad. Recibimos y registramos el acuse de recibo del Ministerio con reintentos autom\u00E1ticos y trazabilidad completa de cada transacci\u00F3n.'
    },
    mipres: {
      title: 'MIPRES — Prescripci\u00F3n Electr\u00F3nica',
      body: 'Integraci\u00F3n directa con el sistema MIPRES del Ministerio de Salud para la prescripci\u00F3n, dispensaci\u00F3n y control de medicamentos con codificaci\u00F3n IUM. Cumplimiento total del est\u00E1ndar nacional.'
    },
    pacientes: {
      title: 'Pacientes / EPS — Visor RDA VIDA',
      body: 'Los profesionales autorizados consultan el historial RDA del paciente a nivel nacional mediante un visor embebible en la propia historia cl\u00EDnica. La informaci\u00F3n cl\u00EDnica deja de estar atrapada en cada instituci\u00F3n.'
    }
  };

  var activeNode = null;

  function showDetail(nodeName) {
    var detail = nodeDetails[nodeName];
    if (!detail) return;
    detailTitle.textContent = detail.title;
    detailBody.textContent = detail.body;
    detailPanel.classList.add('visible');

    if (activeNode) activeNode.classList.remove('active');
    var node = hub.querySelector('[data-node="' + nodeName + '"]');
    if (node) { node.classList.add('active'); activeNode = node; }

    positionDetail(node);
  }

  function positionDetail(node) {
    if (window.innerWidth <= 992) return;
    var hubRect = hub.getBoundingClientRect();
    var nodeRect = node.getBoundingClientRect();
    var relLeft = nodeRect.left - hubRect.left;
    var relTop = nodeRect.top - hubRect.top;
    var nodeCenterX = relLeft + nodeRect.width / 2;
    var hubCenterX = hubRect.width / 2;
    var gap = 14;
    detailPanel.style.transform = 'translateY(-50%)';
    detailPanel.style.top = (relTop + nodeRect.height / 2) + 'px';
    detailPanel.style.right = 'auto';
    if (nodeCenterX > hubCenterX) {
      detailPanel.style.left = (relLeft - gap - 240) + 'px';
    } else {
      detailPanel.style.left = (relLeft + nodeRect.width + gap) + 'px';
    }
  }

  function hideDetail() {
    detailPanel.classList.remove('visible');
    detailPanel.style.top = '';
    detailPanel.style.left = '';
    detailPanel.style.right = '';
    detailPanel.style.transform = '';
    if (activeNode) { activeNode.classList.remove('active'); activeNode = null; }
  }

  nodes.forEach(function (node) {
    node.addEventListener('click', function (e) {
      e.stopPropagation();
      var nodeName = node.getAttribute('data-node');
      if (activeNode && node.classList.contains('active')) {
        hideDetail();
      } else {
        showDetail(nodeName);
      }
    });
  });

  if (hubCenter) {
    hubCenter.addEventListener('click', function (e) {
      e.stopPropagation();
      hideDetail();
    });
  }

  if (detailClose) {
    detailClose.addEventListener('click', hideDetail);
  }

  document.addEventListener('click', function (e) {
    if (!hub.contains(e.target)) hideDetail();
  });
})();

// ========================================
// RDA / MIPRES / IHCE — Tab Switcher
// ========================================
(function () {
  var section = document.getElementById('rda-mipres');
  if (!section) return;

  var tabs = section.querySelectorAll('.gob-tab');
  var panels = {
    rda: document.getElementById('gob-rda'),
    mipres: document.getElementById('gob-mipres'),
    ihce: document.getElementById('gob-ihce')
  };

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var gob = tab.getAttribute('data-gob');

      tabs.forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');

      Object.keys(panels).forEach(function (key) {
        if (panels[key]) panels[key].classList.remove('active');
      });
      if (panels[gob]) panels[gob].classList.add('active');
    });
  });
})();

// ========================================
// TIMELINE — Scroll activation (GSAP ScrollTrigger)
// ========================================
(function () {
  var timelineItems = document.querySelectorAll('.timeline-item');
  if (timelineItems.length === 0) return;

  function checkTimeline() {
    timelineItems.forEach(function (item) {
      var rect = item.getBoundingClientRect();
      var trigger = window.innerHeight * 0.7;
      if (rect.top < trigger) {
        item.classList.add('visible');
      }
    });
  }

  checkTimeline();
  window.addEventListener('scroll', function () {
    requestAnimationFrame(checkTimeline);
  });

  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    timelineItems.forEach(function (item, index) {
      gsap.fromTo(item.querySelector('.timeline-icon'), {
        scale: 0.6,
        opacity: 0
      }, {
        scale: 1,
        opacity: 1,
        duration: 0.5,
        delay: index * 0.1,
        scrollTrigger: {
          trigger: item,
          start: 'top 80%',
          toggleActions: 'play none none none'
        }
      });

      gsap.fromTo(item.querySelector('.timeline-content'), {
        x: -30,
        opacity: 0
      }, {
        x: 0,
        opacity: 1,
        duration: 0.5,
        delay: index * 0.1 + 0.2,
        scrollTrigger: {
          trigger: item,
          start: 'top 80%',
          toggleActions: 'play none none none'
        }
      });
    });
  }
})();

// ========================================
// INTERACTIVE HUB — Dynamic SVG line drawing
// ========================================
(function () {
  var hub = document.getElementById('archHub');
  if (!hub) return;

  var svg = hub.querySelector('.arch-hub-svg');
  var linesGroup = document.getElementById('archLines');
  var centerEl = hub.querySelector('.arch-hub-center');
  var nodes = hub.querySelectorAll('.arch-node');
  if (!svg || !linesGroup || !centerEl) return;

  var nodeColors = {
    'node-his': 'rgba(45,237,252,0.45)',
    'node-legacy': 'rgba(120,18,238,0.45)',
    'node-iot': 'rgba(244,126,32,0.45)',
    'node-ihce': 'rgba(0,134,229,0.45)',
    'node-mipres': 'rgba(120,18,238,0.45)',
    'node-pacientes': 'rgba(45,237,252,0.45)'
  };

  function nodeLineColor(node) {
    for (var cls in nodeColors) {
      if (node.classList.contains(cls)) return nodeColors[cls];
    }
    return 'rgba(0,134,229,0.35)';
  }

  function drawLines() {
    var svgRect = svg.getBoundingClientRect();
    svg.setAttribute('viewBox', '0 0 ' + svgRect.width + ' ' + svgRect.height);

    var centerRect = centerEl.getBoundingClientRect();
    var cx = (centerRect.left - svgRect.left) + centerRect.width / 2;
    var cy = (centerRect.top - svgRect.top) + centerRect.height / 2;

    while (linesGroup.firstChild) linesGroup.removeChild(linesGroup.firstChild);

    nodes.forEach(function(node) {
      var nodeRect = node.getBoundingClientRect();
      var nx = (nodeRect.left - svgRect.left) + nodeRect.width / 2;
      var ny = (nodeRect.top - svgRect.top) + nodeRect.height / 2;

      var line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', cx);
      line.setAttribute('y1', cy);
      line.setAttribute('x2', nx);
      line.setAttribute('y2', ny);
      line.classList.add('arch-line');
      line.style.stroke = nodeLineColor(node);
      linesGroup.appendChild(line);
    });
  }

  drawLines();
  window.addEventListener('resize', function() {
    requestAnimationFrame(drawLines);
  });
})();

// ========================================
// MOTOR ARCHITECTURE — Interactive Hub
// ========================================
(function () {
  var hub = document.getElementById('motorArch');
  if (!hub) return;

  var svg = hub.querySelector('.arch-hub-svg');
  var linesGroup = document.getElementById('motorArchLines');
  var centerEl = document.getElementById('motorHubCenter');
  var nodes = hub.querySelectorAll('.arch-node');
  var detailPanel = document.getElementById('motorArchDetail');
  var detailTitle = document.getElementById('motorArchDetailTitle');
  var detailBody = document.getElementById('motorArchDetailBody');
  var detailClose = document.getElementById('motorArchDetailClose');

  if (!svg || !linesGroup || !centerEl || !detailPanel) return;

  var nodeDetails = {
    'motor-his': {
      title: 'HIS / Sistemas Clínicos',
      body: 'Gomedisys, Tharsis y más sistemas clínicos se conectan al motor a través de conectores REST, SOAP o HL7. El motor normaliza los datos entrantes al formato canónico interno antes de cualquier procesamiento.'
    },
    'motor-legacy': {
      title: 'Colas de Mensajes',
      body: 'Procesamiento asíncrono basado en colas persistentes. Los mensajes entrantes se encolan y procesan en orden, garantizando entrega incluso ante fallos transitorios del destino.'
    },
    'motor-iot': {
      title: 'Scripts & Transformers',
      body: 'Sandbox seguro de JavaScript con timeout y memory limit. Los scripts de transformación, filtrado y enriquecimiento se ejecutan sin comprometer el núcleo del motor.'
    },
    'motor-ihce': {
      title: 'Destinos',
      body: 'Los mensajes procesados se envían a sus destinos configurados: HTTP(S), TCP, bases de datos, SOAP Web Services o FHIR R4, con circuit breaker y reintentos automáticos.'
    },
    'motor-mipres': {
      title: 'WebSocket Streaming',
      body: 'Trazabilidad en vivo de cada mensaje que fluye por el motor. Los operadores ven en tiempo real el estado de cada transacción sin necesidad de refrescar.'
    },
    'motor-pacientes': {
      title: 'Frontend web y móvil',
      body: 'Interfaz de administración accesible desde web, dispositivos móviles y desktop. Gestión completa de canales, monitoreo y configuración desde cualquier lugar.'
    }
  };

  function nodeLineColor(node) {
    var clsMap = {
      'node-his': 'rgba(45,237,252,0.45)',
      'node-legacy': 'rgba(120,18,238,0.45)',
      'node-iot': 'rgba(244,126,32,0.45)',
      'node-ihce': 'rgba(0,134,229,0.45)',
      'node-mipres': 'rgba(120,18,238,0.45)',
      'node-pacientes': 'rgba(45,237,252,0.45)'
    };
    for (var cls in clsMap) {
      if (node.classList.contains(cls)) return clsMap[cls];
    }
    return 'rgba(0,134,229,0.35)';
  }

  function drawLines() {
    var svgRect = svg.getBoundingClientRect();
    svg.setAttribute('viewBox', '0 0 ' + svgRect.width + ' ' + svgRect.height);

    var centerRect = centerEl.getBoundingClientRect();
    var cx = (centerRect.left - svgRect.left) + centerRect.width / 2;
    var cy = (centerRect.top - svgRect.top) + centerRect.height / 2;

    while (linesGroup.firstChild) linesGroup.removeChild(linesGroup.firstChild);

    nodes.forEach(function(node) {
      var nodeRect = node.getBoundingClientRect();
      var nx = (nodeRect.left - svgRect.left) + nodeRect.width / 2;
      var ny = (nodeRect.top - svgRect.top) + nodeRect.height / 2;

      var line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', cx);
      line.setAttribute('y1', cy);
      line.setAttribute('x2', nx);
      line.setAttribute('y2', ny);
      line.classList.add('arch-line');
      line.style.stroke = nodeLineColor(node);
      linesGroup.appendChild(line);
    });
  }

  var activeNode = null;

  function positionDetail(node) {
    if (window.innerWidth <= 992) return;
    var hubRect = hub.getBoundingClientRect();
    var nodeRect = node.getBoundingClientRect();
    var relLeft = nodeRect.left - hubRect.left;
    var relTop = nodeRect.top - hubRect.top;
    var nodeCenterX = relLeft + nodeRect.width / 2;
    var hubCenterX = hubRect.width / 2;
    var gap = 14;
    detailPanel.style.transform = 'translateY(-50%)';
    detailPanel.style.top = (relTop + nodeRect.height / 2) + 'px';
    detailPanel.style.right = 'auto';
    if (nodeCenterX > hubCenterX) {
      detailPanel.style.left = (relLeft - gap - 240) + 'px';
    } else {
      detailPanel.style.left = (relLeft + nodeRect.width + gap) + 'px';
    }
  }

  function showDetail(nodeName) {
    var detail = nodeDetails[nodeName];
    if (!detail) return;
    detailTitle.textContent = detail.title;
    detailBody.textContent = detail.body;
    detailPanel.classList.add('visible');

    if (activeNode) activeNode.classList.remove('active');
    var node = hub.querySelector('[data-node="' + nodeName + '"]');
    if (node) { node.classList.add('active'); activeNode = node; positionDetail(node); }
  }

  function hideDetail() {
    detailPanel.classList.remove('visible');
    detailPanel.style.top = '';
    detailPanel.style.left = '';
    detailPanel.style.right = '';
    detailPanel.style.transform = '';
    if (activeNode) { activeNode.classList.remove('active'); activeNode = null; }
  }

  nodes.forEach(function(node) {
    node.addEventListener('click', function(e) {
      e.stopPropagation();
      var nodeName = node.getAttribute('data-node');
      if (activeNode && node.classList.contains('active')) {
        hideDetail();
      } else {
        showDetail(nodeName);
      }
    });
  });

  if (centerEl) {
    centerEl.addEventListener('click', function(e) {
      e.stopPropagation();
      hideDetail();
    });
  }

  if (detailClose) {
    detailClose.addEventListener('click', hideDetail);
  }

  document.addEventListener('click', function(e) {
    if (!hub.contains(e.target)) hideDetail();
  });

  drawLines();
  window.addEventListener('resize', function() {
    requestAnimationFrame(drawLines);
  });
})();

// ========================================
// REPOSITORIO HUB — Click info dialogs
// ========================================
(function () {
  var hub = document.getElementById('repoHub');
  if (!hub) return;

  var nodes = hub.querySelectorAll('.hub-node');
  var detailPanel = document.getElementById('repoHubDetail');
  var detailTitle = document.getElementById('repoHubDetailTitle');
  var detailBody = document.getElementById('repoHubDetailBody');
  var detailClose = document.getElementById('repoHubDetailClose');

  if (!detailPanel) return;

  var nodeDetails = {
    externos: {
      title: 'Sistemas Externos',
      body: 'Conexi\u00F3n con laboratorios, farmacias, aseguradoras y sistemas de gobierno a trav\u00E9s de HL7 v2.x, FHIR R4 y APIs REST. Toda la interoperabilidad del ecosistema confluye en Vitalbox Health como repositorio central.'
    },
    pacientes: {
      title: 'Pacientes',
      body: 'Cada persona tiene su Perfil de Vida Digital (PHR) con historial cl\u00EDnico completo, signos vitales, alergias, medicamentos, ex\u00E1menes y documentos. Accesible desde cualquier dispositivo, incluso sin conexi\u00F3n.'
    },
    ips: {
      title: 'IPS / Instituciones',
      body: 'Gesti\u00F3n cl\u00EDnica integral (EHR) para instituciones de salud: historia cl\u00EDnica, agendamiento, facturaci\u00F3n, autorizaciones y reportes. Datos centralizados y disponibles en tiempo real para todo el equipo asistencial.'
    }
  };

  var activeNode = null;

  function positionDetail(node) {
    if (window.innerWidth <= 768) return;
    var hubRect = hub.getBoundingClientRect();
    var nodeRect = node.getBoundingClientRect();
    var relLeft = nodeRect.left - hubRect.left;
    var relTop = nodeRect.top - hubRect.top;
    var nodeCenterX = relLeft + nodeRect.width / 2;
    var hubCenterX = hubRect.width / 2;
    var gap = 14;
    detailPanel.style.transform = 'translateY(-50%)';
    detailPanel.style.top = (relTop + nodeRect.height / 2) + 'px';
    detailPanel.style.right = 'auto';
    if (nodeCenterX > hubCenterX) {
      detailPanel.style.left = (relLeft - gap - 240) + 'px';
    } else {
      detailPanel.style.left = (relLeft + nodeRect.width + gap) + 'px';
    }
  }

  function showDetail(nodeName) {
    var detail = nodeDetails[nodeName];
    if (!detail) return;
    detailTitle.textContent = detail.title;
    detailBody.textContent = detail.body;
    detailPanel.classList.add('visible');

    if (activeNode) activeNode.classList.remove('active');
    var node = hub.querySelector('[data-repo-node="' + nodeName + '"]');
    if (node) { node.classList.add('active'); activeNode = node; positionDetail(node); }
  }

  function hideDetail() {
    detailPanel.classList.remove('visible');
    detailPanel.style.top = '';
    detailPanel.style.left = '';
    detailPanel.style.right = '';
    detailPanel.style.transform = '';
    if (activeNode) { activeNode.classList.remove('active'); activeNode = null; }
  }

  nodes.forEach(function(node) {
    node.addEventListener('click', function(e) {
      e.stopPropagation();
      var nodeName = node.getAttribute('data-repo-node');
      if (activeNode && node === activeNode) {
        hideDetail();
      } else {
        showDetail(nodeName);
      }
    });
  });

  if (detailClose) {
    detailClose.addEventListener('click', hideDetail);
  }

  document.addEventListener('click', function(e) {
    if (!hub.contains(e.target)) hideDetail();
  });
})();

// ========================================
// FHIR R4 — Extended HL7 Demo
// ========================================
(function () {
  var demo = document.getElementById('hl7Demo');
  if (!demo) return;

  var tabs = demo.querySelectorAll('.hl7-tab');
  var codeBlock = demo.querySelector('.hl7-code-block');
  var codePre = demo.querySelector('.hl7-code-block pre');
  var resultPanel = demo.querySelector('.hl7-result-panel');
  var transformBtn = demo.querySelector('.hl7-transform-btn');
  var transformBtnText = demo.querySelector('.transform-btn-text');

  var messages = {
    adt: {
      code: '<span class="hl7-segment">MSH</span>|<span class="hl7-component">^~\\&amp;</span>|<span class="hl7-field">VITALBOX</span>|<span class="hl7-field">MEDELLIN</span>|<span class="hl7-field">HOSPITAL</span>|<span class="hl7-field">BOGOTA</span>|<span class="hl7-value">202406271200</span>||<span class="hl7-segment">ADT^A01</span>|<span class="hl7-value">MSG001</span>|<span class="hl7-field">P</span>|<span class="hl7-value">2.5</span>\n<span class="hl7-segment">EVN</span>||<span class="hl7-value">202406271200</span>\n<span class="hl7-segment">PID</span>|<span class="hl7-value">1</span>||<span class="hl7-value">CC1234567890</span><span class="hl7-component">^^^CO</span>||<span class="hl7-field">PACIENTE</span><span class="hl7-component">^EDWARD JOSE ROMERO AVILA</span>||<span class="hl7-value">19900115</span>|<span class="hl7-field">M</span>|||<span class="hl7-field">CL 67 #52-20</span><span class="hl7-component">^^MEDELLIN</span><span class="hl7-component">^ANTIOQUIA</span><span class="hl7-component">^05001</span>|<span class="hl7-value">(+57)3146152681</span>|||<span class="hl7-field">S</span>|<span class="hl7-field">CAT</span>|<span class="hl7-value">12345-0</span><span class="hl7-component">^EPS</span>\n<span class="hl7-segment">PV1</span>|<span class="hl7-value">1</span>|<span class="hl7-field">I</span>|<span class="hl7-field">UCI^101^01^HOSPITAL</span>|||<span class="hl7-value">12345</span><span class="hl7-component">^MEDICO</span><span class="hl7-component">^GARCIA</span><span class="hl7-component">^MARIA</span>|<span class="hl7-value">67890</span><span class="hl7-component">^MEDICO</span><span class="hl7-component">^LOPEZ</span><span class="hl7-component">^CARLOS</span>|||<span class="hl7-field">MEDICINA GENERAL</span>|||||<span class="hl7-field">A</span>',
      result: '<div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-hospital-user"></i> Paciente</div><div class="hl7-card-value">Edward Jose Romero Avila</div><div class="hl7-card-sub">CC 1234567890 \u00B7 Nacimiento: 15/01/1990 \u00B7 Sexo: Masculino</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-location-dot"></i> Direcci\u00F3n</div><div class="hl7-card-value">CL 67 #52-20, Medell\u00EDn, Antioquia</div><div class="hl7-card-sub">Tel\u00E9fono: (+57) 314 615 26 81</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-building-columns"></i> EPS</div><div class="hl7-card-value">EPS Contributiva (CAT)</div><div class="hl7-card-sub">C\u00F3digo: 12345-0</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-user-doctor"></i> M\u00E9dico Tratante</div><div class="hl7-card-value">Dr. Carlos L\u00F3pez</div><div class="hl7-card-sub">Especialidad: Medicina General \u00B7 UCI 101, HOSPITAL</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-calendar-check"></i> Tipo de Evento</div><div class="hl7-card-value">ADT^A01 \u2014 Admisi\u00F3n de Paciente</div><div class="hl7-card-sub">Fecha: 27/06/2024 12:00 \u00B7 Estado: Activo</div></div>'
    },
    orm: {
      code: '<span class="hl7-segment">MSH</span>|<span class="hl7-component">^~\\&amp;</span>|<span class="hl7-field">VITALBOX</span>|<span class="hl7-field">MEDELLIN</span>|<span class="hl7-field">LABORATORIO</span>|<span class="hl7-field">BOGOTA</span>|<span class="hl7-value">202406271430</span>||<span class="hl7-segment">ORM^O01</span>|<span class="hl7-value">ORD002</span>|<span class="hl7-field">P</span>|<span class="hl7-value">2.5</span>\n<span class="hl7-segment">PID</span>|<span class="hl7-value">1</span>||<span class="hl7-value">CC9876543210</span><span class="hl7-component">^^^CO</span>||<span class="hl7-field">GIRALDO</span><span class="hl7-component">^JULIANA JARAMILLO</span>||<span class="hl7-value">19850220</span>|<span class="hl7-field">F</span>\n<span class="hl7-segment">ORC</span>|<span class="hl7-field">NW</span>|<span class="hl7-value">ORD-2024-002</span>|||<span class="hl7-field">SC</span>||<span class="hl7-value">1</span><span class="hl7-component">^202406271500</span>|||<span class="hl7-value">12345</span><span class="hl7-component">^MEDICO</span><span class="hl7-component">^GARCIA</span><span class="hl7-component">^MARIA</span>\n<span class="hl7-segment">OBR</span>|<span class="hl7-value">1</span>||<span class="hl7-value">LAB001</span><span class="hl7-component">^HEMOGLOBINA</span>|<span class="hl7-field">L</span>|||<span class="hl7-value">202406271430</span>|||<span class="hl7-field">N</span>|||<span class="hl7-value">12345</span><span class="hl7-component">^MEDICO</span>|<span class="hl7-value">(+57)3001234567</span>\n<span class="hl7-segment">OBR</span>|<span class="hl7-value">2</span>||<span class="hl7-value">LAB002</span><span class="hl7-component">^GLUCOSA EN AYUNAS</span>|<span class="hl7-field">L</span>|||<span class="hl7-value">202406271430</span>',
      result: '<div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-hospital-user"></i> Paciente</div><div class="hl7-card-value">Juliana Jaramillo</div><div class="hl7-card-sub">CC 9876543210 \u00B7 Nacimiento: 20/02/1985 \u00B7 Sexo: Femenino</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-file-prescription"></i> Orden M\u00E9dica</div><div class="hl7-card-value">ORD-2024-002 \u2014 Nueva orden (NW)</div><div class="hl7-card-sub">Fecha: 27/06/2024 14:30 \u00B7 Programada: 15:00</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-flask"></i> Examen #1</div><div class="hl7-card-value">HEMOGLOBINA \u2014 LAB001</div><div class="hl7-card-sub">Tipo: Laboratorio \u00B7 Urgencia: No \u00B7 Profesional: Dr. Garc\u00EDa</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-flask"></i> Examen #2</div><div class="hl7-card-value">GLUCOSA EN AYUNAS \u2014 LAB002</div><div class="hl7-card-sub">Tipo: Laboratorio \u00B7 Solicitado: 27/06/2024 14:30</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-user-doctor"></i> M\u00E9dico Solicitante</div><div class="hl7-card-value">Dr. Mar\u00EDa Garc\u00EDa</div><div class="hl7-card-sub">ID: 12345 \u00B7 Contacto: (+57) 300 123 4567</div></div>'
    },
    oru: {
      code: '<span class="hl7-segment">MSH</span>|<span class="hl7-component">^~\\&amp;</span>|<span class="hl7-field">LABORATORIO</span>|<span class="hl7-field">BOGOTA</span>|<span class="hl7-field">VITALBOX</span>|<span class="hl7-field">MEDELLIN</span>|<span class="hl7-value">202406271600</span>||<span class="hl7-segment">ORU^R01</span>|<span class="hl7-value">RES003</span>|<span class="hl7-field">P</span>|<span class="hl7-value">2.5</span>\n<span class="hl7-segment">PID</span>|<span class="hl7-value">1</span>||<span class="hl7-value">CC9876543210</span>||<span class="hl7-field">GIRALDO</span><span class="hl7-component">^JULIANA JARAMILLO</span>||<span class="hl7-value">19850220</span>|<span class="hl7-field">F</span>\n<span class="hl7-segment">OBR</span>|<span class="hl7-value">1</span>||<span class="hl7-value">LAB001</span><span class="hl7-component">^HEMOGLOBINA</span>|<span class="hl7-field">L</span>|||<span class="hl7-value">202406271500</span>|||||<span class="hl7-field">F</span>\n<span class="hl7-segment">OBX</span>|<span class="hl7-value">1</span>|<span class="hl7-field">NM</span>|<span class="hl7-value">718-7</span><span class="hl7-component">^HEMOGLOBINA^LN</span>||<span class="hl7-value">14.2</span>|<span class="hl7-field">g/dL</span>|<span class="hl7-value">13.0-17.0</span>|<span class="hl7-field">N</span>|||<span class="hl7-field">F</span>\n<span class="hl7-segment">OBX</span>|<span class="hl7-value">2</span>|<span class="hl7-field">NM</span>|<span class="hl7-value">2345-7</span><span class="hl7-component">^GLUCOSA^LN</span>||<span class="hl7-value">92</span>|<span class="hl7-field">mg/dL</span>|<span class="hl7-value">70-100</span>|<span class="hl7-field">N</span>|||<span class="hl7-field">F</span>\n<span class="hl7-segment">OBX</span>|<span class="hl7-value">3</span>|<span class="hl7-field">NM</span>|<span class="hl7-value">789-8</span><span class="hl7-component">^COLESTEROL TOTAL^LN</span>||<span class="hl7-value">210</span>|<span class="hl7-field">mg/dL</span>|<span class="hl7-value"><125</span>|<span class="hl7-field">H</span>|||<span class="hl7-field">F</span>|||<span class="hl7-comment">COLESTEROL ELEVADO -- VALORAR DIETA Y EJERCICIO</span>',
      result: '<div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-hospital-user"></i> Paciente</div><div class="hl7-card-value">Juliana Jaramillo</div><div class="hl7-card-sub">CC 9876543210 \u00B7 Nacimiento: 20/02/1985 \u00B7 Sexo: Femenino</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-vial-circle-check"></i> Resultado #1 \u2014 HEMOGLOBINA</div><div class="hl7-card-value">14.2 g/dL <span style="display:inline-block;background:rgba(126,231,135,0.15);color:#7ee787;padding:2px 10px;border-radius:10px;font-size:0.75rem;margin-left:8px;">Normal</span></div><div class="hl7-card-sub">Rango de referencia: 13.0 \u2014 17.0 g/dL</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-vial-circle-check"></i> Resultado #2 \u2014 GLUCOSA</div><div class="hl7-card-value">92 mg/dL <span style="display:inline-block;background:rgba(126,231,135,0.15);color:#7ee787;padding:2px 10px;border-radius:10px;font-size:0.75rem;margin-left:8px;">Normal</span></div><div class="hl7-card-sub">Rango de referencia: 70 \u2014 100 mg/dL</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-triangle-exclamation" style="color:var(--orange);"></i> Resultado #3 \u2014 COLESTEROL TOTAL</div><div class="hl7-card-value">210 mg/dL <span style="display:inline-block;background:rgba(244,126,32,0.15);color:var(--orange);padding:2px 10px;border-radius:10px;font-size:0.75rem;margin-left:8px;">Alto</span></div><div class="hl7-card-sub">Rango de referencia: <125 mg/dL \u00B7 Nota: COLESTEROL ELEVADO \u2014 VALORAR DIETA Y EJERCICIO</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-clock"></i> Procesado</div><div class="hl7-card-value">27/06/2024 16:00 \u2014 ORU^R01</div><div class="hl7-card-sub">Resultados finales \u00B7 Estado: Completado</div></div>'
    },
    fhir: {
      code: '<span class="hl7-comment">// RDA-consulta-externa.fhir.json</span>\n<span class="hl7-comment">// Recurso FHIR R4 — Perfil colombiano IG v0.8.1</span>\n{\n  <span class="hl7-field">"resourceType"</span>: <span class="hl7-value">"Bundle"</span>,\n  <span class="hl7-field">"type"</span>: <span class="hl7-value">"collection"</span>,\n  <span class="hl7-field">"entry"</span>: [{\n    <span class="hl7-field">"fullUrl"</span>: <span class="hl7-value">"urn:uuid:1"</span>,\n    <span class="hl7-field">"resource"</span>: {\n      <span class="hl7-field">"resourceType"</span>: <span class="hl7-value">"Patient"</span>,\n      <span class="hl7-field">"identifier"</span>: [{\n        <span class="hl7-field">"system"</span>: <span class="hl7-value">"urn:oid:2.16.840.1.113883"</span>,\n        <span class="hl7-field">"value"</span>: <span class="hl7-value">"CC-1234567890"</span>\n      }],\n      <span class="hl7-field">"name"</span>: [{\n        <span class="hl7-field">"family"</span>: <span class="hl7-value">"Romero"</span>,\n        <span class="hl7-field">"given"</span>: [<span class="hl7-value">"Edward"</span>]\n      }],\n      <span class="hl7-field">"birthDate"</span>: <span class="hl7-value">"1990-01-15"</span>,\n      <span class="hl7-field">"gender"</span>: <span class="hl7-value">"male"</span>,\n      <span class="hl7-comment">// Terminolog\u00EDa SINCO -- Minsalud</span>\n      <span class="hl7-field">"extension"</span>: [{\n        <span class="hl7-field">"url"</span>: <span class="hl7-value">"https://fhir.minsalud.gov.co/StructureDefinition/codigo-municipio"</span>,\n        <span class="hl7-field">"valueCode"</span>: <span class="hl7-value">"05001"</span>\n      }]\n    }\n  }, {\n    <span class="hl7-field">"fullUrl"</span>: <span class="hl7-value">"urn:uuid:2"</span>,\n    <span class="hl7-field">"resource"</span>: {\n      <span class="hl7-field">"resourceType"</span>: <span class="hl7-value">"Encounter"</span>,\n      <span class="hl7-field">"class"</span>: <span class="hl7-value">"AMB"</span>,\n      <span class="hl7-field">"type"</span>: [{\n        <span class="hl7-field">"coding"</span>: [{\n          <span class="hl7-field">"system"</span>:             <span class="hl7-value">"urn:oid:2.16.840.1.113883.6.96"</span>,\n          <span class="hl7-field">"code"</span>: <span class="hl7-value">"890201"</span>,\n          <span class="hl7-field">"display"</span>: <span class="hl7-value">"Consulta ext."</span>\n        }]\n      }],\n      <span class="hl7-comment">// Diagn\u00F3stico CIE-10</span>\n      <span class="hl7-field">"reasonCode"</span>: [{\n        <span class="hl7-field">"coding"</span>: [{\n          <span class="hl7-field">"system"</span>:             <span class="hl7-value">"http://hl7.org/fhir/sid/icd-10"</span>,\n          <span class="hl7-field">"code"</span>: <span class="hl7-value">"I10"</span>,\n          <span class="hl7-field">"display"</span>: <span class="hl7-value">"Hipertensi\u00F3n"</span>\n        }]\n      }],\n      <span class="hl7-field">"period"</span>: {\n        <span class="hl7-field">"start"</span>: <span class="hl7-value">"2024-06-27T12:00:00"</span>\n      }\n    }\n  }]\n}',
      result: '<div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-circle-check" style="color:#7ee787;"></i> Estructura FHIR R4</div><div class="hl7-card-value">Bundle v\u00E1lido — Perfil colombiano IG v0.8.1</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-circle-check" style="color:#7ee787;"></i> Terminolog\u00EDas</div><div class="hl7-card-value">CIE-10: I10 (Hipertensi\u00F3n) · CUPS: 890201 (Consulta ext.)</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-circle-check" style="color:#7ee787;"></i> Datos demogr\u00E1ficos</div><div class="hl7-card-value">Edward Romero · CC 1234567890 · Nac: 15/01/1990 · M · Medell\u00EDn (05001)</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-circle-check" style="color:#7ee787;"></i> Seguridad y firma</div><div class="hl7-card-value">Recurso firmado digitalmente · No repudio</div></div><div class="hl7-result-card"><div class="hl7-card-label"><i class="fa-solid fa-check-double" style="color:var(--cyan);"></i> Resultado de validaci\u00F3n</div><div class="hl7-card-value" style="color:#7ee787;font-weight:600;">RDA v\u00E1lido — Listo para transmitir a la IHCE</div><div class="hl7-card-sub">4 de 4 verificaciones aprobadas · 0 errores</div></div>'
    }
  };

  var activeTab = 'adt';
  var transformed = false;

  function setTab(type) {
    activeTab = type;
    transformed = false;
    tabs.forEach(function (t) { t.classList.remove('active'); });
    var targetTab = demo.querySelector('.hl7-tab[data-type="' + type + '"]');
    if (targetTab) targetTab.classList.add('active');
    codePre.innerHTML = messages[type].code;
    resultPanel.innerHTML = '<div class="hl7-result-empty"><span>Presiona <strong style="color:var(--cyan);">Transformar →</strong> para ver el mensaje en lenguaje natural.</span></div>';
    codeBlock.classList.remove('processing');
    transformBtn.style.display = 'block';

    // Update button text for FHIR tab
    if (type === 'fhir' && transformBtnText) {
      transformBtnText.textContent = 'Validar RDA contra la norma';
    } else if (transformBtnText) {
      transformBtnText.textContent = 'Transformar a lenguaje natural';
    }
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      setTab(tab.getAttribute('data-type'));
    });
  });

  if (transformBtn) {
    transformBtn.addEventListener('click', function () {
      if (transformed) return;
      transformed = true;

      codeBlock.classList.add('processing');
      transformBtn.style.display = 'none';

      setTimeout(function () {
        codeBlock.classList.remove('processing');
        resultPanel.innerHTML = messages[activeTab].result;
      }, 600);
    });
  }

  // Initial load
  setTab('adt');
})();

// ========================================
// UNIFIED HUB DIAGRAM — 3 Layers Interactive
// ========================================
(function () {
  var hub = document.getElementById('unifiedHub');
  if (!hub) return;

  var svg = hub.querySelector('.unified-hub-svg');
  var linesGroup = document.getElementById('unifiedLines');
  var centerEl = document.getElementById('unifiedCenter');
  var nodes = hub.querySelectorAll('.unified-node');
  var detailPanel = document.getElementById('unifiedDetail');
  var detailTitle = document.getElementById('unifiedDetailTitle');
  var detailBody = document.getElementById('unifiedDetailBody');
  var detailClose = document.getElementById('unifiedDetailClose');

  if (!svg || !linesGroup || !centerEl || !detailPanel) return;

  var nodeDetails = {
    'phr-pacientes': {
      title: 'Pacientes — Perfil de Vida Digital',
      body: 'Cada persona accede a su historial clínico completo, signos vitales, alergias, medicamentos, exámenes y documentos desde su dispositivo móvil o web. El PHR está siempre disponible, incluso sin conexión.'
    },
    'phr-app': {
      title: 'App Móvil — iOS & Android',
      body: 'Aplicación gratuita disponible en App Store y Google Play. Escanea documentos, organiza tus medicamentos, recibe recordatorios y lleva tu historia clínica siempre contigo.'
    },
    'ehr-ips': {
      title: 'IPS / EHR — Historia Clínica Electrónica',
      body: 'Gestión clínica integral para instituciones de salud: historias clínicas, agendamiento, facturación, autorizaciones y reportes. Datos centralizados y disponibles en tiempo real.'
    },
    'ehr-lab': {
      title: 'Laboratorios — Resultados Clínicos',
      body: 'Recepción de resultados de laboratorio granulares, PDFs y XML. Carga automática al perfil del paciente con codificación LOINC y CIE-10.'
    },
    'interop-fhir': {
      title: 'Motor FHIR — HL7 · SOAP · REST',
      body: 'Motor de integraciones que normaliza datos entre formatos propietarios y el estándar FHIR R4. Soporta HL7 v2.x, SOAP, REST, MLLP y más de 12 rutas de conversión automática.'
    },
    'interop-gov': {
      title: 'Gobierno — IHCE · MIPRES · RDA',
      body: 'Conexión directa con los sistemas del estado colombiano: RDA ante la IHCE (Res. 1888), prescripciones electrónicas MIPRES y consulta nacional de historias clínicas.'
    },
    'interop-farma': {
      title: 'Farmacias — Dispensación',
      body: 'Integración con sistemas de dispensación farmacéutica. Control de entregas, trazabilidad de medicamentos con codificación IUM y conexión con MIPRES para prescripciones.'
    },
    'interop-monitor': {
      title: 'Monitoreo — 24/7 · Auditoría',
      body: 'Monitoreo continuo de todos los procesos con más de 40 tablas de auditoría activas. Trazabilidad completa de cada transacción con logs auditables y reintentos automáticos.'
    }
  };

  var layerColors = {
    phr: 'rgba(45,237,252,0.5)',
    ehr: 'rgba(0,134,229,0.5)',
    interop: 'rgba(120,18,238,0.5)'
  };

  function drawLines() {
    while (linesGroup.firstChild) linesGroup.removeChild(linesGroup.firstChild);

    var hubRect = hub.getBoundingClientRect();
    var svgRect = svg.getBoundingClientRect();
    svg.setAttribute('viewBox', '0 0 ' + svgRect.width + ' ' + svgRect.height);

    var centerRect = centerEl.getBoundingClientRect();
    var cx = (centerRect.left - svgRect.left) + centerRect.width / 2;
    var cy = (centerRect.top - svgRect.top) + centerRect.height / 2;

    nodes.forEach(function (node) {
      var nodeRect = node.getBoundingClientRect();
      var nx = (nodeRect.left - svgRect.left) + nodeRect.width / 2;
      var ny = (nodeRect.top - svgRect.top) + nodeRect.height / 2;
      var layer = node.getAttribute('data-layer') || 'interop';

      var line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', cx);
      line.setAttribute('y1', cy);
      line.setAttribute('x2', nx);
      line.setAttribute('y2', ny);
      line.classList.add('unified-line', 'layer-' + layer);
      linesGroup.appendChild(line);
    });
  }

  var activeNode = null;

  function positionDetail(node) {
    if (window.innerWidth <= 768) return;
    var hubRect = hub.getBoundingClientRect();
    var nodeRect = node.getBoundingClientRect();
    var relLeft = nodeRect.left - hubRect.left;
    var relTop = nodeRect.top - hubRect.top;
    var nodeCenterX = relLeft + nodeRect.width / 2;
    var hubCenterX = hubRect.width / 2;
    var gap = 8;

    detailPanel.style.top = (relTop + nodeRect.height / 2) + 'px';
    detailPanel.style.right = 'auto';
    if (nodeCenterX > hubCenterX) {
      detailPanel.style.left = (relLeft - gap - 220) + 'px';
    } else {
      detailPanel.style.left = (relLeft + nodeRect.width + gap) + 'px';
    }
  }

  function showDetail(nodeName) {
    var detail = nodeDetails[nodeName];
    if (!detail) return;
    detailTitle.textContent = detail.title;
    detailBody.textContent = detail.body;
    detailPanel.classList.add('visible');

    if (activeNode) activeNode.classList.remove('active');
    var node = hub.querySelector('[data-node="' + nodeName + '"]');
    if (node) { node.classList.add('active'); activeNode = node; positionDetail(node); }
  }

  function hideDetail() {
    detailPanel.classList.remove('visible');
    detailPanel.style.top = '';
    detailPanel.style.left = '';
    detailPanel.style.right = '';
    if (activeNode) { activeNode.classList.remove('active'); activeNode = null; }
  }

  nodes.forEach(function (node) {
    node.addEventListener('click', function (e) {
      e.stopPropagation();
      var nodeName = node.getAttribute('data-node');
      if (activeNode && node.classList.contains('active')) {
        hideDetail();
      } else {
        showDetail(nodeName);
      }
    });
  });

  if (centerEl) {
    centerEl.addEventListener('click', function (e) {
      e.stopPropagation();
      hideDetail();
    });
  }

  if (detailClose) {
    detailClose.addEventListener('click', hideDetail);
  }

  document.addEventListener('click', function (e) {
    if (!hub.contains(e.target)) hideDetail();
  });

  drawLines();
  window.addEventListener('resize', function () {
    requestAnimationFrame(drawLines);
  });
})();
