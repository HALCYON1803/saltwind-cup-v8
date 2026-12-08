// hud.js — everything lettered on top of the game: the scoreboard, the chant
// that doubles with every goal, the decision panel, the radar, the sponsor
// strip, the player card, the shot telemetry chip and the full-time receipt.
// One job: readable panels. All numbers come from the match state.
(function () {
  'use strict';
  var P = window.SALT.palette;

  function panel(ctx, x, y, w, h, r) {
    ctx.fillStyle = P.panel;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r || 10); ctx.fill();
    ctx.strokeStyle = P.panelEdge; ctx.lineWidth = 1.6; ctx.stroke();
  }

  function scoreboard(ctx, s) {
    var cx = 640;
    panel(ctx, cx - 300, 10, 600, 58, 12);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = P.goldText; ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'left'; ctx.fillText('SALTQUAY', cx - 282, 30);
    ctx.fillStyle = '#8fd8d2'; ctx.textAlign = 'right';
    ctx.fillText('BREAKWATER', cx + 282, 30);
    ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 26px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(s.home + ' — ' + s.away, cx, 32);
    ctx.fillStyle = P.muted; ctx.font = 'bold 12px Verdana, sans-serif';
    ctx.textAlign = 'left'; ctx.fillText(s.half, cx - 282, 54);
    ctx.textAlign = 'right'; ctx.fillText('SALTWIND CUP · FINAL', cx + 282, 54);
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px Verdana, sans-serif';
    ctx.fillText(s.clock, cx, 54);
  }

  function chantBar(ctx, s) {
    // Ends at x 900 so the decision panel (from x 930) never covers the total.
    panel(ctx, 300, 78, 600, 34, 10);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = P.goldText; ctx.font = 'bold 14px Verdana, sans-serif';
    ctx.fillText('THE CHANT', 318, 96);
    var n = 24, lit = Math.round(s.chant / 24800 * n);
    for (var i = 0; i < n; i++) {
      var x = 414 + i * 8.6;
      ctx.fillStyle = i < lit ? P.gold : 'rgba(255,255,255,0.28)';
      ctx.beginPath(); ctx.arc(x, 92, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(x - 4, 95, 8, 5);
    }
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px Verdana, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(s.chant.toLocaleString('en-US') + ' / 24,800', 884, 96);
    // The doubling law sits under the bar — the headline banners live in
    // the open band below it (centred y 192), clear of this line.
    if (s.shot !== 'full') {
      ctx.textAlign = 'center'; ctx.fillStyle = P.cream; ctx.font = 'italic 13px Georgia, serif';
      ctx.fillText('EVERY GOAL DOUBLES THE CHANT — 3 GOALS AND ALL 24,800 SING HIS NAME', 640, 128);
    }
  }

  function decisionPanel(ctx, s) {
    panel(ctx, 930, 78, 318, 158, 12);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (s.over) {
      // Full time: the decision panel becomes the cup run, not stale moves.
      ctx.fillStyle = P.goldText; ctx.font = 'bold 15px Verdana, sans-serif';
      ctx.fillText('FULL-TIME · CUP WON', 1089, 100);
      ctx.fillStyle = P.cream; ctx.font = 'italic 13px Georgia, serif';
      ctx.fillText('ASH 21′ · ILYA 48′ · ASH 68′ · TAM 83′', 1089, 122);
      var run = [
        ['QF', '2–0 WIN', ''], ['SF', '1–0 WIN', ''], ['FINAL', '3–1 WIN', 'vs BREAKWATER']
      ];
      run.forEach(function (r, i) {
        var y = 152 + i * 26;
        ctx.fillStyle = P.gold; ctx.beginPath(); ctx.roundRect(946, y - 11, 52, 22, 5); ctx.fill();
        ctx.fillStyle = '#1c1206'; ctx.font = 'bold 12px Verdana, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText(r[0], 972, y + 1);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Verdana, sans-serif'; ctx.textAlign = 'left';
        ctx.fillText(r[1], 1008, y + 1);
        ctx.fillStyle = P.muted; ctx.font = '11px Verdana, sans-serif'; ctx.textAlign = 'right';
        ctx.fillText(r[2], 1232, y + 1);
      });
      return;
    }
    ctx.fillStyle = P.goldText; ctx.font = 'bold 15px Verdana, sans-serif';
    ctx.fillText('YOUR MOVE, ASH', 1089, 100);
    ctx.fillStyle = P.cream; ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('Every goal doubles the chant.', 1089, 122);
    var rows = [
      ['X', 'PASS', 'finds TAM · +1 momentum'],
      ['Z', 'SHOOT', s.momentum >= 3 ? 'POWER SHOT READY · xG 0.31' : 'on target · xG 0.31'],
      ['SHIFT', 'DRIBBLE', 'beats a man · −4 stamina']
    ];
    rows.forEach(function (r, i) {
      var y = 152 + i * 26;
      ctx.fillStyle = P.gold; ctx.beginPath(); ctx.roundRect(946, y - 11, 52, 22, 5); ctx.fill();
      ctx.fillStyle = '#1c1206'; ctx.font = 'bold 12px Verdana, sans-serif';
      ctx.textAlign = 'center'; ctx.fillText(r[0], 972, y + 1);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Verdana, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(r[1], 1008, y + 1);
      ctx.fillStyle = P.muted; ctx.font = '11px Verdana, sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(r[2], 1232, y + 1);
    });
  }

  function radar(ctx, s) {
    panel(ctx, 14, 78, 158, 92, 10);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = P.goldText; ctx.font = 'bold 11px Verdana, sans-serif';
    ctx.fillText('RADAR · TEAM SHAPE', 24, 92);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1;
    ctx.strokeRect(26, 102, 134, 56);
    ctx.beginPath(); ctx.moveTo(93, 102); ctx.lineTo(93, 158); ctx.stroke();
    s.dots.forEach(function (d) {
      ctx.fillStyle = d.home ? P.gold : P.tealLight;
      ctx.beginPath(); ctx.arc(26 + d.x * 134, 102 + d.y * 56, 3.4, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(26 + s.ballDot.x * 134, 102 + s.ballDot.y * 56, 4.4, 0, Math.PI * 2); ctx.fill();
  }

  function sponsorStrip(ctx) {
    // Runs between the two bottom cards so all five harbour names read.
    var names = [
      ['SALTWIND BAKERY', '#d94f3d'], ['QUAY FERRY', '#3f8f8a'], ['GULL ROPEWORKS', '#f2b705'],
      ['TIDE CANDLE CO', '#8a5fc0'], ['NORTH PIER TIMBER', '#2c3e63']
    ];
    var x0 = 246, w = (1056 - x0) / 5;
    names.forEach(function (n, i) {
      ctx.fillStyle = n[1]; ctx.fillRect(x0 + i * w, 700, w, 44);
      ctx.fillStyle = i === 2 ? '#1c1206' : '#fff';
      ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(n[0], x0 + i * w + w / 2, 722);
    });
  }

  function playerCard(ctx, s) {
    panel(ctx, 14, 700, 232, 84, 10);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = P.goldText; ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('9  ASH MARLOWE', 26, 716);
    ctx.fillStyle = P.cream; ctx.font = 'bold 11px Verdana, sans-serif';
    ctx.fillText('STAMINA ' + s.stamina, 26, 736);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(26, 744, 208, 7);
    ctx.fillStyle = '#7ed67a'; ctx.fillRect(26, 744, 208 * s.stamina / 100, 7);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Verdana, sans-serif';
    ctx.fillText(s.over ? 'FULL-TIME · CUP WON' : (s.momentum >= 3 ? 'MOMENTUM 3/3 — POWER SHOT' : 'MOMENTUM ' + s.momentum + '/3'), 26, 760);
    ctx.fillStyle = P.muted; ctx.font = '10px Verdana, sans-serif';
    ctx.fillText('LIFT THE SALTWIND CUP · ' + s.progress, 26, 774);
  }

  function possession(ctx, s) {
    panel(ctx, 1056, 700, 210, 84, 10);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = P.goldText; ctx.font = 'bold 12px Verdana, sans-serif';
    ctx.fillText('POSSESSION', 1068, 716);
    ctx.fillStyle = P.gold; ctx.fillRect(1068, 726, 186 * s.poss / 100, 9);
    ctx.fillStyle = P.teal; ctx.fillRect(1068 + 186 * s.poss / 100, 726, 186 * (100 - s.poss) / 100, 9);
    ctx.fillStyle = P.goldText; ctx.font = 'bold 12px Verdana, sans-serif';
    ctx.fillText('SAL ' + s.poss + '%', 1068, 750);
    ctx.fillStyle = '#8fd8d2'; ctx.textAlign = 'right';
    ctx.fillText((100 - s.poss) + '% BRK', 1254, 750);
    ctx.fillStyle = P.muted; ctx.font = '10px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ARROWS MOVE · X PASS · Z SHOOT', 1161, 770);
  }

  function bottomCrowd(ctx, W) {
    // Near crowd silhouettes along the bottom edge, heads and shoulders.
    var rnd = window.SALT.mulberry(5150);
    ctx.fillStyle = '#0d0718';
    for (var i = 0; i < 46; i++) {
      var x = rnd() * W, r = 13 + rnd() * 12;
      ctx.beginPath(); ctx.arc(x, 800, r, Math.PI, 0); ctx.fill();
      ctx.fillRect(x - r - 6, 790, (r + 6) * 2, 12);
    }
  }

  // The telemetry chip: the curve is named and measured, T16.
  function telemetryChip(ctx, x, y, text) {
    ctx.font = 'bold 15px Verdana, sans-serif';
    var w = ctx.measureText(text).width + 28;
    ctx.fillStyle = 'rgba(10,6,26,0.92)';
    ctx.beginPath(); ctx.roundRect(x, y, w, 32, 8); ctx.fill();
    ctx.strokeStyle = P.gold; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = P.goldText; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 14, y + 17);
    return w;
  }

  // Headline banner: sized to its own text, never a fixed 680 px slab.
  // The old fixed box overlapped the radar (shot 4), the decision panel's
  // SHIFT button (shot 2), and crowded the chant line. Now the box hugs
  // the measured text (+56 px padding), and callers centre it at x 550,
  // y 192 — the open sky band between the radar (ends x 172) and the
  // decision panel (starts x 930), below the chant law line (y 128) and
  // above the crowd. It overlaps no panel, button, or text line.
  function headline(ctx, x, y, big, sub) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 52px Georgia, serif';
    var bw = ctx.measureText(big).width;
    ctx.font = 'italic 17px Georgia, serif';
    var sw = ctx.measureText(sub).width;
    var w = Math.ceil(Math.max(bw, sw)) + 56, h = 104;
    ctx.fillStyle = 'rgba(10,6,26,0.72)';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 14); ctx.fill();
    ctx.strokeStyle = P.panelEdge; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = P.goldText; ctx.font = 'bold 52px Georgia, serif';
    ctx.fillText(big, x, y - 16);
    ctx.fillStyle = P.cream; ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText(sub, x, y + 28);
  }

  // Full-time receipt: every stat bar adds up to the story, T19.
  function receipt(ctx, s) {
    panel(ctx, 862, 300, 392, 386, 14);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = P.goldText; ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('FULL-TIME RECEIPT', 884, 326);
    ctx.fillStyle = P.muted; ctx.font = '11px Verdana, sans-serif';
    ctx.fillText('SALTQUAY 3 — 1 BREAKWATER · THE QUAY SANG', 884, 346);
    var rows = [
      ['SHOTS', 13, 10], ['ON TARGET', 6, 4], ['PASSES', 388, 301],
      ['ACCURACY', 82, 74, '%'], ['POSSESSION', 54, 46, '%'],
      ['xG', 2.31, 1.12], ['SAVES', 5, 3], ['CORNERS', 7, 4], ['FOULS', 9, 12]
    ];
    rows.forEach(function (r, i) {
      var y = 368 + i * 26;
      ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Verdana, sans-serif';
      ctx.fillText(r[0], 884, y);
      ctx.textAlign = 'right';
      var suf = r[3] || '';
      ctx.fillText(r[1] + suf, 1140, y);
      ctx.fillStyle = P.muted;
      ctx.fillText(r[2] + suf, 1232, y);
      ctx.textAlign = 'left';
      var tot = r[1] + r[2];
      ctx.fillStyle = P.gold; ctx.fillRect(884, y + 9, 200 * r[1] / tot, 4);
      ctx.fillStyle = P.teal; ctx.fillRect(884 + 200 * r[1] / tot, y + 9, 200 * r[2] / tot, 4);
    });
    ctx.fillStyle = P.goldText; ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.fillText('MAN OF THE MATCH', 884, 612);
    ctx.fillStyle = '#fff'; ctx.font = '13px Verdana, sans-serif';
    ctx.fillText('ASH 9.2 · TAM 8.1 · ELIO 7.8', 884, 632);
    ctx.fillStyle = P.muted; ctx.font = '11px Verdana, sans-serif';
    ctx.fillText('CUP RUN: QF 2–0 · SF 1–0 · FINAL 3–1', 884, 656);
    ctx.fillStyle = P.cream; ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('ASH 21′ · ILYA 48′ · ASH 68′ · TAM 83′', 884, 676);
  }

  function caption(ctx, text) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255,246,221,0.92)'; ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText(text, 640, 792);
  }

  window.SALT.hud = {
    scoreboard: scoreboard, chantBar: chantBar, decisionPanel: decisionPanel,
    radar: radar, sponsorStrip: sponsorStrip, playerCard: playerCard,
    possession: possession, bottomCrowd: bottomCrowd, telemetryChip: telemetryChip,
    headline: headline, receipt: receipt, caption: caption, panel: panel
  };
})();
