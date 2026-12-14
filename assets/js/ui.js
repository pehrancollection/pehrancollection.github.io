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
  /* hanging-garment rail: drift, sway, hover focus with blur, slide-to-centre */
  (function () {
    var rail = d.querySelector('.rail'); if (!rail) return;
    var PP = window.PC_PRODUCTS || [], C = window.PC_CONFIG || { currency: 'Rs.' };
    var ids = ['PC-1005', 'PC-1001', 'PC-1004', 'PC-1006', 'PC-1003', 'PC-1010', 'PC-1002', 'PC-1007', 'PC-1009', 'PC-1011'];
    var items = ids.map(function (id) { return PP.filter(function (p) { return p.id === id; })[0]; }).filter(Boolean);
    if (!items.length) return;
    var byId = function (id) { return items.filter(function (p) { return p.id === id; })[0]; };
    var track = rail.querySelector('.rtrack'), info = d.querySelector('.rinfo');
    var rn = info.querySelector('.rn'), rp = info.querySelector('.rp'), rl = info.querySelector('.rl');
    var touchHint = window.matchMedia && matchMedia('(hover: none)').matches;
    var hint = touchHint ? 'Swipe the rail, tap a piece to bring it into focus' : 'Move over a piece to bring it into focus';
    var money = function (v) { return C.currency + ' ' + Number(v).toLocaleString('en-PK'); };
    var one = items.map(function (p, k) {
      return '<a class="gm" href="pages/product-details.html?id=' + p.id + '" data-id="' + p.id + '" aria-label="' + p.name + '"><span class="sw" style="--d:-' + ((k * 0.9) % 5).toFixed(1) + 's;--t:' + (4 + (k % 4) * 0.7).toFixed(1) + 's"><img src="assets/images/rail/' + p.id + '.svg" alt="" draggable="false"></span></a>';
    }).join('');
    track.innerHTML = one + one + one;
    var gms = [].slice.call(track.children), setW = 0, pos = 0, target = null, act = null, dragging = false, moved = 0, lastChange = 0, touchMode = false, idleTimer;
    var measure = function () { setW = gms[items.length].offsetLeft - gms[0].offsetLeft; if (!pos) pos = setW; };
    rn.textContent = hint;
    function focusEl(el) {
      if (act === el) return; if (act) act.classList.remove('act');
      act = el; el.classList.add('act'); rail.classList.add('focus'); lastChange = Date.now();
      var p = byId(el.dataset.id);
      rn.textContent = p.name; rp.textContent = money(p.salePrice && p.salePrice < p.price ? p.salePrice : p.price); rl.href = el.getAttribute('href'); rl.hidden = false;
      target = el.offsetLeft + el.offsetWidth / 2 - rail.clientWidth / 2;
    }
    function release() {
      if (act) act.classList.remove('act'); act = null; target = null; rail.classList.remove('focus');
      rn.textContent = hint; rp.textContent = ''; rl.hidden = true;
    }
    var nearest = function () {
      var best = null, bd = 1e9, mid = rail.clientWidth / 2;
      gms.forEach(function (g) { var dd = Math.abs(g.offsetLeft + g.offsetWidth / 2 - pos - mid); if (dd < bd) { bd = dd; best = g; } });
      return best;
    };
    var sx = 0, sp = 0;
    rail.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      touchMode = true; dragging = true; sx = e.clientX; sp = pos; moved = 0; target = null; clearTimeout(idleTimer);
    });
    rail.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse') {
        touchMode = false; kick(e.clientX, e.movementX || 0);
        var g = e.target.closest('.gm');
        if (g && g !== act && Date.now() - lastChange > 350) focusEl(g);
        return;
      }
      if (!dragging) return;
      var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); pos = sp - dx;
    });
    var up = function (e) {
      if (e.pointerType === 'mouse' || !dragging) return;
      dragging = false;
      if (moved > 8) { var nr = nearest(); if (act) { act.classList.remove('act'); act = null; } focusEl(nr); }
      idleTimer = setTimeout(release, 6000);
    };
    rail.addEventListener('pointerup', up); rail.addEventListener('pointercancel', up);
    rail.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') release(); });
    rail.addEventListener('focusin', function (e) { var g = e.target.closest('.gm'); if (g) focusEl(g); });
    rail.addEventListener('focusout', function (e) { if (!rail.contains(e.relatedTarget)) release(); });
    track.addEventListener('click', function (e) {
      var g = e.target.closest('.gm'); if (!g) return;
      if (moved > 8) { e.preventDefault(); moved = 0; return; }
      if (touchMode && g !== act) { e.preventDefault(); focusEl(g); }
    });
    window.addEventListener('resize', function () { measure(); });
    measure();
    var speed = 0.4;
    /* pendulum physics: every garment swings from its hanger, is pushed by the mouse and lags when the rail moves */
    var st = gms.map(function (g) { return { el: g.firstElementChild, th: 0, w: 0, q: 0, v: 0, o: Math.random() * 6.283 }; });
    function stepState(s, dt, wind, accel) {
      s.w += (-0.014 * s.th - 0.026 * s.w + wind - accel * 0.004) * dt;
      s.th += s.w * dt;
      if (s.th > 0.7) { s.th = 0.7; s.w *= -0.3; } else if (s.th < -0.7) { s.th = -0.7; s.w *= -0.3; }
      s.v += (-0.008 * s.q - 0.02 * s.v + s.w * 0.08) * dt;
      s.q += s.v * dt;
      if (s.q > 0.9) s.q = 0.9; else if (s.q < -0.9) s.q = -0.9;
    }
    function kick(x, vx) {
      if (!vx || reduce) return;
      gms.forEach(function (g, k) {
        var r = g.getBoundingClientRect(), dx = Math.abs(r.left + r.width / 2 - x);
        if (dx < 180) st[k].w -= vx * 0.0011 * (1 - dx / 180);
      });
    }
    var last = 0, prevPos = pos, lastVt = 0;
    (function tick(now) {
      var dt = last ? Math.min(2.5, (now - last) / 16.67) : 1; last = now;
      if (!dragging) {
        if (target !== null) pos += (target - pos) * (1 - Math.pow(1 - 0.075, dt));
        else if (!act && !reduce) pos += speed * dt;
      }
      var dv = pos - prevPos;
      if (target === null && setW) { while (pos >= 2 * setW) pos -= setW; while (pos < setW) pos += setW; }
      prevPos = pos;
      var vt = dv / dt, accel = Math.max(-2, Math.min(2, vt - lastVt)); lastVt = vt;
      if (!reduce) {
        st.forEach(function (s) {
          var wind = Math.sin(now * 0.0011 + s.o) * 0.00022 + Math.sin(now * 0.0027 + s.o * 2.1) * 0.00012;
          stepState(s, dt, wind, accel);
          var sk = Math.max(-6, Math.min(6, -s.w * 60));
          s.el.style.transform = 'perspective(900px) rotateZ(' + s.th.toFixed(4) + 'rad) rotateY(' + s.q.toFixed(4) + 'rad) skewX(' + sk.toFixed(2) + 'deg)';
        });
      }
      track.style.transform = 'translate3d(' + (-pos) + 'px,0,0)';
      requestAnimationFrame(tick);
    })();
  })();
})();
