(function () {
  "use strict";

  // The Running Trade Radar row's band: the tape, told in one ink.
  // Prints arrive on the right and slide left. A buy rises from the midline
  // with a hollow head, a sell drops with a solid one, and the length follows
  // the size of the trade. A faint line carries the running net flow. When a
  // large print lands, a ring pings out from it; when four prints in a row
  // land on the same side, corner brackets close around them. Abstract on
  // purpose: no tickers, no prices, nothing that reads as a capture of the app.
  var canvas = document.querySelector(".pita");
  if (!canvas || !canvas.getContext) {
    return;
  }

  var ctx = canvas.getContext("2d", { alpha: true });
  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduce = motion.matches;

  var running = false;
  var visible = false;
  var raf = 0;
  var last = 0;
  var born = 0;
  var clock = 0;
  var intro = !reduce;
  var introLength = 1.3;

  var SPEED = 26; // px per second
  var prints = [];
  var nextId = 0;
  var spawnWait = 0;
  var side = 1;
  var run = 0;
  var flow = 0;
  var pings = [];
  var streaks = [];
  var flowLo = 0;
  var flowHi = 0;
  var scaled = false;

  // Seeded, so the tape opens the same way on every visit.
  var seed = 11;
  function random() {
    seed = (seed + 0x6d2b79f5) | 0;
    var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function makePrint(x) {
    // Sides come in runs, the way the tape does.
    if (random() < 0.3) {
      side = -side;
    }
    var whale = random() < 0.06;
    var size = whale ? 0.82 + random() * 0.18 : 0.12 + Math.pow(random(), 2.2) * 0.5;
    var p = {
      id: nextId++,
      x: x,
      side: side,
      size: size,
      whale: whale,
      sx: random(),
      sy: random(),
      delay: 0,
      age: 0,
    };
    flow += side * size;
    p.flow = flow;
    return p;
  }

  // New prints land at a "now" column inside the right fade, so each one
  // grows in plain sight and its ping or bracket shows in full.
  function entry(w) {
    return w - Math.min(56, w * 0.08) - 6;
  }

  function gapNext() {
    // Bursts of tight prints, then a pause.
    return random() < 0.7 ? 7 + random() * 8 : 16 + random() * 26;
  }

  function seedTape(w) {
    if (prints.length) {
      return;
    }
    var x = 6;
    while (x < entry(w)) {
      prints.push(makePrint(x));
      x += gapNext();
    }
    for (var i = 0; i < prints.length; i++) {
      prints[i].delay = (i / prints.length) * 0.7 + prints[i].sx * 0.3;
    }
    spawnWait = (gapNext()) / SPEED;
  }

  function resize() {
    var rect = canvas.getBoundingClientRect();
    var cssW = Math.max(1, rect.width);
    var cssH = Math.max(1, rect.height);
    var dpr = Math.min(window.devicePixelRatio || 1, cssW < 720 ? 1.5 : 2);
    var bufW = Math.round(cssW * dpr);
    var bufH = Math.round(cssH * dpr);
    if (canvas.width !== bufW || canvas.height !== bufH) {
      canvas.width = bufW;
      canvas.height = bufH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: cssW, h: cssH };
  }

  function easeOutExpo(t) {
    return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function smooth(edge0, edge1, x) {
    var t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  function edge(x, w) {
    var band = Math.min(56, w * 0.08);
    return smooth(0, band, x) * smooth(0, band, w - x);
  }

  var dust = [];

  function ensureDust(w, h) {
    if (dust.length) {
      return;
    }
    var n = w < 560 ? 16 : 30;
    for (var i = 0; i < n; i++) {
      dust.push({
        x: Math.random() * w,
        y: Math.random() * h,
        s: Math.random() < 0.7 ? 2 : 3,
        a: 0.16 + Math.random() * 0.28,
        vx: -(4 + Math.random() * 8),
        vy: (Math.random() - 0.5) * 3,
      });
    }
  }

  function byId(id) {
    for (var i = 0; i < prints.length; i++) {
      if (prints[i].id === id) {
        return prints[i];
      }
    }
    return null;
  }

  function draw(dt) {
    var size = resize();
    var w = size.w;
    var h = size.h;
    ctx.clearRect(0, 0, w, h);
    seedTape(w);

    var mid = Math.round(h * 0.5) + 0.5;
    var reach = h * 0.32;
    var head = w < 560 ? 4 : 5;

    // The midline, the only furniture.
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(26,26,26,0.12)";
    ctx.beginPath();
    ctx.moveTo(0, mid);
    ctx.lineTo(w, mid);
    ctx.stroke();

    // The "now" column: a short hairline where prints land.
    var now = Math.round(entry(w)) + 0.5;
    ctx.strokeStyle = "rgba(26,26,26," + (0.18 * (intro ? smooth(1.2, 2, clock) : 1)).toFixed(3) + ")";
    ctx.beginPath();
    ctx.moveTo(now, mid - reach - 10);
    ctx.lineTo(now, mid + reach + 10);
    ctx.stroke();

    ensureDust(w, h);
    for (var d = 0; d < dust.length; d++) {
      var q = dust[d];
      if (dt) {
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        if (q.x < -6) {
          q.x = w + 4;
          q.y = Math.random() * h;
        }
      }
      ctx.fillStyle = "rgba(36,36,36," + (q.a * edge(q.x, w) * (intro ? smooth(0, 0.5, clock) : 1)).toFixed(3) + ")";
      ctx.fillRect((q.x + 0.5) | 0, (q.y + 0.5) | 0, q.s, q.s);
    }

    var allSettled = true;
    for (var i = 0; i < prints.length; i++) {
      var p = prints[i];
      var fade = edge(p.x, w);
      if (fade <= 0) {
        continue;
      }
      var e = 1;
      if (intro) {
        e = easeOutExpo(Math.max(0, (clock - p.delay) / introLength));
        if (e < 1) {
          allSettled = false;
        }
      }
      var px = intro ? p.sx * w + (p.x - p.sx * w) * e : p.x;
      var py = intro ? p.sy * h + (mid - p.sy * h) * e : mid;
      var arrive = intro ? smooth(0, 0.5, clock) : 1;

      if (e < 0.55) {
        ctx.fillStyle = "rgba(26,26,26," + (0.5 * fade * arrive).toFixed(3) + ")";
        ctx.fillRect((px + 0.5) | 0, (py + 0.5) | 0, 2, 2);
        continue;
      }

      // A fresh print grows out of the midline.
      var grow = (intro ? smooth(0.55, 1, e) : 1) * easeOutExpo(Math.min(1, p.age / 0.4));
      var len = p.size * reach * grow;
      var tip = py - p.side * len;
      var lx = Math.round(px) + 0.5;
      var alpha = ((p.whale ? 0.9 : 0.7) * fade).toFixed(3);

      ctx.strokeStyle = "rgba(26,26,26," + alpha + ")";
      ctx.lineWidth = p.whale ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(lx, py);
      ctx.lineTo(lx, tip);
      ctx.stroke();
      ctx.lineWidth = 1;

      var hs = p.whale ? head + 2 : head;
      var hx = Math.round(px - hs / 2) + 0.5;
      var hy = Math.round(p.side > 0 ? tip - hs : tip) + 0.5;
      if (p.side > 0) {
        // Buy: hollow head, cleared so the row wash shows through.
        ctx.clearRect(hx, hy, hs - 1, hs - 1);
        ctx.strokeRect(hx, hy, hs - 1, hs - 1);
      } else {
        ctx.fillStyle = "rgba(26,26,26," + alpha + ")";
        ctx.fillRect(hx - 0.5, hy - 0.5, hs, hs);
      }
    }

    if (intro && allSettled) {
      intro = false;
    }

    drawFlow(w, h, dt);

    if (!intro && !reduce) {
      drawSignals(w, mid, reach, head);
    }
  }

  // Running net flow, a faint line across the band.
  function drawFlow(w, h, dt) {
    var reveal = intro ? smooth(0.9, 2.1, clock) : 1;
    if (reveal <= 0 || prints.length < 2) {
      return;
    }
    var min = Infinity;
    var max = -Infinity;
    for (var i = 0; i < prints.length; i++) {
      min = Math.min(min, prints[i].flow);
      max = Math.max(max, prints[i].flow);
    }
    var pad = Math.max(0.5, (max - min) * 0.1);
    if (!scaled) {
      flowLo = min - pad;
      flowHi = max + pad;
      scaled = true;
    } else {
      var ease = 1 - Math.exp(-(dt || 0) * 2);
      flowLo += (min - pad - flowLo) * ease;
      flowHi += (max + pad - flowHi) * ease;
    }
    var top = h * 0.06;
    var bottom = h * 0.94;
    var span = Math.max(0.0001, flowHi - flowLo);
    var limit = w * reveal;
    // Faded at both ends like the prints, and lighter than them.
    var band = Math.min(56, w * 0.08) / w;
    var grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, "rgba(26,26,26,0)");
    grad.addColorStop(band, "rgba(26,26,26,0.2)");
    grad.addColorStop(1 - band, "rgba(26,26,26,0.2)");
    grad.addColorStop(1, "rgba(26,26,26,0)");
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1;
    ctx.beginPath();
    var started = false;
    for (var k = 0; k < prints.length; k++) {
      var fx = prints[k].x;
      if (fx > limit) {
        break;
      }
      var fy = top + ((flowHi - prints[k].flow) / span) * (bottom - top);
      if (!started) {
        ctx.moveTo(fx, fy);
        started = true;
      } else {
        ctx.lineTo(fx, fy);
      }
    }
    ctx.stroke();
    ctx.lineWidth = 1;
  }

  function drawSignals(w, mid, reach, head) {
    // Large print: a ring pings out from its head, twice.
    for (var r = 0; r < pings.length; r++) {
      var ping = pings[r];
      var p = byId(ping.id);
      if (!p) {
        continue;
      }
      var tip = mid - p.side * p.size * reach;
      var cy = p.side > 0 ? tip - (head + 2) / 2 : tip + (head + 2) / 2;
      var fade = edge(p.x, w);
      for (var ring = 0; ring < 2; ring++) {
        var t = (ping.age - ring * 0.35) / 1.5;
        if (t <= 0 || t >= 1) {
          continue;
        }
        var radius = 4 + easeOutExpo(t) * 20;
        ctx.strokeStyle = "rgba(26,26,26," + (0.45 * (1 - t) * fade).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(p.x, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Four on one side in a row: corner brackets around the run.
    for (var s = 0; s < streaks.length; s++) {
      var streak = streaks[s];
      var first = byId(streak.ids[0]);
      var lastP = byId(streak.ids[streak.ids.length - 1]);
      if (!first || !lastP) {
        continue;
      }
      var longest = 0;
      for (var k = 0; k < streak.ids.length; k++) {
        var m = byId(streak.ids[k]);
        if (m) {
          longest = Math.max(longest, m.size);
        }
      }
      var life = streak.age / 2.4;
      var appear = easeOutExpo(Math.min(1, streak.age / 0.35));
      var alpha = (1 - smooth(0.55, 1, life)) * edge((first.x + lastP.x) / 2, w) * 0.7;
      if (alpha <= 0) {
        continue;
      }
      var inset = (1 - appear) * 8;
      var left = first.x - 8 + inset;
      var right = lastP.x + 8 - inset;
      var outer = mid - streak.side * (longest * reach + head + 8 - inset);
      var inner = mid + streak.side * (6 - inset * 0.5);
      var upper = Math.min(outer, inner);
      var lower = Math.max(outer, inner);
      var tick = 6;
      ctx.strokeStyle = "rgba(26,26,26," + alpha.toFixed(3) + ")";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(left, upper + tick);
      ctx.lineTo(left, upper);
      ctx.lineTo(left + tick, upper);
      ctx.moveTo(right - tick, upper);
      ctx.lineTo(right, upper);
      ctx.lineTo(right, upper + tick);
      ctx.moveTo(right, lower - tick);
      ctx.lineTo(right, lower);
      ctx.lineTo(right - tick, lower);
      ctx.moveTo(left + tick, lower);
      ctx.lineTo(left, lower);
      ctx.lineTo(left, lower - tick);
      ctx.stroke();
      ctx.lineWidth = 1;

      // A small square on the outer edge marks the side.
      ctx.fillStyle = "rgba(26,26,26," + alpha.toFixed(3) + ")";
      var sq = streak.side > 0 ? upper - 5 : lower + 2;
      ctx.fillRect(Math.round((left + right) / 2) - 1, Math.round(sq), 3, 3);
    }
  }

  function spawn(w) {
    var p = makePrint(entry(w));
    prints.push(p);

    if (p.whale && pings.length < 3) {
      pings.push({ id: p.id, age: 0 });
    }

    if (prints.length > 1 && prints[prints.length - 2].side === p.side) {
      run += 1;
    } else {
      run = 1;
    }
    if (run === 4 && streaks.length < 2) {
      var ids = [];
      for (var i = prints.length - 4; i < prints.length; i++) {
        ids.push(prints[i].id);
      }
      streaks.push({ ids: ids, side: p.side, age: 0 });
    }
  }

  function step(dt, w) {
    for (var i = 0; i < prints.length; i++) {
      prints[i].x -= dt * SPEED;
      prints[i].age += dt;
    }
    while (prints.length && prints[0].x < -10) {
      prints.shift();
    }

    spawnWait -= dt;
    while (spawnWait <= 0) {
      spawn(w);
      spawnWait += gapNext() / SPEED;
    }

    for (var r = pings.length - 1; r >= 0; r--) {
      pings[r].age += dt;
      if (pings[r].age > 2) {
        pings.splice(r, 1);
      }
    }
    for (var s = streaks.length - 1; s >= 0; s--) {
      streaks[s].age += dt;
      if (streaks[s].age > 2.4) {
        streaks.splice(s, 1);
      }
    }
  }

  function frame(now) {
    if (!running) {
      return;
    }
    if (!last) {
      last = now;
    }
    if (!born) {
      born = now;
    }
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock = (now - born) / 1000;
    if (!intro) {
      step(dt, canvas.getBoundingClientRect().width);
    } else {
      for (var i = 0; i < prints.length; i++) {
        prints[i].age = 1;
      }
    }
    draw(dt);
    raf = window.requestAnimationFrame(frame);
  }

  function start() {
    if (running || reduce || document.hidden || !visible) {
      return;
    }
    running = true;
    last = 0;
    raf = window.requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    window.cancelAnimationFrame(raf);
  }

  function still() {
    intro = false;
    seedTape(canvas.getBoundingClientRect().width);
    for (var i = 0; i < prints.length; i++) {
      prints[i].age = 1;
    }
    draw(0);
  }

  function applyMotion() {
    reduce = motion.matches;
    if (reduce) {
      stop();
      still();
      return;
    }
    start();
  }

  if ("IntersectionObserver" in window) {
    var watcher = new IntersectionObserver(
      function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) {
          start();
        } else {
          stop();
        }
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    watcher.observe(canvas);
  } else {
    visible = true;
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stop();
    } else {
      start();
    }
  });

  window.addEventListener("resize", function () {
    if (reduce || !running) {
      draw(0);
    }
  });

  if (motion.addEventListener) {
    motion.addEventListener("change", applyMotion);
  }

  if (reduce) {
    still();
  }
  applyMotion();
})();
