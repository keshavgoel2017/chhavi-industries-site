/* Google Analytics 4 — paste your Measurement ID below (looks like G-ABC123XYZ9) */
(function () {
  var GA_ID = 'G-V4VWM2XWMZ';
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  if (!/^G-[A-Z0-9]{6,}$/.test(GA_ID) || GA_ID === 'G-XXXXXXXXXX') return;
  var tag = document.createElement('script');
  tag.async = true; tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(tag);
  gtag('js', new Date()); gtag('config', GA_ID);
  /* count WhatsApp, call and email clicks */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '', n = null;
    if (h.indexOf('wa.me') > -1) n = 'whatsapp_click';
    else if (h.indexOf('tel:') === 0) n = 'call_click';
    else if (h.indexOf('mailto:') === 0) n = 'email_click';
    else if (/\.pdf$/i.test(h)) n = 'catalogue_download';
    if (n) gtag('event', n, { link_url: h, page_path: location.pathname });
  });
})();

/* Chhavi Industries — shared behaviour */
(function () {
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
    });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') setOpen(false); });
  }

  /* scroll reveal */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  /* enquiry form -> WhatsApp / email (no backend needed) */
  var form = document.getElementById('enquiry-form');
  if (form) {
    var WA = '918572025077', MAIL = 'info@chhaviindustries.com';
    var params = new URLSearchParams(location.search);
    if (params.get('product')) {
      var sel = form.elements['product'];
      if (sel) {
        var val = params.get('product'), found = false;
        Array.prototype.forEach.call(sel.options, function (o) { if (o.value === val) { sel.value = val; found = true; } });
        if (!found) { var o = new Option(val, val, true, true); sel.add(o); }
      }
    }
    var build = function () {
      var g = function (n) { return (form.elements[n].value || '').trim(); };
      return [
        'Hello Chhavi Industries, I would like to enquire about your inks.',
        '',
        'Name: ' + g('name'),
        'Company: ' + g('company'),
        'Phone: ' + g('phone'),
        'Product / application: ' + g('product'),
        'Printing process: ' + g('process'),
        'Message: ' + g('message')
      ].join('\n');
    };
    var valid = function () {
      if (!form.elements['name'].value.trim() || !form.elements['phone'].value.trim()) {
        form.reportValidity(); return false;
      }
      return true;
    };
    var status = document.getElementById('form-status');
    var btn = document.getElementById('submit-enquiry');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!valid()) return;
      if (form.elements['_honey'] && form.elements['_honey'].value) return;
      var label = btn.textContent;
      btn.disabled = true; btn.textContent = 'Sending…';
      status.style.color = ''; status.textContent = '';
      fetch('https://formsubmit.co/ajax/' + MAIL, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form)
      }).then(function (r) { return r.json(); }).then(function (d) {
        if (d && (d.success === true || d.success === 'true')) {
          status.style.color = '#1a8a3c';
          status.textContent = 'Thank you! Your enquiry has been sent. We will contact you shortly.';
          if (window.gtag) gtag('event', 'generate_lead', { page_path: location.pathname });
          form.reset();
        } else { throw new Error('failed'); }
      }).catch(function () {
        status.style.color = '#c0392b';
        status.textContent = 'Sorry, could not send. Please use WhatsApp or call +91 85720 25077.';
      }).then(function () { btn.disabled = false; btn.textContent = label; });
    });
  }
})();

/* product image galleries (auto-advance, arrows, dots) */
(function () {
  document.querySelectorAll('[data-gallery]').forEach(function (g) {
    var slides = g.querySelectorAll('.slide'), dots = g.querySelectorAll('.dot'), i = 0, timer;
    if (slides.length < 2) return;
    function show(n) {
      slides[i].classList.remove('active'); if (dots[i]) dots[i].classList.remove('on');
      i = (n + slides.length) % slides.length;
      slides[i].classList.add('active'); if (dots[i]) dots[i].classList.add('on');
    }
    function start() { stop(); if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(function () { show(i + 1); }, 4500); }
    function stop() { clearInterval(timer); }
    g.querySelector('.g-prev').addEventListener('click', function () { show(i - 1); start(); });
    g.querySelector('.g-next').addEventListener('click', function () { show(i + 1); start(); });
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); start(); }); });
    g.addEventListener('mouseenter', stop); g.addEventListener('mouseleave', start);
    start();
  });
})();
