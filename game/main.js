// main.js — the renderer. It paints the harbour layer by layer (the user's
// recipe: pitch, players, ball, curved shot, HUD, results table) and freezes
// each screenshot at its climactic moment. One job: compose a frame.
(function () {
  'use strict';
  var S = window.SALT;
  var canvas = document.getElementById('pitch');
  var ctx = canvas.getContext('2d');
  var W = 1280, H = 800;

  var params = new URLSearchParams(location.search);
  var shotName = params.get('shot') || 'kickoff';
  var state = S.match.freshState();
  S.match.stage(state, shotName);
  var keys = {};
  S.match.bindInput(state, keys);

  // Pitch fractions to screen pixels, using the same trapezoid as world.js.
  function pitchToScreen(fx, fy) {
    var g = S.world.pitchGeom();
    var t = fy;
    var l = g.topL + (g.botL - g.topL) * t, r = g.topR + (g.botR - g.topR) * t;
    return { x: l + (r - l) * fx, y: g.topY + (g.botY - g.topY) * t };
  }

  function drawPlayers() {
    var F = S.figures;
    // Away first (further up the pitch reads behind), then home.
    S.match.AWAY.forEach(function (p) {
      if (p.gk && state.shot === 'power') return; // REN dives large instead
      // At full time the beaten team walks off along the far touchline,
      // clear of the cup-lift huddle.
      var py = state.shot === 'full' ? p.y * 0.45 : p.y;
      var pt = pitchToScreen(p.x, py);
      F.player(ctx, pt.x, pt.y, {
        name: p.name, number: p.num, shirt: S.palette.teal,
        shorts: '#20303a', skin: S.palette.skin[1], scale: 0.9 + p.y * 0.25
      });
    });
    S.match.HOME.forEach(function (p) {
      if (p.name === 'ASH') return; // the hero is drawn at pitch scale, on his own
      if (state.shot === 'full') return; // the home team is in the cup-lift huddle, not spread out
      var pt = pitchToScreen(p.x, p.y);
      var isGk = !!p.gk;
      F.player(ctx, pt.x, pt.y, {
        name: p.name, number: p.num,
        shirt: isGk ? S.palette.red : S.palette.gold,
        shorts: isGk ? '#1c2440' : '#232c4e',
        skin: p.name === 'BRYN' ? S.palette.skin[2] : S.palette.skin[0],
        scale: 0.9 + p.y * 0.25
      });
    });
  }

  // ASH at pitch scale: the hero functions draw a 200 px figure in local
  // space, but on the pitch he must read as a player, not a giant — 90 px
  // in shots 1/2/4 (about 1.6x a midfielder at the same depth), 110 px as
  // the shooter in shot 3, where the diving keeper stays the bigger mass.
  // Scale around his feet, so he stays planted where the staging puts him.
  function scaleHero(fn, x, y, s, opt) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y);
    fn(ctx, x, y, opt);
    ctx.restore();
  }

  function drawHero() {
    var F = S.figures;
    if (state.shot === 'full') {
      // Cup lift: ASH centre-frame, LIFTING the cup with both hands —
      // heroLift draws the raised arms, the cup, and the gripping hands
      // as one figure, so the cup is held, never floating and never a hat.
      // Teammates cheering in a row to his right — clear of his head and
      // of the receipt panel. At pitch scale (90 px) he is the biggest
      // player in the huddle, not a giant over it.
      var cx = 430, cy = 640;
      scaleHero(F.heroLift, cx, cy, 0.45);
      var mates = ['HALDANE', 'BRYN', 'ELIO', 'TAM'];
      mates.forEach(function (name, i) {
        var p = S.match.HOME.filter(function (q) { return q.name === name; })[0];
        var pt = pitchToScreen(0.40 + i * 0.06, 0.66);
        F.player(ctx, pt.x, pt.y, {
          name: p.name, number: p.num, shirt: p.gk ? S.palette.red : S.palette.gold,
          shorts: '#232c4e', skin: S.palette.skin[i % 2], scale: 1.05
        });
      });
      return;
    }
    if (state.shot === 'power') {
      // ASH mid-strike at the right, at pitch scale (110 px) — clearly
      // smaller than before, and the diving keeper stays the big
      // foreground figure of this shot.
      scaleHero(F.heroStrike, 905, 600, 0.55, { shout: true });
      return;
    }
    if (state.shot === 'goal') {
      scaleHero(F.heroStrike, 985, 585, 0.45, { shout: true });
      return;
    }
    // Kickoff: the hero strikes, at pitch scale (90 px), right of centre,
    // clear of the middle of the pitch so the game fills the frame.
    scaleHero(F.heroStrike, 1005, 600, 0.45, { shout: false });
  }

  function drawBall() {
    var F = S.figures;
    var b = state.ball;
    if (state.shot === 'power') {
      // Ball mid-flight on the bend, keeper mid-dive below it.
      F.ball(ctx, b.x, b.y - b.z, 13);
      return;
    }
    if (state.shot === 'goal') {
      F.ball(ctx, b.x, b.y, 12); // in the net, top corner
      return;
    }
    if (state.shot === 'full') {
      F.ball(ctx, b.x, b.y, 11); // resting by the cup-lift huddle
      return;
    }
    F.ball(ctx, b.x, b.y, 12); // at ASH's boot
  }

  function frame() {
    var Wd = S.world, Hd = S.hud, F = S.figures;
    ctx.clearRect(0, 0, W, H);
    // Layers, in order: sky, sun, skyline, stands, pitch, goals.
    Wd.drawSky(ctx, W);
    Wd.drawSun(ctx, 285, 130);
    Wd.drawSkyline(ctx, W);
    Wd.drawStands(ctx, W);
    Wd.drawPitch(ctx);
    Wd.drawGoals(ctx);
    // Shot lanes: the pass lane on kickoff, the shot lane on the power shot.
    if (state.shot === 'kickoff') {
      var a = pitchToScreen(0.72, 0.42), t = pitchToScreen(0.58, 0.62);
      F.laneLine(ctx, a.x, a.y + 6, t.x, t.y + 4, 'rgba(255,233,138,0.8)');
    }
    if (state.shot === 'power' && state.arc) {
      // The arc is drawn late, in front of the keeper: the trail is in the
      // air between camera and goal, so it must read over the dive, not
      // hide behind it.
      F.keeperDive(ctx, 1090, 470, 1.35);
    }
    drawPlayers();
    drawHero();
    if (state.shot === 'power' && state.arc) {
      F.shotArc(ctx, state.arc.p0, state.arc.p1, state.arc.p2, state.arc.p3);
    }
    drawBall();
    if (state.shot === 'goal') {
      // Replay inset: the goal again, small, top-LEFT of the pitch so it
      // never hides the hero celebrating on the right.
      Hd.panel(ctx, 60, 330, 330, 132, 12);
      ctx.fillStyle = '#2c6e2f'; ctx.fillRect(72, 342, 306, 84);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.strokeRect(72, 342, 306, 84);
      ctx.beginPath(); ctx.arc(225, 384, 22, 0, Math.PI * 2); ctx.stroke();
      F.ball(ctx, 338, 372, 8);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Verdana, sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('REPLAY · 21′ — ASH, TOP CORNER', 72, 448);
    }
    if (state.confetti) Wd.drawConfetti(ctx, W, H, 21, state.shot === 'full' ? 320 : 260);
    if (state.rain) Wd.drawRain(ctx, W, H, 68);
    // HUD, always on top — but the near crowd first, so its silhouettes
    // never cover the bottom cards' last line.
    Hd.scoreboard(ctx, state);
    Hd.chantBar(ctx, state);
    Hd.decisionPanel(ctx, state);
    Hd.radar(ctx, state);
    Hd.sponsorStrip(ctx);
    Hd.bottomCrowd(ctx, W);
    Hd.playerCard(ctx, state);
    Hd.possession(ctx, state);
    // Shot headlines and captions.
    if (state.shot === 'kickoff') {
      // The law panel lives in the open sky band (x 340–760, y 140–248),
      // centred like the other headlines — the old spot (x 130) overlapped
      // the radar's corner, and the new spot clears the radar, the chant
      // bar, the decision panel, and the chant law line (y 128).
      Hd.panel(ctx, 340, 140, 420, 108, 12);
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = S.palette.goldText; ctx.font = 'bold 34px Georgia, serif';
      ctx.fillText('EVERY GOAL DOUBLES', 362, 174);
      ctx.fillText('THE CHANT.', 362, 210);
      ctx.fillStyle = S.palette.cream; ctx.font = 'italic 15px Georgia, serif';
      ctx.fillText('Three goals, and all 24,800 sing his name.', 362, 236);
      Hd.caption(ctx, 'Kick off under the lanterns — ASH has the ball, the quay is already singing.');
    }
    if (state.shot === 'goal') {
      Hd.headline(ctx, 550, 192, 'GOAL 21′!', 'ASH again — the chant doubles to 6,200');
      Hd.caption(ctx, '21′ — ASH curls it into the top corner and the whole quay stands up.');
    }
    if (state.shot === 'power') {
      Hd.headline(ctx, 550, 192, 'POWER SHOT!', 'ASH again — 68′ · the chant doubles to 12,400');
      Hd.telemetryChip(ctx, 820, 300, 'RISING CURLER · 112 KM/H · +22° RISE · CURL +18°');
      Hd.caption(ctx, '68′ — the power shot was ready, REN flew, and the ball still found the top corner.');
    }
    if (state.shot === 'full') {
      Hd.headline(ctx, 550, 192, 'CHAMPIONS!', 'SALTQUAY 3 — 1 BREAKWATER · THE CUP IS OURS');
      Hd.receipt(ctx, state);
      Hd.caption(ctx, 'Full-time — the chant never stopped, and all 24,800 sang his name.');
    }
  }

  var last = performance.now();
  function loop(now) {
    var dt = Math.min(50, now - last); last = now;
    if (state.shot === 'kickoff') S.match.tick(state, keys, dt);
    frame();
    requestAnimationFrame(loop);
  }
  frame();
  requestAnimationFrame(loop);

  window.SALTWIND = { state: state, frame: frame, stage: S.match.stage };
})();
