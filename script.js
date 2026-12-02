/* ASP Codex Solutions — interactions & animation */
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- preloader ---------- */
  var loader = $('#loader'), num = $('#loadNum');
  if (reduce || !loader) { if (loader) loader.remove(); doc.classList.add('no-loader'); }
  else {
    document.body.classList.add('loading');
    var n = 0, iv = setInterval(function () {
      n = Math.min(100, n + Math.ceil(Math.random() * 9));
      num.textContent = n;
      if (n >= 100) clearInterval(iv);
    }, 55);
    setTimeout(function () {
      num.textContent = 100;
      loader.classList.add('done');
      document.body.classList.remove('loading');
      setTimeout(function () { loader.remove(); }, 1000);
    }, 1500);
  }

  /* ---------- theme ---------- */
  try { var saved = localStorage.getItem('asp-theme'); if (saved) doc.setAttribute('data-theme', saved); } catch (e) {}
  $('#themeBtn').addEventListener('click', function () {
    var cur = doc.getAttribute('data-theme') || 'dark';
    var next = cur === 'dark' ? 'light' : 'dark';
    doc.setAttribute('data-theme', next);
    try { localStorage.setItem('asp-theme', next); } catch (e) {}
  });

  /* ---------- menu ---------- */
  var links = $('#navLinks');
  $('#menuBtn').addEventListener('click', function () { links.classList.toggle('open'); });
  $$('#navLinks a').forEach(function (a) { a.addEventListener('click', function () { links.classList.remove('open'); }); });

  /* ---------- scroll ---------- */
  var nav = $('#nav'), bar = $('#progress'), toTop = $('#toTop'), sections = $$('main section[id]');
  function onScroll() {
    var y = window.scrollY, h = doc.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? y / h * 100 : 0) + '%';
    nav.classList.toggle('scrolled', y > 20);
    toTop.classList.toggle('show', y > 700);
    var cur = '';
    sections.forEach(function (s) { if (s.offsetTop - 140 <= y) cur = s.id; });
    if (cur === 'stats' || cur === 'why') cur = '';
    $$('#navLinks a').forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + cur); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* ---------- reveal + triggers ---------- */
  var watch = $$('.reveal, #processRow, .skills');
  function counters(root) { $$('[data-count]', root).forEach(count); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target;
        t.classList.add('in'); io.unobserve(t);
        if (t.matches('.stat')) counters(t);
        if (t.querySelector && t.querySelector('[data-scramble]')) scramble(t.querySelector('[data-scramble]'));
        if (t.matches('[data-scramble]')) scramble(t);
      });
    }, { threshold: .15, rootMargin: '0px 0px -40px 0px' });
    watch.forEach(function (el) { io.observe(el); });
  } else { watch.forEach(function (el) { el.classList.add('in'); }); counters(document); }

  /* ---------- counters ---------- */
  function count(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    var end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = end.toFixed(dec) + suf; return; }
    var t0; requestAnimationFrame(function step(t) {
      t0 = t0 || t; var p = Math.min((t - t0) / 1800, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = (end * e).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    });
  }

  /* ---------- text scramble ---------- */
  var glyphs = '!<>-_\\/[]{}=+*^?#ABCDEFX01';
  function scramble(el) {
    if (reduce || el.dataset.sc) return; el.dataset.sc = 1;
    var final = el.textContent, frame = 0, total = final.length * 3;
    (function tick() {
      var out = '';
      for (var i = 0; i < final.length; i++) {
        out += (i < frame / 3 || final[i] === ' ') ? final[i] : glyphs[Math.floor(Math.random() * glyphs.length)];
      }
      el.textContent = out;
      if (frame++ < total) requestAnimationFrame(tick); else el.textContent = final;
    })();
  }

  /* ---------- typed ---------- */
  var words = ['business-websites', 'billing-apps', 'booking-systems', 'aws-cloud-deploy', 'mysql-databases'];
  var typedEl = $('#typed'), wi = 0, ci = 0, del = false;
  (function type() {
    if (reduce) { typedEl.textContent = words[0]; return; }
    var w = words[wi]; typedEl.textContent = w.slice(0, ci);
    if (!del && ci < w.length) { ci++; setTimeout(type, 65); }
    else if (!del) { del = true; setTimeout(type, 1600); }
    else if (ci > 0) { ci--; setTimeout(type, 30); }
    else { del = false; wi = (wi + 1) % words.length; setTimeout(type, 280); }
  })();

  /* ---------- network canvas ---------- */
  var cv = $('#net');
  if (cv && cv.getContext && !reduce) {
    var ctx = cv.getContext('2d'), pts = [], W, H, dpr = Math.min(window.devicePixelRatio || 1, 2), mouse = { x: -999, y: -999 };
    function size() {
      W = cv.offsetWidth; H = cv.offsetHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(80, W * H / 16000)); pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 });
    }
    size(); window.addEventListener('resize', size);
    cv.parentElement.addEventListener('mousemove', function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    cv.parentElement.addEventListener('mouseleave', function () { mouse.x = mouse.y = -999; });
    var visible = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(cv);
    (function draw() {
      requestAnimationFrame(draw);
      if (!visible) return;
      var col = getComputedStyle(doc).getPropertyValue('--accent').trim() || '#5cc8ff';
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i]; p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        var dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (dm < 140) { p.x += (p.x - mouse.x) / dm * .8; p.y += (p.y - mouse.y) / dm * .8; }
        ctx.globalAlpha = .7; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 6.3); ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 130) { ctx.globalAlpha = (1 - d / 130) * .35; ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
      }
      ctx.globalAlpha = 1;
    })();
  }

  /* ---------- cursor ---------- */
  if (fine && !reduce) {
    var cur = $('#cursor'), dot = $('#cursorDot'), mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)'; });
    (function loop() { cx += (mx - cx) * .18; cy += (my - cy) * .18; cur.style.transform = 'translate(' + cx + 'px,' + cy + 'px)'; requestAnimationFrame(loop); })();
    $$('a, button, .proj, .chip, summary, label').forEach(function (el) {
      el.addEventListener('mouseenter', function () { cur.classList.add('big'); });
      el.addEventListener('mouseleave', function () { cur.classList.remove('big'); });
    });
  }

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduce) {
    $$('.magnetic').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * .25 + 'px,' + (e.clientY - r.top - r.height / 2) * .35 + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------- glow cards & project tilt ---------- */
  $$('.glow-card, .proj').forEach(function (c) {
    c.addEventListener('mousemove', function (e) {
      var r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
      if (c.classList.contains('proj') && fine && !reduce) {
        c.style.transform = 'perspective(1000px) rotateX(' + ((y / r.height - .5) * -6) + 'deg) rotateY(' + ((x / r.width - .5) * 6) + 'deg) translateY(-6px)';
      }
    });
    c.addEventListener('mouseleave', function () { if (c.classList.contains('proj')) c.style.transform = ''; });
  });

  /* ---------- orbit parallax ---------- */
  var orbit = $('#orbit');
  if (orbit && fine && !reduce) {
    $('.hero').addEventListener('mousemove', function (e) {
      var x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      orbit.style.transform = 'translate(' + x * -18 + 'px,' + y * -18 + 'px)';
    });
  }

  /* ---------- filter ---------- */
  $$('#filters .chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      $$('#filters .chip').forEach(function (c) { c.classList.remove('on'); });
      chip.classList.add('on');
      var f = chip.dataset.f, k = 0;
      $$('#projects .proj').forEach(function (p) {
        var show = f === 'all' || p.dataset.cat.split(' ').indexOf(f) > -1;
        p.classList.toggle('hide', !show);
        if (show && !reduce && p.animate) p.animate([{ transform: 'translateY(30px) scale(.96)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 600, delay: (k++) * 70, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
      });
    });
  });

  /* ---------- toast & copy ---------- */
  var toast = $('#toast'), tt;
  function showToast(m) { toast.textContent = m; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('show'); }, 2800); }
  $$('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.dataset.copy;
      try { navigator.clipboard.writeText(v).then(function () { showToast('Copied ' + v); }, function () { showToast(v); }); }
      catch (e) { showToast(v); }
    });
  });

  /* ---------- form → WhatsApp ---------- */
  $('#contactForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#cName').value.trim(), msg = $('#cMsg').value.trim();
    if (!name || !msg) { showToast('Please add your name and a short message.'); (!name ? $('#cName') : $('#cMsg')).focus(); return; }
    var need = ($('input[name="need"]:checked') || {}).value || '';
    var text = 'Hello ASP Codex Solutions,\nName: ' + name + '\nPhone: ' + $('#cPhone').value.trim() +
      '\nBusiness: ' + $('#cBiz').value.trim() + '\nNeed: ' + need + '\nDetails: ' + msg;
    var wa = $('#waLink');
    wa.href = 'https://wa.me/919370329224?text=' + encodeURIComponent(text);
    wa.classList.add('show');
    showToast('Enquiry ready. Tap "Open in WhatsApp" to send.');
  });

  $('#year').textContent = new Date().getFullYear();
})();
