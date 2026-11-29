/* SparkSol — sparksolai.com · vanilla JS, no dependencies */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // mobile menu
  var btn = document.querySelector('.menu-btn');
  var links = document.querySelector('.nav-links');
  if (btn && links) {
    btn.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { links.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });
  }

  // reveal on scroll
  var rv = document.querySelectorAll('.rv');
  if (reduce || !('IntersectionObserver' in window)) {
    rv.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(function (el) { io.observe(el); });
  }

  // hero: the closed space. A token walks the allowed transitions of one order;
  // one attempt to skip payment is refused because that transition does not exist.
  var svg = document.getElementById('space');
  var log = document.getElementById('space-log');
  if (!svg || !log) return;

  var S = [
    [70, 74, 'order.open'], [215, 74, 'items.added'], [360, 74, 'payment.pending'],
    [470, 168, 'payment.verified'], [360, 262, 'kitchen.fired'], [215, 262, 'handed.over'], [70, 262, 'order.closed']
  ];
  var tok = document.getElementById('tok');
  var halo = document.getElementById('halo');
  var bad = document.getElementById('bad');
  var badLabel = document.getElementById('bad-label');
  var nodes = svg.querySelectorAll('[data-n]');
  var edges = svg.querySelectorAll('[data-e]');

  function place(x, y) {
    tok.setAttribute('cx', x); tok.setAttribute('cy', y);
    halo.setAttribute('cx', x); halo.setAttribute('cy', y);
  }
  function mark(i) {
    nodes.forEach(function (n) { n.classList.toggle('on', +n.getAttribute('data-n') <= i); });
    edges.forEach(function (e) { e.classList.toggle('on', +e.getAttribute('data-e') < i); });
  }
  function line(cls, text) {
    var d = document.createElement('div');
    d.className = cls; d.textContent = text;
    log.appendChild(d);
    while (log.children.length > 3) log.removeChild(log.firstChild);
  }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function tween(ms, fn, done) {
    var t0 = null;
    function f(ts) {
      if (t0 === null) t0 = ts;
      var k = Math.min(1, (ts - t0) / ms);
      fn(ease(k));
      if (k < 1) requestAnimationFrame(f); else if (done) done();
    }
    requestAnimationFrame(f);
  }
  function wait(ms, fn) { setTimeout(fn, ms); }

  function go(a, b, done) {
    tween(900, function (k) {
      place(S[a][0] + (S[b][0] - S[a][0]) * k, S[a][1] + (S[b][1] - S[a][1]) * k);
    }, function () { mark(b); line('ok', '✓ ' + S[a][2] + ' → ' + S[b][2]); wait(520, done); });
  }
  function refuse(a, b, done) {
    bad.style.opacity = 1;
    tween(620, function (k) {
      var r = k * 0.46;
      place(S[a][0] + (S[b][0] - S[a][0]) * r, S[a][1] + (S[b][1] - S[a][1]) * r);
    }, function () {
      tok.style.fill = '#FF5466'; badLabel.style.opacity = 1;
      line('no', '✕ ' + S[a][2] + ' → ' + S[b][2] + '   refused: not in the space');
      wait(1050, function () {
        tween(460, function (k) {
          var r = 0.46 * (1 - k);
          place(S[a][0] + (S[b][0] - S[a][0]) * r, S[a][1] + (S[b][1] - S[a][1]) * r);
        }, function () {
          tok.style.fill = ''; bad.style.opacity = 0; badLabel.style.opacity = 0;
          wait(380, done);
        });
      });
    });
  }

  function run() {
    log.textContent = ''; mark(0); place(S[0][0], S[0][1]);
    var plan = [
      function (n) { go(0, 1, n); },
      function (n) { refuse(1, 5, n); },
      function (n) { go(1, 2, n); }, function (n) { go(2, 3, n); }, function (n) { go(3, 4, n); },
      function (n) { go(4, 5, n); }, function (n) { go(5, 6, n); }
    ];
    var i = 0;
    (function next() {
      if (i >= plan.length) { wait(2600, run); return; }
      plan[i++](next);
    })();
  }

  if (reduce) {
    mark(6); place(S[6][0], S[6][1]);
    line('ok', '✓ order.open → items.added');
    line('no', '✕ items.added → handed.over   refused: not in the space');
    line('ok', '✓ handed.over → order.closed');
  } else {
    wait(700, run);
  }
})();
