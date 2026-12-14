(function () {
  var d = document, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  d.documentElement.classList.add('js');

  /* header shadow / shrink on scroll */
  var onScroll = function () { d.body.classList.toggle('scrolled', window.scrollY > 30); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* scroll reveal (also for dynamically drawn grids) */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }) : null;
  var queued = false;
  function scan() {
    queued = false;
    [].forEach.call(d.querySelectorAll('main .sh,main .card,main .tile,main .cols>div,main .banner>*,main .insta a,main .ph-box,.ft .cols>div'), function (el) {
      if (el.dataset.rv) return; el.dataset.rv = 1; el.classList.add('rv');
      var i = [].indexOf.call(el.parentNode.children, el); el.style.transitionDelay = Math.min(i, 7) * 70 + 'ms';
      if (io) io.observe(el); else el.classList.add('in');
    });
  }
  scan();
  if ('MutationObserver' in window) new MutationObserver(function () { if (!queued) { queued = true; requestAnimationFrame(scan); } }).observe(d.body, { childList: true, subtree: true });

  /* hero slider */
  var hero = d.querySelector('.hero');
  if (hero) {
    var sl = [].slice.call(hero.querySelectorAll('.slide')), dots = hero.querySelector('.dots'), i = 0, t;
    dots.innerHTML = sl.map(function (_, n) { return '<button type="button" aria-label="Show slide ' + (n + 1) + '"></button>'; }).join('');
    var go = function (n) {
      i = (n + sl.length) % sl.length;
      sl.forEach(function (s, k) { s.classList.toggle('on', k === i); s.setAttribute('aria-hidden', k !== i); });
      [].forEach.call(dots.children, function (b, k) { b.classList.remove('on'); if (k === i) { void b.offsetWidth; b.classList.add('on'); } });
    };
    var play = function () { clearInterval(t); if (!reduce) t = setInterval(function () { go(i + 1); }, 6500); };
    dots.addEventListener('click', function (e) { var k = [].indexOf.call(dots.children, e.target); if (k > -1) { go(k); play(); } });
    hero.querySelector('.pv').addEventListener('click', function () { go(i - 1); play(); });
    hero.querySelector('.nx').addEventListener('click', function () { go(i + 1); play(); });
    hero.addEventListener('mouseenter', function () { clearInterval(t); }); hero.addEventListener('mouseleave', play);
    go(0); play();
  }

  /* product image zoom follows the pointer */
  d.addEventListener('mousemove', function (e) {
    var m = e.target.closest && e.target.closest('.gal .main'); if (!m) return;
    var r = m.getBoundingClientRect(), im = m.querySelector('img');
    im.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
  });

  /* floating WhatsApp button (shown only once a number is set in data/config.js) */
  var n = window.PC_CONFIG && PC_CONFIG.whatsappNumber;
  if (n) {
    var a = d.createElement('a'); a.className = 'wa'; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'Chat on WhatsApp');
    a.href = 'https://wa.me/' + String(n).replace(/\D/g, '');
    a.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.4A8.5 8.5 0 1 1 21 11.5z"/></svg>';
    d.body.appendChild(a);
  }
})();
