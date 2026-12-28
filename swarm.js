/* The swarm: one set of particles behind the whole page.
   In the hero it is the emblem, a circle of Sasirangan waves. Further down the
   same particles let go and gather into a picture for each product: candles, a
   ticker, two terminals, a memory graph.
   site.js says which scene is up; this file only draws. */
window.CODEWIZARD_SWARM = function (canvas, slots) {
  "use strict";

  var ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  if (!ctx) {
    return null;
  }

  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var phone = window.matchMedia("(max-width: 720px)");
  var COUNT = phone.matches ? 4200 : 9500;
  var LINES = 6; // wave lines on each side of the middle one
  var RING = 99; // marks a particle that belongs to the emblem's circle
  var LEAN = -0.32;
  var LEAN_COS = Math.cos(LEAN);
  var LEAN_SIN = Math.sin(LEAN);

  // Seeded, so every visit opens the same way.
  var seed = 5;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }

  function floats() {
    return new Float32Array(COUNT);
  }

  var x = floats();
  var y = floats();
  var vx = floats();
  var vy = floats();
  var toX = floats();
  var toY = floats();
  var trait = floats(); // 0..1, how eager and how large a particle is
  var jitter = floats(); // -0.5..0.5, the grain of a line
  var along = floats(); // where a particle sits on its emblem line
  var line = new Int16Array(COUNT);
  var hidden = new Uint8Array(COUNT); // off the edge, or not there yet
  var swell = floats(); // extra size, for a signal passing by
  var beforeX = floats();
  var beforeY = floats();
  var riding = false;
  var speck = 0; // particle size, when a scene sets its own
  var GRAIN = phone.matches ? 1.4 : 1.6; // particle size otherwise

  var width = 0;
  var height = 0;
  var scene = ""; // "" is nothing yet, "emblem", or a product visual
  var ink = "#000";
  var digital = false;
  var clock = 0;
  var last = 0;
  var raf = 0;
  var onScreen = true;
  var mouseX = -1e4;
  var mouseY = -1e4;

  /* Emblem ---------------------------------------------------------------- */

  var peaks = [];
  for (var p = 0; p < 22; p++) {
    peaks.push({
      line: Math.round((rnd() * 2 - 1) * (LINES - 1)),
      at: rnd(),
      speed: 0.01 + rnd() * 0.016,
      height: 0.42 + rnd() * 0.26,
      width: 0.3 + rnd() * 0.14,
    });
  }

  // Share the particles out by length, so every line is equally dense.
  (function share() {
    var chords = [];
    var total = 0;
    for (var k = -LINES; k <= LINES; k++) {
      var chord = 2 * Math.sqrt(1 - Math.pow(k / (LINES + 0.6), 2));
      chords.push(chord);
      total += chord;
    }
    var ring = Math.PI * 2 * 1.7;
    total += ring;
    for (var i = 0; i < COUNT; i++) {
      trait[i] = rnd();
      jitter[i] = rnd() - 0.5;
      var d = ((i + 0.5) / COUNT) * total;
      if (d < ring) {
        line[i] = RING;
        along[i] = d / ring;
        continue;
      }
      d -= ring;
      var c = 0;
      while (c < chords.length - 1 && d > chords[c]) {
        d -= chords[c];
        c++;
      }
      line[i] = c - LINES;
      along[i] = Math.min(1, d / chords[c]);
    }
  })();

  // Neighbouring lines share their swell, so they nest instead of crossing.
  function wave(k, u, gap, reach) {
    var h =
      Math.sin(u / (gap * 1.55) + k * 0.42 + clock * 0.5) * gap * 0.16 +
      Math.sin(u / (gap * 3.7) - k * 0.23 - clock * 0.3) * gap * 0.3;
    for (var m = 0; m < peaks.length; m++) {
      var peak = peaks[m];
      if (peak.line === k) {
        var centre = ((peak.at + clock * peak.speed) % 1) * 2 * reach - reach;
        var a = Math.abs(u - centre) / (peak.width * gap);
        if (a < 3) {
          h -= peak.height * gap * Math.exp(-a * a * 1.5);
        }
      }
    }
    return h;
  }

  function aimEmblem(b) {
    var R = Math.min(b.w, b.h) / 2 - 3;
    if (R < 10) {
      return;
    }
    var cx = b.x + b.w / 2;
    var cy = b.y + b.h / 2;
    var gap = R / (LINES + 0.6);
    var stride = gap * 0.42;
    var rise = gap * 0.2;
    var grain = phone.matches ? 1.6 : 2.6;

    for (var i = 0; i < COUNT; i++) {
      var k = line[i];
      if (k === RING) {
        var angle = along[i] * Math.PI * 2;
        var r = R + jitter[i] * grain * 1.6;
        toX[i] = cx + Math.cos(angle) * r;
        toY[i] = cy + Math.sin(angle) * r;
        continue;
      }
      var base = k * gap;
      var inner = Math.max(0, Math.abs(base) - gap * 0.5);
      var u = (along[i] * 2 - 1) * Math.sqrt(R * R - inner * inner);
      var h;
      if (digital) {
        // The same wave, sampled: flat steps joined by square corners.
        var cell = Math.floor(u / stride);
        var f = u / stride - cell;
        var from = Math.round(wave(k, cell * stride, gap, R) / rise) * rise;
        if (f < 0.68) {
          u = (cell + f / 0.68) * stride;
          h = from;
        } else {
          u = (cell + 1) * stride;
          var to = Math.round(wave(k, u, gap, R) / rise) * rise;
          h = from + ((to - from) * (f - 0.68)) / 0.32;
        }
      } else {
        h = wave(k, u, gap, R);
      }
      h += base + jitter[i] * grain;
      var d = Math.sqrt(u * u + h * h);
      if (d > R) {
        u *= R / d;
        h *= R / d;
      }
      toX[i] = cx + u * LEAN_COS - h * LEAN_SIN;
      toY[i] = cy + u * LEAN_SIN + h * LEAN_COS;
    }
  }

  /* Product pictures ------------------------------------------------------ */

  // Each picture is a set of strokes that keep moving. Seeded and invented: no
  // prices, tickers, names, or real data.

  // Hand the particles out over strokes by weight. Neighbours are spread over
  // the swarm, so it does not travel in ranks.
  function deal(strokes) {
    var total = 0;
    strokes.forEach(function (s) {
      total += s.weight;
    });
    var stroke = new Int16Array(COUNT);
    var part = floats();
    var s = 0;
    var passed = 0;
    for (var i = 0; i < COUNT; i++) {
      var d = ((i + 0.5) / COUNT) * total;
      while (s < strokes.length - 1 && passed + strokes[s].weight < d) {
        passed += strokes[s].weight;
        s++;
      }
      var who = (i * 7919) % COUNT;
      stroke[who] = s;
      part[who] = strokes[s].weight ? Math.min(1, (d - passed) / strokes[s].weight) : 0;
    }
    return { strokes: strokes, stroke: stroke, part: part };
  }

  function ease(v) {
    var c = Math.max(0, Math.min(1, v));
    return c * c * (3 - 2 * c);
  }

  // Candles: rising ones hollow, falling ones solid. The tape slides left and
  // the newest candle forms at the right edge.
  var CANDLES = 26;
  var CANDLES_SHOWN = 16;
  var candles = (function () {
    seed = 11;
    var moves = [];
    var drift = 0;
    var i;
    for (i = 0; i < CANDLES; i++) {
      moves.push((rnd() - 0.5) * 0.3);
      drift += moves[i] / CANDLES;
    }
    // Remove the drift, so the last candle leads back into the first.
    var closes = [0];
    for (i = 0; i < CANDLES; i++) {
      closes.push(closes[i] + moves[i] - drift);
    }
    var low = Math.min.apply(null, closes);
    var high = Math.max.apply(null, closes);
    function level(v) {
      return 0.84 - ((v - low) / (high - low)) * 0.68;
    }
    var strokes = [];
    function add(candle, open, x1, y1, x2, y2, density) {
      var dx = x2 - x1;
      var dy = y2 - y1;
      strokes.push({ candle: candle, open: open, x1: x1, y1: y1, x2: x2, y2: y2, weight: Math.max(0.004, Math.sqrt(dx * dx + dy * dy)) * density });
    }
    for (i = 0; i < CANDLES; i++) {
      var open = level(closes[i]);
      var close = level(closes[i + 1]);
      add(i, open, 0, Math.min(open, close) - rnd() * 0.08, 0, Math.max(open, close) + rnd() * 0.08, 1);
      if (close <= open) {
        add(i, open, -0.013, open, -0.013, close, 2);
        add(i, open, 0.013, open, 0.013, close, 2);
        add(i, open, -0.013, open, 0.013, open, 2);
        add(i, open, -0.013, close, 0.013, close, 2);
      } else {
        for (var j = -3; j <= 3; j++) {
          add(i, open, j * 0.0043, open, j * 0.0043, close, 1.6);
        }
      }
    }
    return deal(strokes);
  })();

  function aimCandles(b) {
    var pitch = b.w / CANDLES_SHOWN;
    var length = CANDLES * pitch;
    var half = b.w * 0.014;
    for (var i = 0; i < COUNT; i++) {
      var s = candles.strokes[candles.stroke[i]];
      var part = candles.part[i];
      var run = ((((s.candle + 0.5) * pitch - clock * pitch * 0.45) % length) + length) % length;
      var formed = (b.w - half - run) / pitch;
      var level = s.y1 + (s.y2 - s.y1) * part;
      if (formed < 1) {
        // Still trading: it stretches out from its open, and wavers.
        var reach = ease(formed) + Math.sin(clock * 4 + s.candle) * 0.14 * (1 - formed);
        level = s.open + (level - s.open) * Math.max(0.03, reach);
      }
      toX[i] = b.x + run + (s.x1 + (s.x2 - s.x1) * part) * b.w + jitter[i] * 1.3;
      toY[i] = b.y + level * b.h + (trait[i] - 0.5) * 1.3;
      hidden[i] = run < half || formed < 0 ? 1 : 0;
    }
  }

  // Two terminals. A message is typed on one side, crosses in pieces, and
  // settles into the same words on the other. Your own words are solid.
  var MESSAGES = 10; // one more than fits, so the oldest can leave
  var TURN = 3.2; // seconds a message takes
  var PANE = 0.4; // width of a terminal
  var room = (function () {
    seed = 25;
    var strokes = [];
    function add(message, side, from, x1, y1, x2, y2, density) {
      strokes.push({
        message: message,
        side: side,
        from: from,
        x1: x1,
        y1: y1,
        x2: x2,
        y2: y2,
        weight: (Math.abs(x2 - x1) + Math.abs(y2 - y1)) * density,
      });
    }
    [0, 0.6].forEach(function (left, side) {
      [[left, 0.03, 1, 1], [left + PANE, 0.03, -1, 1], [left, 0.97, 1, -1], [left + PANE, 0.97, -1, -1]].forEach(function (c) {
        add(-1, side, 0, c[0], c[1], c[0] + 0.03 * c[2], c[1], 2);
        add(-1, side, 0, c[0], c[1], c[0], c[1] + 0.05 * c[3], 2);
      });
    });
    var senders = [0, 1, 0, 0, 1, 0, 1, 1, 0, 1];
    for (var m = 0; m < MESSAGES; m++) {
      var from = senders[m];
      var at = 0.04;
      var end = 0.2 + rnd() * 0.14;
      while (at < end) {
        var word = 0.03 + rnd() * 0.05;
        for (var side = 0; side < 2; side++) {
          if (side === from) {
            for (var j = 0; j < 4; j++) {
              add(m, side, from, at, j * 0.008, at + word, j * 0.008, 1.6);
            }
          } else {
            add(m, side, from, at, 0, at + word, 0, 1.6);
            add(m, side, from, at, 0.026, at + word, 0.026, 1.6);
            add(m, side, from, at, 0, at, 0.026, 1.6);
            add(m, side, from, at + word, 0, at + word, 0.026, 1.6);
          }
        }
        at += word + 0.014;
      }
    }
    return deal(strokes);
  })();

  function aimRoom(b) {
    var turn = Math.floor(clock / TURN);
    var f = clock / TURN - turn;
    var lift = 1 - ease(f / 0.16);
    for (var i = 0; i < COUNT; i++) {
      var s = room.strokes[room.stroke[i]];
      var part = room.part[i];
      var px = s.x1 + (s.x2 - s.x1) * part;
      var py = s.y1 + (s.y2 - s.y1) * part;
      var gone = 0;
      if (s.message >= 0) {
        var age = (((turn - s.message) % MESSAGES) + MESSAGES) % MESSAGES;
        var home = s.side * 0.6;
        py += 0.87 - (age - (age > 0 ? lift : 0)) * 0.092;
        if (age === MESSAGES - 1) {
          gone = 1;
        } else if (age === 0) {
          if (s.side === s.from) {
            // Typed from the left.
            gone = px > 0.04 + ((f - 0.1) / 0.3) * 0.36 ? 1 : 0;
          } else {
            // Crossing: each piece leaves on its own beat and strays on the way.
            var go = ease((f - 0.42 - trait[i] * 0.16) / 0.3);
            gone = go <= 0 ? 1 : 0;
            home = s.from * 0.6 + (s.side - s.from) * 0.6 * go;
            py -= Math.sin(go * Math.PI) * (0.08 + (jitter[i] + 0.5) * 0.5);
          }
        }
        px += home;
      }
      toX[i] = b.x + px * b.w + jitter[i] * 1.3;
      toY[i] = b.y + py * b.h + (trait[i] - 0.5) * 1.3;
      hidden[i] = gone;
    }
  }

  // Memories around their topics. Everything drifts a little, and every few
  // seconds a recall runs out from one topic along the links.
  var TOPICS = 5;
  var RECALL = 3.6;
  var memory = (function () {
    seed = 32;
    var nodes = [];
    var strokes = [];
    var i;
    var j;
    function link(from, to, density) {
      var dx = nodes[to].x - nodes[from].x;
      var dy = nodes[to].y - nodes[from].y;
      strokes.push({ from: from, to: to, weight: Math.sqrt(dx * dx + dy * dy) * density });
    }
    function side(node, x1, y1, x2, y2, density) {
      var dx = x2 - x1;
      var dy = y2 - y1;
      strokes.push({ node: node, x1: x1, y1: y1, x2: x2, y2: y2, weight: Math.sqrt(dx * dx + dy * dy) * density });
    }
    for (i = 0; i < TOPICS; i++) {
      nodes.push({ x: 0.1 + i * 0.2, y: i % 2 ? 0.62 : 0.36, topic: i, hop: 0 });
    }
    for (i = 0; i < TOPICS; i++) {
      for (j = 0; j < 5; j++) {
        var angle = j * 1.257 + i + rnd() * 0.5;
        nodes.push({ x: nodes[i].x + Math.cos(angle) * 0.09, y: nodes[i].y + Math.sin(angle) * 0.27, topic: i, hop: 1 });
        link(i, nodes.length - 1, 0.55);
      }
    }
    for (i = 1; i < TOPICS; i++) {
      link(i - 1, i, 0.4);
    }
    nodes.forEach(function (n, k) {
      var r = n.hop ? 0.011 : 0.024;
      if (!n.hop || k % 3 === 0) {
        for (j = 0; j < 6; j++) {
          var a = (j * Math.PI) / 3;
          var c = ((j + 1) * Math.PI) / 3;
          side(k, Math.cos(a) * r, Math.sin(a) * r * 1.35, Math.cos(c) * r, Math.sin(c) * r * 1.35, 2.6);
        }
      } else {
        for (j = -3; j <= 3; j++) {
          side(k, -r * 0.8, j * r * 0.36, r * 0.8, j * r * 0.36, 2);
        }
      }
    });
    var dealt = deal(strokes);
    dealt.nodes = nodes;
    return dealt;
  })();

  function aimMemory(b) {
    var start = (Math.floor(clock / RECALL) * 2 + 2) % TOPICS;
    var front = (clock % RECALL) * 1.9 - 0.6; // links per second
    var nodes = memory.nodes;
    var i;
    for (i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      n.px = b.x + n.x * b.w + Math.sin(clock * 0.7 + i * 1.9) * b.w * 0.009;
      n.py = b.y + n.y * b.h + Math.cos(clock * 0.6 + i * 2.7) * b.h * 0.016;
      n.away = Math.abs(n.topic - start) + n.hop;
      var late = (front - n.away) / 0.42;
      n.swell = 1 + 0.75 * Math.exp(-late * late);
    }
    for (i = 0; i < COUNT; i++) {
      var s = memory.strokes[memory.stroke[i]];
      var part = memory.part[i];
      if (s.node === undefined) {
        var from = nodes[s.from];
        var to = nodes[s.to];
        toX[i] = from.px + (to.px - from.px) * part + jitter[i] * 1.3;
        toY[i] = from.py + (to.py - from.py) * part + (trait[i] - 0.5) * 1.3;
        var gap = (front - (from.away + (to.away - from.away) * part)) / 0.16;
        swell[i] = gap > -3 && gap < 3 ? 2.6 * Math.exp(-gap * gap) : 0;
      } else {
        var at = nodes[s.node];
        toX[i] = at.px + (s.x1 + (s.x2 - s.x1) * part) * b.w * at.swell + jitter[i] * 1.3;
        toY[i] = at.py + (s.y1 + (s.y2 - s.y1) * part) * b.h * at.swell + (trait[i] - 0.5) * 1.3;
        swell[i] = at.swell - 1;
      }
    }
  }

  /* Ticker --------------------------------------------------------------- */

  // A trading-floor board: rows of lamps, running left. The codes and prices
  // are invented, so it never reads as market data.
  var LAMPS = {
    A: "01110 10001 10001 11111 10001 10001 10001",
    C: "01110 10001 10000 10000 10000 10001 01110",
    D: "11110 10001 10001 10001 10001 10001 11110",
    E: "11111 10000 10000 11110 10000 10000 11111",
    G: "01110 10001 10000 10111 10001 10001 01110",
    H: "10001 10001 10001 11111 10001 10001 10001",
    I: "01110 00100 00100 00100 00100 00100 01110",
    K: "10001 10010 10100 11000 10100 10010 10001",
    L: "10000 10000 10000 10000 10000 10000 11111",
    M: "10001 11011 10101 10101 10001 10001 10001",
    N: "10001 11001 10101 10101 10011 10001 10001",
    P: "11110 10001 10001 11110 10000 10000 10000",
    R: "11110 10001 10001 11110 10100 10010 10001",
    S: "01111 10000 10000 01110 00001 00001 11110",
    T: "11111 00100 00100 00100 00100 00100 00100",
    U: "10001 10001 10001 10001 10001 10001 01110",
    W: "10001 10001 10001 10101 10101 11011 10001",
    X: "10001 10001 01010 00100 01010 10001 10001",
    Y: "10001 10001 01010 00100 00100 00100 00100",
    Z: "11111 00001 00010 00100 01000 10000 11111",
    0: "01110 10001 10011 10101 11001 10001 01110",
    1: "00100 01100 00100 00100 00100 00100 01110",
    2: "01110 10001 00001 00110 01000 10000 11111",
    3: "11110 00001 00001 01110 00001 00001 11110",
    4: "00010 00110 01010 10010 11111 00010 00010",
    5: "11111 10000 11110 00001 00001 10001 01110",
    6: "01110 10000 10000 11110 10001 10001 01110",
    7: "11111 00001 00010 00100 01000 01000 01000",
    8: "01110 10001 10001 01110 10001 10001 01110",
    9: "01110 10001 10001 01111 00001 00001 01110",
    "+": "00000 00000 00100 01110 11111 00000 00000", // up
    "-": "00000 00000 11111 01110 00100 00000 00000", // down
  };
  var BOARD = [
    ["CWZD 1250 +25", "KNYT 4870 -30"],
    ["SSRG 735 -5", "CDWZ 9125 +75"],
    ["MAKP 2460 +40", "MYNA 318 +2"], // a small secret, asked for by the owner
    ["KRWN 6050 -50", "GRSX 1545 +15"],
  ];
  var ROW_LAMPS = 7;
  var ROW_GAP = 4;

  var ticker = (function () {
    var rows = phone.matches ? BOARD.slice(0, 3) : BOARD;
    var lamps = [];
    var lengths = rows.map(function (quotes, row) {
      var col = 0;
      quotes.forEach(function (quote) {
        for (var c = 0; c < quote.length; c++) {
          var glyph = LAMPS[quote.charAt(c)];
          if (!glyph) {
            col += 3; // a space
            continue;
          }
          glyph.split(" ").forEach(function (bits, down) {
            for (var b = 0; b < 5; b++) {
              if (bits.charAt(b) === "1") {
                lamps.push([row, col + b, down]);
              }
            }
          });
          col += 6;
        }
        col += 9;
      });
      return col;
    });
    // Several particles fill one lamp, in a small grid.
    var perLamp = Math.max(1, Math.floor(COUNT / lamps.length));
    var side = Math.max(1, Math.floor(Math.sqrt(perLamp)));
    var lamp = new Int16Array(COUNT);
    var inX = floats();
    var inY = floats();
    for (var i = 0; i < COUNT; i++) {
      var who = (i * 7919) % COUNT;
      var slot = Math.floor(i / lamps.length);
      lamp[who] = i % lamps.length;
      inX[who] = (slot % side) / side;
      inY[who] = (Math.floor(slot / side) % side) / side;
    }
    return { side: side, rows: rows.length, lengths: lengths, lamps: lamps, lamp: lamp, inX: inX, inY: inY };
  })();

  function aimTicker(b) {
    var tall = ticker.rows * ROW_LAMPS + (ticker.rows - 1) * ROW_GAP;
    var pitch = Math.min(b.w / (phone.matches ? 54 : 76), b.h / tall);
    var top = b.y + (b.h - tall * pitch) / 2;
    var lit = pitch * 0.76;
    speck = lit / ticker.side; // big enough to fill the lamp
    for (var i = 0; i < COUNT; i++) {
      var lamp = ticker.lamps[ticker.lamp[i]];
      var row = lamp[0];
      var length = ticker.lengths[row] * pitch;
      // Rows run at slightly different speeds, like separate boards.
      var run = lamp[1] * pitch - clock * (30 + (row % 2) * 12 + row * 3) + row * 23 * pitch;
      run = ((run % length) + length) % length;
      toX[i] = b.x + run + ticker.inX[i] * lit;
      toY[i] = top + (row * (ROW_LAMPS + ROW_GAP) + lamp[2]) * pitch + ticker.inY[i] * lit;
      hidden[i] = run > b.w - pitch ? 1 : 0;
    }
  }

  /* Haruan --------------------------------------------------------------- */

  // The emblem's waves are named after the teeth of the haruan, a snakehead
  // fish. Woken, the emblem lets go and becomes two of them. The one in pixels,
  // the AI, keeps to the circle. The one in smooth lines, the human, swims once
  // around the page and comes back to it.
  // Lengths are in emblem radii: x from nose to tail, y across the body.
  var FISH_LONG = 2.5;
  var FISH_SIZE = 0.68;
  var FISH_PATH = 0.72; // radius of the circle they swim
  var FISH_PIXEL = 0.04;
  var FISH_LAP = (Math.PI * 2) / 1.25; // seconds
  var FISH_TRIP = FISH_LAP * 3; // so they meet on opposite sides again
  var awake = false;
  var woke = 0;
  var route = null;
  var fish = (function () {
    var shape = [[0, 0], [0.015, 0.07], [0.05, 0.13], [0.12, 0.175], [0.24, 0.19], [0.42, 0.175], [0.6, 0.135], [0.76, 0.075], [0.84, 0.055], [0.9, 0.12], [0.95, 0.15], [0.985, 0.11], [1, 0]];
    var strokes = [];
    function add(x1, y1, x2, y2, density, thick) {
      var dx = (x2 - x1) * FISH_LONG;
      var dy = y2 - y1;
      strokes.push({ x1: x1 * FISH_LONG, y1: y1, x2: x2 * FISH_LONG, y2: y2, thick: thick, weight: Math.sqrt(dx * dx + dy * dy) * density });
    }
    function girth(s) {
      var k = 1;
      while (shape[k][0] < s) {
        k++;
      }
      var a = shape[k - 1];
      var b = shape[k];
      return a[1] + ((b[1] - a[1]) * (s - a[0])) / (b[0] - a[0]);
    }
    // Round the outline off: a curve through the points, mirrored at both ends.
    var outline = [];
    for (var n = 0; n < shape.length - 1; n++) {
      var p1 = shape[n];
      var p2 = shape[n + 1];
      var p0 = n ? shape[n - 1] : [p2[0], -p2[1]];
      var p3 = shape[n + 2] || [p1[0], -p1[1]];
      for (var q = 0; q < 6; q++) {
        var h = q / 6;
        outline.push([0, 1].map(function (d) {
          return p1[d] + (h * (p2[d] - p0[d] + h * (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d] + h * (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d])))) / 2;
        }));
      }
    }
    outline.push([1, 0]);
    [-1, 1].forEach(function (side) {
      for (var k = 1; k < outline.length; k++) {
        add(outline[k - 1][0], outline[k - 1][1] * side, outline[k][0], outline[k][1] * side, 1.2, 0.012);
      }
      add(0.075, 0.085 * side, 0.095, 0.085 * side, 5, 0.04); // eye
      add(0.2, 0.19 * side, 0.29, 0.32 * side, 1, 0.012); // fin
      add(0.29, 0.32 * side, 0.3, 0.19 * side, 1, 0.012);
      for (var c = 0; c < 9; c++) {
        // The teeth: chevrons down the back.
        var s = 0.32 + c * 0.052;
        add(s, 0, s + 0.035, girth(s + 0.035) * 0.8 * side, 2.4, 0.026);
      }
      add(0.86, 0.02 * side, 0.965, 0.09 * side, 1, 0.01); // tail
    });
    add(0.86, 0, 0.975, 0, 1, 0.01);

    // The same fish on a grid: solid, with its eyes and chevrons left open.
    var cells = [];
    var most = Math.round(FISH_LONG / FISH_PIXEL);
    for (var cx = 0; cx <= most; cx++) {
      var at = Math.min(1, (cx * FISH_PIXEL) / FISH_LONG);
      var half = girth(at || 0.004);
      var fin = at > 0.2 && at < 0.3 ? half + (at - 0.2) * 1.3 : half;
      for (var cy = -9; cy <= 9; cy++) {
        var off = Math.abs(cy);
        var eye = (cx === 6 || cx === 7) && off === 2;
        var tooth = at > 0.32 && at < 0.8 && (cx - off) % 4 === 0 && (off + 1) * FISH_PIXEL < half;
        if (off * FISH_PIXEL <= fin && !eye && !tooth) {
          cells.push([cx, cy]);
        }
      }
    }
    var dealt = deal(strokes);
    dealt.cells = cells;
    dealt.side = Math.max(1, Math.floor(Math.sqrt(COUNT / 2 / cells.length)));
    return dealt;
  })();

  // A closed way around the words, through the circle, as evenly spaced points
  // measured from the middle of the emblem.
  function plotRoute(b, R) {
    var w = slots.words.getBoundingClientRect();
    var top = canvas.getBoundingClientRect().top;
    var midX = b.x + b.w / 2;
    var midY = b.y + b.h / 2;
    var room = R * FISH_SIZE * 0.32;
    var left = Math.max(room * 0.7, w.left - room);
    var right = Math.min(width - room * 0.7, w.right + room);
    var above = Math.max(room, w.top - top - room);
    var below = Math.min(height - room * 0.7, w.bottom - top + room);
    var tall = below - above;
    var bend = Math.min(room * 1.6, tall * 0.25);
    function ring(degrees) {
      var a = (degrees * Math.PI) / 180;
      return [midX + Math.cos(a) * FISH_PATH * R, midY + Math.sin(a) * FISH_PATH * R];
    }
    var stops;
    if (b.y + b.h <= w.top - top + 1) {
      // A phone: the emblem is above the words.
      stops = [ring(0), ring(-45), ring(-90), ring(-135), ring(-180), [left, above + tall * 0.3], [left, above + tall * 0.6], [left, below - bend], [left + bend, below], [(left + right) / 2, below], [right - bend, below], [right, below - bend], [right, above + tall * 0.5], [right, above + tall * 0.2]];
    } else {
      stops = [ring(0), ring(-45), ring(-90), [w.right, above], [(w.left + w.right) / 2, above], [left + bend, above], [left, above + bend], [left, above + tall / 2], [left, below - bend], [left + bend, below], [(w.left + w.right) / 2, below], [w.right, below], ring(90), ring(45)];
    }
    // A centripetal curve through the stops, so it never loops at a corner.
    var fine = [];
    var many = stops.length;
    function mix(p, q, from, to, u) {
      var k = (u - from) / (to - from);
      return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    }
    stops.forEach(function (p1, n) {
      var p0 = stops[(n + many - 1) % many];
      var p2 = stops[(n + 1) % many];
      var p3 = stops[(n + 2) % many];
      function knot(p, q) {
        return Math.sqrt(Math.max(1, Math.sqrt(Math.pow(q[0] - p[0], 2) + Math.pow(q[1] - p[1], 2))));
      }
      var u1 = knot(p0, p1);
      var u2 = u1 + knot(p1, p2);
      var u3 = u2 + knot(p2, p3);
      for (var q = 0; q < 40; q++) {
        var u = u1 + ((u2 - u1) * q) / 40;
        var a2 = mix(p1, p2, u1, u2, u);
        fine.push(mix(mix(mix(p0, p1, 0, u1, u), a2, 0, u2, u), mix(a2, mix(p2, p3, u2, u3, u), u1, u3, u), u1, u2, u));
      }
    });
    fine.push(fine[0]);
    var gone = [0];
    for (var i = 1; i < fine.length; i++) {
      gone.push(gone[i - 1] + Math.sqrt(Math.pow(fine[i][0] - fine[i - 1][0], 2) + Math.pow(fine[i][1] - fine[i - 1][1], 2)));
    }
    var length = gone[gone.length - 1];
    var count = Math.max(8, Math.round(length / 4));
    var points = [];
    for (var j = 0, k = 1; j < count; j++) {
      var d = (j / count) * length;
      while (gone[k] < d) {
        k++;
      }
      var p = mix(fine[k - 1], fine[k], gone[k - 1], gone[k], d);
      points.push([p[0] - midX, p[1] - midY]);
    }
    return { points: points, length: length };
  }

  function aimFish(b) {
    var R = Math.min(b.w, b.h) / 2 - 3;
    var scale = R * FISH_SIZE;
    var midX = b.x + b.w / 2;
    var midY = b.y + b.h / 2;
    route = route || plotRoute(b, R);
    var points = route.points;
    var many = points.length;
    var swum = ((clock - woke) / FISH_TRIP) * many;
    var lit = (FISH_PIXEL * 0.9 * scale) / fish.side;
    for (var i = 0; i < COUNT; i++) {
      var back;
      var across;
      var tail;
      if (i % 2) {
        // The one in pixels, on the circle.
        var slot = (i - 1) / 2;
        var cell = fish.cells[slot % fish.cells.length];
        var sub = Math.floor(slot / fish.cells.length) % (fish.side * fish.side);
        tail = (cell[0] * FISH_PIXEL) / FISH_LONG;
        back = (cell[0] - 0.45 + ((sub % fish.side) + 0.5) * (0.9 / fish.side)) * FISH_PIXEL;
        across = (cell[1] - 0.45 + (Math.floor(sub / fish.side) + 0.5) * (0.9 / fish.side)) * FISH_PIXEL;
        var turn = Math.PI + (back * FISH_SIZE) / FISH_PATH - ((clock - woke) / FISH_LAP) * Math.PI * 2;
        var reach = FISH_PATH * R + (across + sway(cell[0] * FISH_PIXEL, tail, 2)) * scale;
        toX[i] = midX + Math.cos(turn) * reach;
        toY[i] = midY + Math.sin(turn) * reach;
        swell[i] = lit * 1.12 - (trait[i] > 0.86 ? GRAIN + 0.7 : GRAIN);
        continue;
      }
      var s = fish.strokes[fish.stroke[i]];
      var part = fish.part[i];
      back = s.x1 + (s.x2 - s.x1) * part + jitter[i] * s.thick;
      across = s.y1 + (s.y2 - s.y1) * part + (trait[i] - 0.5) * s.thick;
      tail = back / FISH_LONG;
      // The body follows the way the head went.
      var spot = (((swum - (back * scale * many) / route.length) % many) + many) % many;
      var k = Math.floor(spot);
      var here = points[k % many];
      var next = points[(k + 1) % many];
      var dx = next[0] - here[0];
      var dy = next[1] - here[1];
      var long = Math.sqrt(dx * dx + dy * dy) || 1;
      var aside = ((across + sway(back, tail, 0)) * scale) / long;
      toX[i] = midX + here[0] + dx * (spot - k) - dy * aside;
      toY[i] = midY + here[1] + dy * (spot - k) + dx * aside;
    }
  }

  // The body swings more toward the tail.
  function sway(back, tail, phase) {
    return Math.sin(back * 3.1 - clock * 6 + phase) * (0.008 + 0.075 * tail * tail);
  }

  /* Drawing --------------------------------------------------------------- */

  var pictures = { chart: aimCandles, tape: aimTicker, chat: aimRoom, graph: aimMemory };

  function aim() {
    var b = (scene === "emblem" ? slots.emblem : slots.picture).getBoundingClientRect();
    var pad = pictures[scene] ? b.height * (phone.matches ? 0.02 : 0.1) : 0;
    // The hero, and any product without a picture of its own, get the emblem.
    (pictures[scene] || (awake ? aimFish : aimEmblem))({
      x: b.left,
      y: b.top - canvas.getBoundingClientRect().top + pad,
      w: b.width,
      h: b.height - pad * 2,
    });
  }

  function paint() {
    var small = GRAIN;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = ink;
    for (var i = 0; i < COUNT; i++) {
      if (hidden[i]) {
        continue;
      }
      var s = (speck || (trait[i] > 0.86 ? small + 0.7 : small)) + swell[i];
      ctx.fillRect(x[i] - swell[i] / 2, y[i] - swell[i] / 2, s, s);
    }
  }

  // Reduced motion: the finished picture, once, at a moment when it is complete.
  function snap() {
    if (!scene) {
      return;
    }
    clock = TURN * 0.95;
    aim();
    x.set(toX);
    y.set(toY);
    vx.fill(0);
    vy.fill(0);
    paint();
  }

  function step(dt) {
    var i;
    beforeX.set(toX);
    beforeY.set(toY);
    aim();
    if (riding) {
      // Ride along with a picture that moves or scrolls, so it stays sharp. The
      // springs below only bring particles in and answer the mouse.
      for (i = 0; i < COUNT; i++) {
        x[i] += toX[i] - beforeX[i];
        y[i] += toY[i] - beforeY[i];
      }
    }
    riding = true;

    var damp = Math.exp(-dt * 8.5);
    for (i = 0; i < COUNT; i++) {
      var ex = toX[i] - x[i];
      var ey = toY[i] - y[i];
      var pull = 28 + trait[i] * 36;
      var ax = ex * pull;
      var ay = ey * pull;
      var mx = x[i] - mouseX;
      var my = y[i] - mouseY;
      var near = mx * mx + my * my;
      if (near < 8000 && !awake) {
        var push = ((1 - near / 8000) * 2400) / (Math.sqrt(near) + 8);
        ax += mx * push;
        ay += my * push;
      }
      var far = Math.min(1, (Math.abs(ex) + Math.abs(ey)) / 200);
      if (far > 0.03) {
        // A cross-wind while a particle is on its way.
        ax += Math.sin(y[i] * 0.012 + clock * 1.7) * 900 * far;
        ay += Math.cos(x[i] * 0.011 - clock * 1.3) * 900 * far;
      }
      vx[i] = (vx[i] + ax * dt) * damp;
      vy[i] = (vy[i] + ay * dt) * damp;
      x[i] += vx[i] * dt;
      y[i] += vy[i] * dt;
    }
  }

  function frame(now) {
    raf = 0;
    var dt = Math.min(0.033, (now - (last || now)) / 1000);
    last = now;
    clock += dt;
    step(dt);
    paint();
    wake();
  }

  function wake() {
    if (!raf && scene && onScreen && !document.hidden && !motion.matches) {
      raf = window.requestAnimationFrame(frame);
    }
  }

  function stir() {
    if (motion.matches) {
      snap();
    } else {
      wake();
    }
  }

  // Let every particle fly to its new place instead of riding along.
  function reset() {
    riding = false;
    speck = 0;
    hidden.fill(0);
    swell.fill(0);
    stir();
  }

  function size() {
    var b = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = b.width;
    height = b.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    route = null;
    riding = false;
    if (scene) {
      paint();
    }
    stir();
  }

  size();
  for (var n = 0; n < COUNT; n++) {
    x[n] = trait[n] * width;
    y[n] = (jitter[n] + 0.5) * height;
  }

  if ("ResizeObserver" in window) {
    new ResizeObserver(size).observe(canvas);
  } else {
    window.addEventListener("resize", size);
  }
  window.addEventListener("scroll", stir, { passive: true });
  document.addEventListener("visibilitychange", function () {
    last = 0;
    stir();
  });
  window.addEventListener("pointermove", function (event) {
    if (event.pointerType === "mouse") {
      var b = canvas.getBoundingClientRect();
      mouseX = event.clientX - b.left;
      mouseY = event.clientY - b.top;
      stir();
    }
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", function () {
    mouseX = mouseY = -1e4;
    stir();
  });
  if (motion.addEventListener) {
    motion.addEventListener("change", stir);
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[entries.length - 1].isIntersecting;
      last = 0;
      wake();
    }).observe(canvas);
  }

  return {
    // name: "emblem", or a product's visual.
    show: function (name) {
      if (name === scene) {
        return;
      }
      scene = name;
      awake = false;
      reset();
    },
    // Wake the fish in the emblem, or let it become the emblem again.
    wake: function (isAwake) {
      var next = isAwake && scene === "emblem";
      if (next !== awake) {
        awake = next;
        woke = clock;
        route = null;
        reset();
      }
    },
    // Read the ink again after a colour change, and pick smooth or stepped waves.
    dress: function (isDigital) {
      digital = isDigital;
      riding = false;
      ink = window.getComputedStyle(canvas).color;
      if (scene) {
        paint();
      }
      stir();
    },
  };
};
