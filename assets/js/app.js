(function () {
  var C = window.PC_CONFIG, P = window.PC_PRODUCTS, CT = window.PC_CATEGORIES;
  var B = document.body, R = B.dataset.root || '', V = B.dataset.view || '';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return C.currency + ' ' + Number(n).toLocaleString('en-PK'); };
  var cur = function (p) { return p.salePrice && p.salePrice < p.price ? p.salePrice : p.price; };
  var onSale = function (p) { return cur(p) < p.price; };
  var off = function (p) { return Math.round(100 - cur(p) / p.price * 100); };
  var href = function (f) { return R + (f === 'index' ? 'index.html' : 'pages/' + f + '.html'); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var byId = function (id) { return P.filter(function (p) { return p.id === id; })[0]; };

  /* ---------- cart (localStorage) ---------- */
  var KEY = 'pehraan_cart_v1';
  function getCart() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function setCart(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} badge(); }
  var lastN = null;
  function badge() { var n = getCart().reduce(function (a, i) { return a + i.qty; }, 0); $$('.cnt').forEach(function (e) { e.textContent = n; if (lastN !== null && n > lastN) { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } }); lastN = n; }
  function addToCart(id, size, color, qty) {
    var c = getCart(), f = c.filter(function (i) { return i.id === id && i.size === size && i.color === color; })[0];
    if (f) f.qty += qty; else c.push({ id: id, size: size, color: color, qty: qty });
    setCart(c);
  }
  function cartLines() { return getCart().map(function (i) { var p = byId(i.id); return p ? { i: i, p: p, unit: cur(p), line: cur(p) * i.qty } : null; }).filter(Boolean); }
  function subtotal() { return cartLines().reduce(function (a, l) { return a + l.line; }, 0); }
  function toast(m) { var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2200); }

  var msgs = [C.announcement, 'Based in ' + C.location, 'Order easily on WhatsApp'];
  var annHTML = function () { var t = msgs.map(function (m) { return '<span>' + esc(m) + '</span>'; }).join(''); return '<div class="ann"><div class="trk" aria-label="' + esc(msgs.join('. ')) + '">' + t + t + t + t + '</div></div>'; };
  /* ---------- header / footer ---------- */
  var nav = CT.map(function (c) { return '<a href="' + href(c.page) + '" class="' + (V === c.id ? 'on' : '') + '">' + c.name + '</a>'; }).join('');
  $('#site-header').innerHTML = annHTML() + '<header class="hd"><div class="wrap hd-in"><button class="burger" aria-label="Open menu" aria-expanded="false">&#9776;</button><a class="logo" href="' + href('index') + '">PEHRAAN<span>COLLECTION</span></a><a class="cartlink" href="' + href('cart') + '">Cart <b class="cnt">0</b></a></div><nav class="nav" aria-label="Main"><button class="x" type="button" aria-label="Close menu">&times;</button><div class="wrap">' + nav + '<form class="sf" action="' + href('shop') + '"><input name="q" type="search" placeholder="Search products" aria-label="Search products"></form></div></nav></header><div class="ov"></div>';
  $('#site-footer').innerHTML = '<footer class="ft"><div class="wrap"><div class="cols"><div><h3>PEHRAAN COLLECTION</h3><p>Fashion and lifestyle from ' + esc(C.location) + '.</p></div><div><h3>Shop</h3>' + CT.slice(0, 7).map(function (c) { return '<a href="' + href(c.page) + '">' + c.name + '</a>'; }).join('') + '</div><div><h3>Customer care</h3><a href="' + href('contact') + '">Contact</a><a href="' + href('faq') + '">FAQ</a><a href="' + href('shipping-policy') + '">Shipping policy</a><a href="' + href('return-policy') + '">Return policy</a><a href="' + href('privacy-policy') + '">Privacy policy</a><a href="' + href('about') + '">About us</a></div><div><h3>Visit and contact</h3><p>' + esc(C.address) + '<br>' + esc(C.location) + '<br>Phone: ' + esc(C.phone) + '<br>Email: ' + esc(C.email) + '</p></div></div><p class="cp">Orders are confirmed on WhatsApp. Payment method: [PLACEHOLDER: e.g. Cash on Delivery]. &copy; ' + new Date().getFullYear() + ' PEHRAAN COLLECTION.</p></div></footer>';
  var bg = $('.burger'), nv = $('.nav');
  bg.addEventListener('click', function () { var o = nv.classList.toggle('open'); bg.setAttribute('aria-expanded', o); document.body.classList.toggle('lock', o); });
  $('.ov').addEventListener('click', function () { if (nv.classList.contains('open')) bg.click(); });
  $('.x').addEventListener('click', function () { bg.click(); });
  badge();

  /* ---------- product card ---------- */
  function card(p) {
    var tag = !p.inStock ? '<span class="bdg">Sold out</span>' : onSale(p) ? '<span class="bdg sale">-' + off(p) + '%</span>' : p.newArrival ? '<span class="bdg">New</span>' : '';
    return '<a class="card" href="' + R + 'pages/product-details.html?id=' + p.id + '"><div class="ph"><img loading="lazy" src="' + R + p.images[0] + '" alt="' + esc(p.name) + '">' + (p.images[1] ? '<img class="alt" loading="lazy" src="' + R + p.images[1] + '" alt="">' : '') + tag + '<span class="vw">View details</span></div><h3>' + esc(p.name) + '</h3><p class="pr">' + money(cur(p)) + (onSale(p) ? '<s>' + money(p.price) + '</s>' : '') + '</p></a>';
  }

  /* ---------- home ---------- */
  var sets = {
    'new': function () { return P.filter(function (p) { return p.newArrival; }); },
    'best': function () { return P.filter(function (p) { return p.bestSeller; }); },
    'men': function () { return P.filter(function (p) { return p.category === 'men'; }); },
    'women': function () { return P.filter(function (p) { return p.category === 'women'; }); },
    'kids': function () { return P.filter(function (p) { return p.category === 'kids'; }); },
    'shoesacc': function () { return P.filter(function (p) { return p.category === 'shoes' || p.category === 'accessories'; }); }
  };
  $$('[data-home]').forEach(function (e) { e.innerHTML = sets[e.dataset.home]().slice(0, 4).map(card).join(''); });
  $$('[data-tiles]').forEach(function (e) {
    e.innerHTML = CT.filter(function (c) { return c.type === 'cat'; }).map(function (c) {
      var p = P.filter(function (x) { return x.category === c.id; })[0];
      return '<a class="tile" href="' + href(c.page) + '"><img loading="lazy" src="' + R + (p ? p.images[0] : '') + '" alt="">' + '<span>' + c.name + '</span></a>';
    }).join('');
  });
  var tb = $('[data-tabs]');
  if (tb) {
    var tg = $('#tabgrid'), show = function (k) { tg.innerHTML = sets[k]().slice(0, 4).map(card).join(''); };
    tb.addEventListener('click', function (e) { var k = e.target.dataset && e.target.dataset.t; if (!k) return; $$('button', tb).forEach(function (b) { b.classList.toggle('on', b === e.target); b.setAttribute('aria-selected', b === e.target); }); show(k); });
    show('men');
  }
  var nlf = $('#nl'); if (nlf) nlf.addEventListener('submit', function (e) { e.preventDefault(); toast('Newsletter is not connected yet.'); });

  /* ---------- listing / search / filters ---------- */
  var L = $('#listing');
  if (L) {
    var base = V === 'new-arrivals' ? P.filter(function (p) { return p.newArrival; }) : V === 'best-sellers' ? P.filter(function (p) { return p.bestSeller; }) : V === 'sale' ? P.filter(onSale) : V === 'shop' ? P : P.filter(function (p) { return p.category === V; });
    var uniq = function (k) { var s = {}; base.forEach(function (p) { p[k].forEach(function (v) { s[v] = 1; }); }); return Object.keys(s); };
    var opt = function (arr, label) { return '<option value="">' + label + '</option>' + arr.map(function (v) { return '<option>' + esc(v) + '</option>'; }).join(''); };
    var maxP = Math.max.apply(null, base.map(cur).concat([0]));
    var cats = CT.filter(function (c) { return c.type === 'cat'; });
    L.innerHTML = '<form class="filters" id="f"><input type="search" name="q" placeholder="Search" aria-label="Search">' +
      (V === 'shop' ? '<select name="cat" aria-label="Category"><option value="">All categories</option>' + cats.map(function (c) { return '<option value="' + c.id + '">' + c.name + '</option>'; }).join('') + '</select>' : '') +
      '<select name="size" aria-label="Size">' + opt(uniq('sizes'), 'Any size') + '</select><select name="color" aria-label="Colour">' + opt(uniq('colors'), 'Any colour') + '</select>' +
      '<select name="price" aria-label="Price"><option value="">Any price</option><option value="3000">Under Rs. 3,000</option><option value="6000">Under Rs. 6,000</option><option value="10000">Under Rs. 10,000</option></select>' +
      '<select name="sort" aria-label="Sort"><option value="pop">Most popular</option><option value="new">Newest</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option></select></form><p class="count" id="cnt" aria-live="polite"></p><div class="grid" id="g"></div>';
    var f = $('#f'), q0 = new URLSearchParams(location.search).get('q'); if (q0) f.q.value = q0;
    var draw = function () {
      var q = f.q.value.trim().toLowerCase(), r = base.filter(function (p) {
        return (!q || (p.name + ' ' + p.category + ' ' + p.description).toLowerCase().indexOf(q) > -1) &&
          (!f.cat || !f.cat.value || p.category === f.cat.value) && (!f.size.value || p.sizes.indexOf(f.size.value) > -1) &&
          (!f.color.value || p.colors.indexOf(f.color.value) > -1) && (!f.price.value || cur(p) <= +f.price.value);
      });
      var s = f.sort.value;
      r.sort(function (a, b) { return s === 'lo' ? cur(a) - cur(b) : s === 'hi' ? cur(b) - cur(a) : s === 'new' ? (b.newArrival - a.newArrival) || (b.id > a.id ? 1 : -1) : (b.bestSeller - a.bestSeller) || (b.featured - a.featured); });
      $('#cnt').textContent = r.length + ' product' + (r.length === 1 ? '' : 's');
      $('#g').innerHTML = r.length ? r.map(card).join('') : '<p>No products match. Try clearing a filter.</p>';
    };
    f.addEventListener('input', draw); f.addEventListener('submit', function (e) { e.preventDefault(); }); draw();
  }

  /* ---------- product details ---------- */
  var PD = $('#product');
  if (PD) {
    var p = byId(new URLSearchParams(location.search).get('id'));
    if (!p) { PD.innerHTML = '<p>Product not found. <a href="' + href('shop') + '"><u>Browse the shop</u></a></p>'; }
    else {
      document.title = p.name + ' | PEHRAAN COLLECTION, Pakistan';
      var cr = $('#crumb'); if (cr) cr.innerHTML = '<a href="' + href('index') + '">Home</a> / <a href="' + href(p.category) + '">' + esc((CT.filter(function (c) { return c.id === p.category; })[0] || {}).name || 'Shop') + '</a> / ' + esc(p.name);
      var md = $('meta[name=description]'); if (md) md.content = p.name + ' - buy online from PEHRAAN COLLECTION, Dera Ghazi Khan. Delivery across Pakistan.';
      var ld = document.createElement('script'); ld.type = 'application/ld+json';
      ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.sku, description: p.description, image: p.images.map(function (i) { return C.siteUrl + i; }), brand: { '@type': 'Brand', name: 'PEHRAAN COLLECTION' }, offers: { '@type': 'Offer', priceCurrency: 'PKR', price: cur(p), availability: 'https://schema.org/' + (p.inStock ? 'InStock' : 'OutOfStock'), url: location.href } });
      document.head.appendChild(ld);
      var sel = { size: p.sizes.length === 1 ? p.sizes[0] : '', color: p.colors.length === 1 ? p.colors[0] : '' }, qty = 1;
      var group = function (k, label, arr) { return '<div class="og"><b>' + label + (sel[k] && arr.length === 1 ? '' : ' (select one)') + '</b><div class="opts" data-k="' + k + '">' + arr.map(function (v) { return '<button type="button" class="' + (sel[k] === v ? 'on' : '') + '">' + esc(v) + '</button>'; }).join('') + '</div></div>'; };
      PD.innerHTML = '<div class="gal"><div class="main"><img id="mi" src="' + R + p.images[0] + '" alt="' + esc(p.name) + '"></div><div class="thumbs">' + p.images.map(function (im, n) { return '<button type="button" class="' + (n ? '' : 'on') + '" aria-label="Image ' + (n + 1) + '"><img src="' + R + im + '" alt=""></button>'; }).join('') + '</div></div>' +
        '<div><h1>' + esc(p.name) + '</h1><p class="big">' + money(cur(p)) + (onSale(p) ? ' <s>' + money(p.price) + '</s><span class="off">' + off(p) + '% off</span>' : '') + '</p><p class="stock ' + (p.inStock ? '' : 'no') + '">' + (p.inStock ? 'In stock' : 'Out of stock') + ' &middot; SKU ' + esc(p.sku) + '</p><p style="margin-top:12px">' + esc(p.description) + '</p>' +
        group('size', 'Size', p.sizes) + group('color', 'Colour', p.colors) +
        '<div class="og"><b>Quantity</b><div class="qty"><button type="button" id="mn" aria-label="Decrease">-</button><span id="qv">1</span><button type="button" id="pl" aria-label="Increase">+</button></div></div><p class="err" id="err" role="alert"></p>' +
        '<div class="acts"><button class="btn" id="add"' + (p.inStock ? '' : ' disabled') + '>Add to cart</button><button class="btn ghost" id="buy"' + (p.inStock ? '' : ' disabled') + '>Buy now</button></div>' +
        '<div class="info"><b>Delivery</b><p>Dispatched from ' + esc(C.location) + '. Delivery time and charges: [PLACEHOLDER - confirm your delivery details].</p></div></div>';
      $$('.thumbs button').forEach(function (b, n) { b.addEventListener('click', function () { $('#mi').src = R + p.images[n]; $$('.thumbs button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); }); });
      $$('.opts').forEach(function (o) { o.addEventListener('click', function (e) { if (e.target.tagName !== 'BUTTON') return; sel[o.dataset.k] = e.target.textContent; $$('button', o).forEach(function (x) { x.classList.toggle('on', x === e.target); }); $('#err').textContent = ''; }); });
      $('#mn').onclick = function () { qty = Math.max(1, qty - 1); $('#qv').textContent = qty; };
      $('#pl').onclick = function () { qty = Math.min(10, qty + 1); $('#qv').textContent = qty; };
      var ok = function () { if (!sel.size) { $('#err').textContent = 'Please select a size.'; return false; } if (!sel.color) { $('#err').textContent = 'Please select a colour.'; return false; } return true; };
      $('#add').onclick = function () { if (ok()) { addToCart(p.id, sel.size, sel.color, qty); toast('Added to cart'); } };
      $('#buy').onclick = function () { if (ok()) { addToCart(p.id, sel.size, sel.color, qty); location.href = href('checkout'); } };
      var rel = P.filter(function (x) { return x.category === p.category && x.id !== p.id; }).slice(0, 4);
      $('#related').innerHTML = rel.map(card).join('');
    }
  }

  /* ---------- cart page ---------- */
  var CP = $('#cartpage');
  if (CP) {
    var drawCart = function () {
      var ls = cartLines();
      if (!ls.length) { CP.innerHTML = '<div><p>Your cart is empty.</p><p style="margin-top:16px"><a class="btn" href="' + href('shop') + '">Continue shopping</a></p></div>'; return; }
      CP.innerHTML = '<div>' + ls.map(function (l, n) { return '<div class="row"><img src="' + R + l.p.images[0] + '" alt=""><div><a href="' + R + 'pages/product-details.html?id=' + l.p.id + '"><b>' + esc(l.p.name) + '</b></a><small>Size: ' + esc(l.i.size) + ' | Colour: ' + esc(l.i.color) + '</small><small>' + money(l.unit) + ' each</small><button class="rm" data-rm="' + n + '">Remove</button></div><div><div class="qty"><button data-d="' + n + '" aria-label="Decrease">-</button><span>' + l.i.qty + '</span><button data-u="' + n + '" aria-label="Increase">+</button></div><p style="text-align:right;margin-top:6px">' + money(l.line) + '</p></div></div>'; }).join('') + '</div><aside class="box"><h2>Order summary</h2><div class="t"><span>Subtotal</span><span>' + money(subtotal()) + '</span></div><div class="t"><span>Delivery</span><span>Confirmed on WhatsApp</span></div><div class="t big"><b>Total</b><b>' + money(subtotal()) + '</b></div><p style="margin-top:16px"><a class="btn" href="' + href('checkout') + '">Checkout</a></p></aside>';
    };
    CP.addEventListener('click', function (e) {
      var t = e.target, c = getCart(); var rm = t.dataset.rm, d = t.dataset.d, u = t.dataset.u;
      if (rm !== undefined) c.splice(+rm, 1); else if (d !== undefined) c[+d].qty = Math.max(1, c[+d].qty - 1); else if (u !== undefined) c[+u].qty = Math.min(10, c[+u].qty + 1); else return;
      setCart(c); drawCart();
    });
    drawCart();
  }

  /* ---------- checkout (WhatsApp) ---------- */
  var CK = $('#checkout');
  if (CK) {
    var ls = cartLines();
    if (!ls.length) { CK.innerHTML = '<div><p>Your cart is empty.</p><p style="margin-top:16px"><a class="btn" href="' + href('shop') + '">Continue shopping</a></p></div>'; }
    else {
      CK.innerHTML = '<form id="cf" novalidate><label class="fld">Full name<input name="name" required autocomplete="name"></label><label class="fld">Phone number<input name="phone" type="tel" required autocomplete="tel" placeholder="03XX XXXXXXX"></label><label class="fld">City<input name="city" required value="Dera Ghazi Khan"></label><label class="fld">Complete delivery address<textarea name="addr" rows="3" required></textarea></label><label class="fld">Order note (optional)<input name="note"></label><p class="err" id="ce" role="alert"></p>' + (C.whatsappNumber ? '' : '<div class="note">WhatsApp number is not set yet (data/config.js). You can still copy the order message below.</div>') + '<button class="btn" type="submit">Place order on WhatsApp</button></form><aside class="box"><h2>Order summary</h2>' + ls.map(function (l) { return '<div class="t"><span>' + esc(l.p.name) + ' x' + l.i.qty + '<small style="display:block;color:#6c6657">' + esc(l.i.size) + ', ' + esc(l.i.color) + '</small></span><span>' + money(l.line) + '</span></div>'; }).join('') + '<div class="t big"><b>Total</b><b>' + money(subtotal()) + '</b></div><p style="font-size:.85rem;margin-top:8px">Delivery charges are confirmed on WhatsApp.</p></aside>';
      $('#cf').addEventListener('submit', function (e) {
        e.preventDefault(); var f = e.target, v = function (k) { return f[k].value.trim(); };
        if (!v('name') || !v('addr') || !v('city') || v('phone').replace(/\D/g, '').length < 10) { $('#ce').textContent = 'Please enter your name, a valid phone number, city and full address.'; return; }
        $('#ce').textContent = '';
        var m = '*New order - PEHRAAN COLLECTION*\nCustomer: ' + v('name') + '\nPhone: ' + v('phone') + '\nAddress: ' + v('addr') + ', ' + v('city') + '\n\n*Items*\n' + cartLines().map(function (l, n) { return (n + 1) + '. ' + l.p.name + ' (' + l.p.sku + ')\n   Size: ' + l.i.size + ' | Colour: ' + l.i.color + ' | Qty: ' + l.i.qty + '\n   Price: ' + money(l.unit) + ' each = ' + money(l.line); }).join('\n') + '\n\n*Total: ' + money(subtotal()) + '* (delivery charges to be confirmed)' + (v('note') ? '\nNote: ' + v('note') : '');
        if (C.whatsappNumber) { window.open('https://wa.me/' + C.whatsappNumber.replace(/\D/g, '') + '?text=' + encodeURIComponent(m), '_blank'); }
        else { var ta = document.createElement('textarea'); ta.className = 'fld'; ta.style.cssText = 'width:100%;height:220px;margin-top:14px;padding:10px'; ta.value = m; f.appendChild(ta); ta.select(); }
      });
    }
  }
})();
