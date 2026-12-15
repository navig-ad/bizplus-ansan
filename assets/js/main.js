// 유튜브 영상: 클릭할 때만 불러와서 첫 화면을 가볍게 유지
document.querySelectorAll('.yt').forEach(function (el) {
  el.addEventListener('click', function () {
    var id = el.getAttribute('data-id');
    el.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0" title="비즈플러스안산 홍보 영상" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
  }, { once: true });
});

// 모바일 햄버거 메뉴
(function () {
  var nav = document.querySelector('.nav'), btn = document.querySelector('.burger');
  if (!nav || !btn) return;
  function set(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  }
  btn.addEventListener('click', function () { set(!nav.classList.contains('open')); });
  nav.querySelectorAll('.menu a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 900) set(false); });
})();

// ===== v1.8 인터랙션: 제목 단어 등장, 스크롤 등장, 첫 화면 숫자·심볼마크 =====
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1) 제목을 단어 단위로 나눠 차례로 떠오르게
  function splitWords(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/), frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            var s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = p;
            frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') { walk(n); }
      });
    })(el);
    el.classList.add('split');
  }
  var heads = document.querySelectorAll('.hero h1, main h2');
  heads.forEach(splitWords);
  var h1 = document.querySelector('.hero h1'); if (h1) h1.style.setProperty('--base', '250ms');

  // 2) 스크롤하면 아래에서 올라오는 요소 (같은 묶음은 차례로)
  var sel = '.hero .badge, .hero-list li, .hero-pts li, .hero-cta, .eyebrow, .renewal-eyebrow, .sub, .renewal-sub, .renewal-grid > div, .basic-card, .why, .plan, .price-title, .price-note, .who h3, .ways li, .c-card, .contact-sub, .kakao-big, .facts-in > div, .steps li';
  var rvs = Array.prototype.filter.call(document.querySelectorAll(sel), function (el) { return !el.parentElement.closest('.rv'); });
  rvs.forEach(function (el) {
    el.classList.add('rv');
    var sib = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.matches(sel); });
    var idx = sib.indexOf(el);
    var base = el.closest('.hero') ? 500 : 0;
    el.style.setProperty('--d', (base + Math.max(idx, 0) * 110) + 'ms');
  });

  // 3) 첫 화면 숫자 올라가기 (12석, 24시간, 20년)
  function countUp(b, delay) {
    var m = b.textContent.match(/^(\D*)(\d+)(.*)$/); if (!m) return;
    var to = +m[2], t0 = null, dur = 1300;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      b.textContent = m[1] + Math.round(to * e) + m[3];
      if (p < 1) requestAnimationFrame(step);
    }
    b.textContent = m[1] + '0' + m[3];
    setTimeout(function () { requestAnimationFrame(step); }, delay == null ? 900 : delay);
  }

  var targets = Array.prototype.slice.call(heads).concat(rvs);
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); var n = e.target.matches('.facts-in > div') && e.target.querySelector('strong'); if (n) countUp(n, 150); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
    document.querySelectorAll('.hero-list b').forEach(countUp);
  }

  // 4) 첫 화면 심볼마크가 마우스를 살짝 따라 움직임
  var hero = document.querySelector('.hero');
  if (hero && !reduce && window.matchMedia('(pointer: fine)').matches) {
    var raf = 0;
    hero.addEventListener('pointermove', function (ev) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var r = hero.getBoundingClientRect();
        hero.style.setProperty('--mx', ((ev.clientX - r.left) / r.width * 2 - 1).toFixed(3));
        hero.style.setProperty('--my', ((ev.clientY - r.top) / r.height * 2 - 1).toFixed(3));
      });
    });
    hero.addEventListener('pointerleave', function () { hero.style.setProperty('--mx', 0); hero.style.setProperty('--my', 0); });
  }
})();

// ===== v1.11 동적 효과 =====
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement, nav = document.querySelector('.nav'), bar = document.querySelector('.progress');
  var hero = document.querySelector('.hero');

  // 1) 사진 펼침 등장 (같은 묶음은 차례로)
  var imgSel = '.why img, .seat-photo, .office-photos img, .virtual-photo, .gallery figure, .loc-photo, .yt';
  var irs = document.querySelectorAll(imgSel);
  irs.forEach(function (el) {
    el.classList.add('ir');
    var sib = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.matches(imgSel); });
    el.style.setProperty('--d', Math.max(sib.indexOf(el), 0) * 90 + 'ms');
  });

  // 2) 카드 기울기 대상
  var tilts = document.querySelectorAll('.why, .plan, .renewal-grid > div, .basic-card, .who-grid > div');
  tilts.forEach(function (el) { el.classList.add('tilt'); });

  if (reduce || !('IntersectionObserver' in window)) { irs.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  irs.forEach(function (el) { io.observe(el); });

  // 등장이 끝난 카드는 기울기 반응을 바로 하도록
  tilts.forEach(function (el) {
    el.addEventListener('transitionend', function (ev) { if (ev.propertyName === 'opacity' && el.classList.contains('in')) el.classList.add('done'); });
  });
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    tilts.forEach(function (el) {
      el.addEventListener('pointermove', function (ev) {
        var r = el.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        el.style.rotate = (0.5 - y) + ' ' + (x - 0.5) + ' 0 6deg';
        el.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', function () { el.style.rotate = ''; });
    });
  }

  // 3) 스크롤: 진행바, 메뉴 그림자, 첫 화면 패럴랙스, 사진 패럴랙스
  var pxImgs = Array.prototype.slice.call(document.querySelectorAll('.seat-photo img, .gallery figure img, .loc-photo img, .virtual-photo img'));
  pxImgs.forEach(function (i) { i.classList.add('px'); });
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY, h = root.scrollHeight - window.innerHeight, vh = window.innerHeight;
    if (bar) bar.style.setProperty('--p', h > 0 ? (y / h).toFixed(4) : 0);
    if (nav) nav.classList.toggle('scrolled', y > 10);
    if (hero && y < vh * 1.2) hero.style.setProperty('--sy', y.toFixed(0));
    pxImgs.forEach(function (i) {
      var r = i.parentElement.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      var c = (r.top + r.height / 2 - vh / 2) / vh;  // -1 ~ 1
      i.style.setProperty('--py', (Math.max(-1, Math.min(1, c)) * -r.height * 0.04).toFixed(1));
    });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // 4) 지금 보고 있는 섹션의 메뉴에 밑줄
  var links = {};
  document.querySelectorAll('.menu a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var so = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      Object.keys(links).forEach(function (k) { links[k].classList.toggle('on', k === e.target.id); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(links).forEach(function (k) { var s = document.getElementById(k); if (s) so.observe(s); });
})();

// ===== v1.13 심볼 인터랙션: 마우스를 바라보듯 살짝 기울고, 가까이 오면 커지며 화살표가 뻗음 =====
(function () {
  var hero = document.querySelector('.hero'), syms = document.querySelectorAll('.sym');
  if (!hero || !syms.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(pointer: fine)').matches) return;
  var raf = 0, px = 0, py = 0;
  function update() {
    raf = 0;
    syms.forEach(function (s, i) {
      var r = s.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = px - cx, dy = py - cy, d = Math.sqrt(dx * dx + dy * dy), k = i === 0 ? 0.03 : 0.05;
      var lim = function (v, m) { return Math.max(-m, Math.min(m, v)); };
      var inner = s.firstElementChild;
      inner.style.setProperty('--tx', lim(dx * k, 18).toFixed(1) + 'px');
      inner.style.setProperty('--ty', lim(dy * k, 18).toFixed(1) + 'px');
      inner.style.setProperty('--rot', lim(dx / 60, 10).toFixed(1) + 'deg');
      var near = d < Math.max(220, r.width * 1.6);
      inner.style.setProperty('--sc', near ? 1.1 : 1);
      s.classList.toggle('near', near);
    });
  }
  hero.addEventListener('pointermove', function (e) { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(update); });
  hero.addEventListener('pointerleave', function () {
    syms.forEach(function (s) { var n = s.firstElementChild; ['--tx', '--ty', '--rot', '--sc'].forEach(function (p) { n.style.removeProperty(p); }); s.classList.remove('near'); });
  });
})();
