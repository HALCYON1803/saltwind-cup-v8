// world.js — the harbour at dusk, painted layer by layer: clean sky, a sun
// that is a light source, a skyline with lit windows, a tiered stadium bowl,
// then the pitch with mow stripes, wear and scuffed chalk. No players here.
(function () {
  'use strict';
  var P = window.SALT.palette, R = window.SALT.mulberry, shade = window.SALT.shade;

  // --- sky: three clean bands, horizon haze, a few slow clouds only ---
  function drawSky(ctx, W) {
    var g = ctx.createLinearGradient(0, 0, 0, 235);
    g.addColorStop(0, P.skyTop); g.addColorStop(0.55, P.skyMid);
    g.addColorStop(0.85, P.skyLow); g.addColorStop(1, P.horizon);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 235);
    // Haze band hugging the horizon so the sun sits IN the air, not on it.
    ctx.fillStyle = P.haze; ctx.fillRect(0, 185, W, 50);
    // Two thin clouds, far apart; the sky stays clean.
    ctx.fillStyle = 'rgba(255,200,160,0.20)';
    ctx.beginPath(); ctx.ellipse(880, 62, 120, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(1020, 96, 84, 8, 0, 0, Math.PI * 2); ctx.fill();
    // Birds, five strokes.
    ctx.strokeStyle = 'rgba(20,10,40,0.7)'; ctx.lineWidth = 2;
    [[560, 70], [610, 52], [1010, 150], [1060, 132], [430, 110]].forEach(function (b) {
      ctx.beginPath();
      ctx.moveTo(b[0] - 9, b[1]); ctx.quadraticCurveTo(b[0] - 3, b[1] - 6, b[0], b[1]);
      ctx.quadraticCurveTo(b[0] + 3, b[1] - 6, b[0] + 9, b[1]); ctx.stroke();
    });
  }

  // --- the sun: hot core, wide radial glow, a haze halo around it ---
  function drawSun(ctx, x, y) {
    var glow = ctx.createRadialGradient(x, y, 8, x, y, 190);
    glow.addColorStop(0, 'rgba(255,220,120,0.85)');
    glow.addColorStop(0.35, P.sunGlow);
    glow.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, 190, 0, Math.PI * 2); ctx.fill();
    var core = ctx.createRadialGradient(x - 8, y - 8, 2, x, y, 46);
    core.addColorStop(0, '#fffbe8'); core.addColorStop(0.6, P.sunCore);
    core.addColorStop(1, P.sunMid);
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(x, y, 46, 0, Math.PI * 2); ctx.fill();
    // Sunlight spills across the water-side haze.
    ctx.fillStyle = 'rgba(255,190,110,0.10)';
    ctx.beginPath(); ctx.ellipse(x, 218, 260, 16, 0, 0, Math.PI * 2); ctx.fill();
  }

  // --- skyline: two depths of harbour buildings, windows lit warm ---
  function drawSkyline(ctx, W) {
    var rnd = R(20261207);
    var x, w, h;
    // Far row, softer.
    ctx.fillStyle = P.skylineFar;
    x = -10;
    while (x < W) {
      w = 60 + rnd() * 90; h = 26 + rnd() * 34;
      ctx.fillRect(x, 196 - h, w, h + 12);
      if (rnd() < 0.5) { ctx.fillRect(x + w * 0.3, 196 - h - 14, 4, 14); }
      x += w + 8 + rnd() * 30;
    }
    // Near row: the quay — warehouses, a ferry funnel, two cranes, flags.
    ctx.fillStyle = P.skyline;
    var blocks = [[40, 74, 52], [150, 110, 66], [300, 86, 44], [430, 130, 74],
      [620, 96, 58], [760, 118, 68], [920, 88, 50], [1060, 140, 78], [1220, 90, 56]];
    blocks.forEach(function (b) {
      ctx.fillRect(b[0], 214 - b[2], b[1], b[2] + 10);
      ctx.fillRect(b[0] + b[1] * 0.42, 214 - b[2] - 12, 5, 12); // chimney / mast
    });
    // Lit windows: warm, sparse, a harbour that is inhabited.
    var wrnd = R(77);
    blocks.forEach(function (b) {
      var cols = Math.floor(b[1] / 16), rows = Math.floor(b[2] / 16);
      for (var c = 0; c < cols; c++) for (var r = 0; r < rows; r++) {
        if (wrnd() < 0.42) {
          ctx.fillStyle = wrnd() < 0.8 ? P.windowLit : P.windowDim;
          ctx.fillRect(b[0] + 6 + c * 16, 214 - b[2] + 7 + r * 16, 7, 9);
        }
      }
    });
    // Two dock cranes, thin and tall, with a lit cab each.
    [[250, 150], [990, 168]].forEach(function (c) {
      ctx.strokeStyle = P.skyline; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(c[0], 216); ctx.lineTo(c[0], c[1]); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(c[0], c[1] + 6); ctx.lineTo(c[0] + 64, c[1] + 22); ctx.stroke();
      ctx.fillStyle = P.windowLit; ctx.fillRect(c[0] - 4, c[1] + 2, 10, 8);
    });
    // Flags on the quay roofline.
    ctx.strokeStyle = '#0d0718'; ctx.lineWidth = 2;
    [[520, 138], [700, 152], [1140, 132]].forEach(function (f) {
      ctx.beginPath(); ctx.moveTo(f[0], 214); ctx.lineTo(f[0], f[1]); ctx.stroke();
      ctx.fillStyle = P.gold; ctx.fillRect(f[0], f[1], 16, 10);
    });
  }

  // --- stadium bowl: three tiers receding, crowd denser and larger near ---
  function drawStands(ctx, W) {
    var tiers = [
      { y0: 224, y1: 248, dot: 2.1, n: 260, bg: P.tierFar },
      { y0: 248, y1: 274, dot: 2.8, n: 330, bg: P.tierMid },
      { y0: 274, y1: 302, dot: 3.6, n: 380, bg: P.tierNear }
    ];
    tiers.forEach(function (t, ti) {
      ctx.fillStyle = t.bg; ctx.fillRect(0, t.y0, W, t.y1 - t.y0);
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.fillRect(0, t.y1 - 2, W, 2);
      var rnd = R(900 + ti * 131);
      for (var i = 0; i < t.n; i++) {
        var x = rnd() * W, y = t.y0 + 4 + rnd() * (t.y1 - t.y0 - 8);
        ctx.fillStyle = P.crowd[Math.floor(rnd() * P.crowd.length)];
        ctx.beginPath(); ctx.arc(x, y, t.dot * (0.7 + rnd() * 0.6), 0, Math.PI * 2); ctx.fill();
      }
    });
    // Side wedges: the bowl wraps round at both ends.
    ctx.fillStyle = P.tierMid;
    ctx.beginPath(); ctx.moveTo(0, 224); ctx.lineTo(58, 224); ctx.lineTo(0, 302); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(W, 224); ctx.lineTo(W - 58, 224); ctx.lineTo(W, 302); ctx.closePath(); ctx.fill();
    // Floodlight cones from the corners: the dusk has lamps on.
    [[90, 224], [1190, 224]].forEach(function (f) {
      var g = ctx.createLinearGradient(f[0], f[1], f[0] + (f[0] < 640 ? 160 : -160), 330);
      g.addColorStop(0, 'rgba(255,240,190,0.20)'); g.addColorStop(1, 'rgba(255,240,190,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(f[0], f[1]);
      ctx.lineTo(f[0] + (f[0] < 640 ? 210 : -210), 330);
      ctx.lineTo(f[0] + (f[0] < 640 ? 120 : -120), 330); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff6dd';
      ctx.beginPath(); ctx.arc(f[0], f[1], 5, 0, Math.PI * 2); ctx.fill();
    });
  }

  // --- the pitch: trapezoid in perspective, mow stripes, wear, grain ---
  function pitchGeom() {
    return { topY: 306, botY: 692, topL: 150, topR: 1130, botL: 42, botR: 1238 };
  }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function edgeAt(g, t) { // left/right x of the pitch at fraction t down
    return { l: lerp(g.topL, g.botL, t), r: lerp(g.topR, g.botR, t), y: lerp(g.topY, g.botY, t) };
  }

  function drawPitch(ctx) {
    var g = pitchGeom();
    // Mow stripes follow the perspective: horizontal bands, alternating.
    var bands = 9;
    for (var i = 0; i < bands; i++) {
      var t0 = i / bands, t1 = (i + 1) / bands;
      var e0 = edgeAt(g, t0), e1 = edgeAt(g, t1);
      ctx.fillStyle = i % 2 === 0 ? P.pitchA : P.pitchB;
      ctx.beginPath();
      ctx.moveTo(e0.l, e0.y); ctx.lineTo(e0.r, e0.y);
      ctx.lineTo(e1.r, e1.y); ctx.lineTo(e1.l, e1.y); ctx.closePath(); ctx.fill();
    }
    // Wear patches: the game is played here — soft brown-green scuffs.
    var rnd = R(4242);
    for (var k = 0; k < 26; k++) {
      var t = 0.08 + rnd() * 0.85, e = edgeAt(g, t);
      var x = e.l + rnd() * (e.r - e.l), y = e.y;
      ctx.fillStyle = P.pitchWear;
      ctx.beginPath(); ctx.ellipse(x, y, 26 + rnd() * 54, 8 + rnd() * 14, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Grain: a thousand faint speckles so no band is a flat fill.
    for (var s = 0; s < 900; s++) {
      var tt = rnd() * 0.95, ee = edgeAt(g, tt);
      ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,40,0,0.07)';
      ctx.fillRect(ee.l + rnd() * (ee.r - ee.l), ee.y + rnd() * 8, 2, 2);
    }
    // Chalk, scuffed: lines drawn twice — crisp, then a soft worn pass.
    // The halfway line gets one more pass (a halo under its core) because
    // a plain 3 px line vanishes at small sizes; the halo is
    // chalk-coloured, so it still reads as paint on grass.
    ctx.strokeStyle = P.chalk; ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    var mid = edgeAt(g, 0.5);
    // Outer boundary.
    ctx.beginPath();
    ctx.moveTo(g.topL, g.topY); ctx.lineTo(g.topR, g.topY);
    ctx.lineTo(g.botR, g.botY); ctx.lineTo(g.botL, g.botY); ctx.closePath(); ctx.stroke();
    // Halfway line and centre circle. The halfway line runs ACROSS the
    // pitch — from the far touchline (top edge) to the near touchline
    // (bottom edge), through the centre spot — NOT along the length of
    // the pitch. There is no chalk line running goal-to-goal in football.
    // It leans a touch, like a broadcast camera a step off the halfway
    // line, and it pivots exactly on the centre spot, so it still passes
    // through the middle of the centre circle. Players are drawn over it
    // later, so it passes behind them. It gets a soft halo underlay plus
    // a 4 px chalk core, so it reads at any size.
    var halfSlant = 12;
    var halfTopX = (g.topL + g.topR) / 2 - halfSlant;
    var halfBotX = (g.botL + g.botR) / 2 + halfSlant;
    ctx.strokeStyle = 'rgba(244,248,238,0.28)'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(halfTopX, g.topY); ctx.lineTo(halfBotX, g.botY); ctx.stroke();
    ctx.strokeStyle = P.chalk; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(halfTopX, g.topY); ctx.lineTo(halfBotX, g.botY); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(640, mid.y, 92, 30, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = P.chalk;
    ctx.beginPath(); ctx.arc(640, mid.y, 4, 0, Math.PI * 2); ctx.fill();
    // Penalty boxes, both ends, in perspective: each box reaches from its
    // goal line toward the centre (fracX) and spans the mouth (fracY 0.34–0.66).
    drawBox(ctx, g, 'left', 0.30, 0.16); drawBox(ctx, g, 'right', 0.30, 0.16);
    drawBox(ctx, g, 'left', 0.15, 0.09); drawBox(ctx, g, 'right', 0.15, 0.09);
    // Scuff pass over the chalk: a few short pale smudges straddling the
    // halfway line — wear where boots cross it, not litter.
    var srnd = R(99);
    ctx.strokeStyle = 'rgba(244,248,238,0.30)'; ctx.lineWidth = 4;
    for (var j = 0; j < 12; j++) {
      var st = 0.06 + srnd() * 0.88;
      var lineX = lerp(halfTopX, halfBotX, st);
      var sx = lineX + (srnd() - 0.5) * 56;
      var sy = lerp(g.topY, g.botY, st);
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 8 + srnd() * 12, sy + (srnd() - 0.5) * 4); ctx.stroke();
    }
  }
  function drawBox(ctx, g, side, depth, half) {
    // A box at one end of the pitch: from the goal line (fracX 0 or 1)
    // `depth` toward the centre, spanning fracY 0.5 ± half across the mouth.
    var x0 = side === 'left' ? 0.015 : 0.985;
    var x1 = side === 'left' ? 0.015 + depth : 0.985 - depth;
    function at(fracX, fracY) {
      var e = edgeAt(g, fracY);
      return { x: lerp(e.l, e.r, fracX), y: e.y };
    }
    var p1 = at(x0, 0.5 - half), p2 = at(x1, 0.5 - half);
    var p3 = at(x1, 0.5 + half), p4 = at(x0, 0.5 + half);
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y);
    ctx.closePath(); ctx.stroke();
  }

  // --- goals: white frames with net mesh, in perspective at both ends ---
  function drawGoals(ctx) {
    drawGoal(ctx, 96, 470, 1);   // left, Saltquay attacks right
    drawGoal(ctx, 1184, 470, -1);
  }
  function drawGoal(ctx, cx, cy, dir) {
    var w = 26, h = 118;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
    ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
    // Net: thin diagonal mesh inside the frame.
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1;
    for (var i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(cx - w / 2, cy + i * 16); ctx.lineTo(cx + w / 2, cy + i * 16 - dir * 10); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(cx - dir * w / 2, cy - h / 2); ctx.lineTo(cx - dir * (w / 2 + 22), cy - h / 2 + 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - dir * w / 2, cy + h / 2); ctx.lineTo(cx - dir * (w / 2 + 22), cy + h / 2 - 14); ctx.stroke();
  }

  // --- rain: diagonal streaks over the whole frame, denser at the edges ---
  function drawRain(ctx, W, H, seed) {
    var rnd = R(seed);
    ctx.strokeStyle = 'rgba(210,225,255,0.35)'; ctx.lineWidth = 1.4;
    for (var i = 0; i < 150; i++) {
      var x = rnd() * W, y = rnd() * H, len = 12 + rnd() * 14;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + len); ctx.stroke();
    }
  }

  // --- confetti at its peak: many pieces, mid-air, over the pitch ---
  function drawConfetti(ctx, W, H, seed, count) {
    var rnd = R(seed);
    for (var i = 0; i < count; i++) {
      var x = 60 + rnd() * (W - 120), y = 60 + rnd() * (H - 260);
      var c = P.confetti[Math.floor(rnd() * P.confetti.length)];
      ctx.save();
      ctx.translate(x, y); ctx.rotate(rnd() * Math.PI);
      ctx.fillStyle = c; ctx.globalAlpha = 0.65 + rnd() * 0.35;
      ctx.fillRect(-4, -2, 8, 4);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  window.SALT.world = {
    drawSky: drawSky, drawSun: drawSun, drawSkyline: drawSkyline,
    drawStands: drawStands, drawPitch: drawPitch, drawGoals: drawGoals,
    drawRain: drawRain, drawConfetti: drawConfetti, pitchGeom: pitchGeom, edgeAt: edgeAt
  };
})();
