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
      var pt = pitchToScreen(p.x, p.y);
      F.player(ctx, pt.x, pt.y, {
        name: p.name, number: p.num, shirt: S.palette.teal,
        shorts: '#20303a', skin: S.palette.skin[1], scale: 0.9 + p.y * 0.25
      });
    });
    S.match.HOME.forEach(function (p) {
      if (p.name === 'ASH') return; // the hero is drawn large, on his own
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

  function drawHero() {
    var F = S.figures;
    if (state.shot === 'full') {
      // Cup lift: ASH centre-frame, cup high, teammates cheering around him.
      var cx = 430, cy = 640;
      F.heroStrike(ctx, cx, cy, { shout: true });
      F.cup(ctx, cx + 58, cy - 236, 1.05);
      S.match.HOME.forEach(function (p, i) {
        if (p.name === 'ASH') return;
        var pt = pitchToScreen(0.30 + i * 0.08, 0.62);
        F.player(ctx, pt.x, pt.y, {
          name: p.name, number: p.num, shirt: S.palette.gold,
          shorts: '#232c4e', skin: S.palette.skin[i % 2], scale: 1.05
        });
      });
      return;
    }
    if (state.shot === 'power') {
      // ASH mid-strike at the right, smaller than the diving keeper: the
      // keeper is the big foreground figure of this shot.
      F.heroStrike(ctx, 905, 600, { shout: true });
      return;
    }
    if (state.shot === 'goal') {
      F.heroStrike(ctx, 985, 585, { shout: true });
      return;
    }
    // Kickoff: the hero strikes, proportionate, right of centre, clear of
    // the middle of the pitch so the game fills the frame.
    F.heroStrike(ctx, 1005, 600, { shout: false });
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
      F.shotArc(ctx, state.arc.p0, state.arc.p1, state.arc.p2, state.arc.p3);
      F.keeperDive(ctx, 1090, 470, 1.35);
    }
    drawPlayers();
    drawHero();
    drawBall();
    if (state.shot === 'goal') {
      // Replay inset: the goal again, small, top-right of the pitch.
      Hd.panel(ctx, 892, 330, 330, 132, 12);
      ctx.fillStyle = '#2c6e2f'; ctx.fillRect(904, 342, 306, 84);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.strokeRect(904, 342, 306, 84);
      ctx.beginPath(); ctx.arc(1057, 384, 22, 0, Math.PI * 2); ctx.stroke();
      F.ball(ctx, 1170, 372, 8);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Verdana, sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('REPLAY · 21′ — ASH, TOP CORNER', 904, 448);
    }
    if (state.confetti) Wd.drawConfetti(ctx, W, H, 21, state.shot === 'full' ? 320 : 260);
    if (state.rain) Wd.drawRain(ctx, W, H, 68);
    // HUD, always on top.
    Hd.scoreboard(ctx, state);
    Hd.chantBar(ctx, state);
    Hd.decisionPanel(ctx, state);
    Hd.radar(ctx, state);
    Hd.sponsorStrip(ctx);
    Hd.playerCard(ctx, state);
    Hd.possession(ctx, state);
    Hd.bottomCrowd(ctx, W);
    // Shot headlines and captions.
    if (state.shot === 'kickoff') {
      Hd.panel(ctx, 130, 150, 420, 108, 12);
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = S.palette.goldText; ctx.font = 'bold 34px Georgia, serif';
      ctx.fillText('EVERY GOAL DOUBLES', 152, 184);
      ctx.fillText('THE CHANT.', 152, 220);
      ctx.fillStyle = S.palette.cream; ctx.font = 'italic 15px Georgia, serif';
      ctx.fillText('Three goals, and all 24,800 sing his name.', 152, 246);
      Hd.caption(ctx, 'Kick off under the lanterns — ASH has the ball, the quay is already singing.');
    }
    if (state.shot === 'goal') {
      Hd.headline(ctx, 640, 240, 'GOAL 21′!', 'ASH again — the chant doubles to 6,200');
      Hd.caption(ctx, '21′ — ASH curls it into the top corner and the whole quay stands up.');
    }
    if (state.shot === 'power') {
      Hd.headline(ctx, 560, 240, 'POWER SHOT!', 'ASH again — 68′ · the chant doubles to 12,400');
      Hd.telemetryChip(ctx, 820, 300, 'RISING CURLER · 112 KM/H · +22° RISE · CURL +18°');
      Hd.caption(ctx, '68′ — the power shot was ready, REN flew, and the ball still found the top corner.');
    }
    if (state.shot === 'full') {
      Hd.headline(ctx, 470, 180, 'CHAMPIONS!', 'SALTQUAY 3 — 1 BREAKWATER · THE CUP IS OURS');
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
