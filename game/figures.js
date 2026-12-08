// figures.js — the players, drawn with volume, not flat colour. The sun is
// low on the left, so every figure has a light side (left) and a shadow side
// (right) on shirt, legs and skin, plus a soft shadow under the feet.
//
// HEAD PROPORTION (the fix this version exists for): a chibi head is big,
// but it must never dominate the figure. The hero functions below draw a
// 200 px figure in LOCAL space with a 54 px head — about one quarter of
// his height, narrower than his shoulders (64 px) — and the small players
// are 52 px tall with a 15 px head. The caller (main.js drawHero) scales
// the hero down to pitch size — 90 px in shots 1/2/4, 110 px as the
// shooter in shot 3 — so on the pitch he reads as a player among players,
// not a giant. In the last version the hero's head was wider than his
// torso; here the head, torso and legs read as one body.
(function () {
  'use strict';
  var P = window.SALT.palette, shade = window.SALT.shade;

  function shadow(ctx, x, y, rx, ry) {
    ctx.fillStyle = 'rgba(10,20,8,0.30)';
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  }

  function face(ctx, x, y, r, skin, opts) {
    opts = opts || {};
    // Head: skin with a warm light side and a cooler shadow side.
    ctx.fillStyle = shade(skin, 1.06);
    ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2); ctx.fill();
    ctx.fillStyle = shade(skin, 0.86);
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI / 2, Math.PI * 1.5); ctx.fill();
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(x, y, r * 0.96, 0, Math.PI * 2); ctx.fill();
    // Hair: a cap over the top, swept to the side.
    ctx.fillStyle = opts.hair || '#2e1d12';
    ctx.beginPath(); ctx.arc(x, y - r * 0.18, r * 0.98, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + r * 0.28, y - r * 0.62, r * 0.55, r * 0.34, 0.35, 0, Math.PI * 2); ctx.fill();
    // Eyes: two big dark eyes with a white catch-light each, a small smile,
    // and blush — chibi, but the face fits the head.
    var er = r * 0.20;
    [-1, 1].forEach(function (s) {
      ctx.fillStyle = '#1c1210';
      ctx.beginPath(); ctx.arc(x + s * r * 0.36, y + r * 0.05, er, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x + s * r * 0.36 + er * 0.3, y - er * 0.3, er * 0.32, 0, Math.PI * 2); ctx.fill();
    });
    ctx.strokeStyle = '#7a3b2e'; ctx.lineWidth = Math.max(1.4, r * 0.07);
    ctx.beginPath(); ctx.arc(x, y + r * 0.32, r * 0.34, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = 'rgba(255,120,120,0.45)';
    ctx.beginPath(); ctx.arc(x - r * 0.62, y + r * 0.38, r * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + r * 0.62, y + r * 0.38, r * 0.16, 0, Math.PI * 2); ctx.fill();
    if (opts.shout) { // open mouth for a goal shout
      ctx.fillStyle = '#5a1f16';
      ctx.beginPath(); ctx.ellipse(x, y + r * 0.48, r * 0.20, r * 0.26, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // A small outfield player, ~52 px tall. kit = shirt/ shorts colours.
  function player(ctx, x, y, opt) {
    var s = opt.scale || 1;
    var h = 52 * s, headR = 7.5 * s;
    shadow(ctx, x, y, 13 * s, 4 * s);
    var skin = opt.skin || P.skin[0];
    // Legs: one planted, one mid-stride; right leg in shadow.
    ctx.lineCap = 'round';
    ctx.strokeStyle = shade(skin, 0.92); ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.moveTo(x - 2 * s, y - 20 * s); ctx.lineTo(x - 6 * s, y - 2 * s); ctx.stroke();
    ctx.strokeStyle = shade(skin, 0.78);
    ctx.beginPath(); ctx.moveTo(x + 3 * s, y - 20 * s); ctx.lineTo(x + 9 * s, y - 5 * s); ctx.stroke();
    // Shorts.
    ctx.fillStyle = opt.shorts || '#1c2440';
    ctx.fillRect(x - 7 * s, y - 26 * s, 14 * s, 7 * s);
    // Shirt: light left half, shadow right half, then the number.
    ctx.fillStyle = shade(opt.shirt, 1.12);
    ctx.fillRect(x - 8 * s, y - 42 * s, 8 * s, 17 * s);
    ctx.fillStyle = shade(opt.shirt, 0.82);
    ctx.fillRect(x, y - 42 * s, 8 * s, 17 * s);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold ' + Math.round(11 * s) + 'px Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(opt.number), x, y - 33 * s);
    // Arms: short strokes, one forward.
    ctx.strokeStyle = shade(skin, 0.95); ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(x - 8 * s, y - 40 * s); ctx.lineTo(x - 13 * s, y - 28 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 8 * s, y - 40 * s); ctx.lineTo(x + 12 * s, y - 30 * s); ctx.stroke();
    // Head: 15 px across on a 52 px body — a player, not a bobblehead.
    face(ctx, x, y - h + headR + 2 * s, headR, skin, { hair: opt.hair });
    // Name tag.
    if (opt.name) {
      ctx.font = 'bold 9px Verdana, sans-serif';
      var w = ctx.measureText(opt.name).width + 10;
      ctx.fillStyle = 'rgba(10,6,26,0.9)';
      ctx.beginPath(); ctx.roundRect(x - w / 2, y - h - 16, w, 13, 4); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText(opt.name, x, y - h - 9);
    }
  }

  // The hero, ASH, striking the ball. Draws a 200 px figure in LOCAL
  // space, head 54 px across: big eyes and a grin, but the head is
  // narrower than the shoulders and the legs carry the figure. The caller
  // scales him to pitch size, so he stands right of centre, clear of the
  // middle of the pitch, and the game — not the mascot — fills the frame.
  function heroStrike(ctx, x, y, opt) {
    opt = opt || {};
    var headR = 27; // head diameter 54 on a 200 px figure
    shadow(ctx, x, y + 4, 46, 10);
    var skin = P.skin[0], shirt = P.gold;
    // Striking leg extended to the ball, support leg planted; right in shade.
    ctx.lineCap = 'round';
    ctx.strokeStyle = shade('#232c4e', 1.0); ctx.lineWidth = 17;
    ctx.beginPath(); ctx.moveTo(x - 6, y - 78); ctx.lineTo(x - 26, y - 6); ctx.stroke();
    ctx.strokeStyle = shade('#232c4e', 0.72); ctx.lineWidth = 17;
    ctx.beginPath(); ctx.moveTo(x + 8, y - 78); ctx.lineTo(x + 62, y - 34); ctx.stroke();
    // Boots.
    ctx.fillStyle = '#14101e';
    ctx.beginPath(); ctx.ellipse(x - 28, y - 2, 15, 7, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 72, y - 30, 15, 7, -0.35, 0, Math.PI * 2); ctx.fill();
    // Shorts.
    ctx.fillStyle = '#232c4e';
    ctx.beginPath(); ctx.moveTo(x - 26, y - 96); ctx.lineTo(x + 26, y - 96);
    ctx.lineTo(x + 22, y - 74); ctx.lineTo(x - 22, y - 74); ctx.closePath(); ctx.fill();
    // Shirt: broad shoulders (64 px, wider than the head), light left half,
    // shadow right half, big 9 on the chest.
    ctx.fillStyle = shade(shirt, 1.14);
    ctx.beginPath(); ctx.moveTo(x - 32, y - 158); ctx.lineTo(x, y - 158);
    ctx.lineTo(x, y - 94); ctx.lineTo(x - 30, y - 94); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(shirt, 0.8);
    ctx.beginPath(); ctx.moveTo(x, y - 158); ctx.lineTo(x + 32, y - 158);
    ctx.lineTo(x + 30, y - 94); ctx.lineTo(x, y - 94); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a2405';
    ctx.font = 'bold 44px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('9', x + 2, y - 126);
    // Arms: one pumping back, one across for balance.
    ctx.strokeStyle = shade(skin, 0.95); ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(x - 30, y - 152); ctx.lineTo(x - 52, y - 116); ctx.stroke();
    ctx.strokeStyle = shade(skin, 0.8); ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(x + 30, y - 152); ctx.lineTo(x + 48, y - 118); ctx.stroke();
    // Neck and head.
    ctx.fillStyle = shade(skin, 0.9); ctx.fillRect(x - 9, y - 168, 18, 14);
    face(ctx, x, y - 192, headR, skin, { hair: '#2e1d12', shout: opt.shout });
    // Name tag above the head.
    ctx.font = 'bold 26px Georgia, serif';
    var w = ctx.measureText('ASH').width + 22;
    ctx.fillStyle = 'rgba(10,6,26,0.92)';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 246, w, 34, 6); ctx.fill();
    ctx.fillStyle = '#ffe98a'; ctx.fillText('ASH', x, y - 228);
  }

  // ASH lifting the cup at full time: the same 200 px figure, head 54 px,
  // but BOTH arms raised high and his hands gripping the cup — the cup is
  // HELD, not floating and not worn like a hat. The cup sits centred over
  // his head with its base just above his hair, and the hands are drawn
  // AFTER the cup so they sit on top of its base, fingers on the stem.
  // No name tag above the head here: the cup and the raised hands own
  // that space, and the player card already names him.
  function heroLift(ctx, x, y) {
    var headR = 27; // head diameter 54 on a 200 px figure
    shadow(ctx, x, y + 4, 46, 10);
    var skin = P.skin[0], shirt = P.gold;
    // Legs: one planted, one stepping out in celebration; right in shade.
    ctx.lineCap = 'round';
    ctx.strokeStyle = shade('#232c4e', 1.0); ctx.lineWidth = 17;
    ctx.beginPath(); ctx.moveTo(x - 6, y - 78); ctx.lineTo(x - 26, y - 6); ctx.stroke();
    ctx.strokeStyle = shade('#232c4e', 0.72); ctx.lineWidth = 17;
    ctx.beginPath(); ctx.moveTo(x + 8, y - 78); ctx.lineTo(x + 62, y - 34); ctx.stroke();
    // Boots.
    ctx.fillStyle = '#14101e';
    ctx.beginPath(); ctx.ellipse(x - 28, y - 2, 15, 7, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 72, y - 30, 15, 7, -0.35, 0, Math.PI * 2); ctx.fill();
    // Shorts.
    ctx.fillStyle = '#232c4e';
    ctx.beginPath(); ctx.moveTo(x - 26, y - 96); ctx.lineTo(x + 26, y - 96);
    ctx.lineTo(x + 22, y - 74); ctx.lineTo(x - 22, y - 74); ctx.closePath(); ctx.fill();
    // Shirt: broad shoulders (64 px, wider than the head), light left half,
    // shadow right half, big 9 on the chest.
    ctx.fillStyle = shade(shirt, 1.14);
    ctx.beginPath(); ctx.moveTo(x - 32, y - 158); ctx.lineTo(x, y - 158);
    ctx.lineTo(x, y - 94); ctx.lineTo(x - 30, y - 94); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(shirt, 0.8);
    ctx.beginPath(); ctx.moveTo(x, y - 158); ctx.lineTo(x + 32, y - 158);
    ctx.lineTo(x + 30, y - 94); ctx.lineTo(x, y - 94); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a2405';
    ctx.font = 'bold 44px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('9', x + 2, y - 126);
    // Arms RAISED: from the shoulders up to the cup's base, one each side.
    // The hands land on the base ends (x ±16 from centre, y 408), so the
    // arms read as holding the cup up, not hanging at his sides.
    ctx.strokeStyle = shade(skin, 0.95); ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(x - 30, y - 152); ctx.lineTo(x - 16, y - 232); ctx.stroke();
    ctx.strokeStyle = shade(skin, 0.8); ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(x + 30, y - 152); ctx.lineTo(x + 16, y - 232); ctx.stroke();
    // Neck and head, shouting with joy.
    ctx.fillStyle = shade(skin, 0.9); ctx.fillRect(x - 9, y - 168, 18, 14);
    face(ctx, x, y - 192, headR, skin, { hair: '#2e1d12', shout: true });
    // The cup, centred over his head: base bottom at y - 225, six px clear
    // of his hair, held by the hands, not resting on him.
    cup(ctx, x, y - 242, 1.05);
    // Hands ON the cup: skin circles over the base ends, drawn last so no
    // daylight shows between hand and cup.
    ctx.fillStyle = shade(skin, 0.95);
    ctx.beginPath(); ctx.arc(x - 16, y - 232, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 16, y - 232, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shade(skin, 0.8);
    ctx.beginPath(); ctx.arc(x + 16, y - 232, 10, 0, Math.PI * 2); ctx.fill();
  }

  // REN, the Breakwater keeper, full stretch in the air, back and number
  // to the camera — the big foreground action figure of the power shot.
  function keeperDive(ctx, x, y, scale) {
    var s = scale || 1;
    shadow(ctx, x, y + 52 * s, 40 * s, 8 * s);
    var skin = P.skin[1];
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.42); ctx.scale(s, s);
    // Body horizontal: red shirt, light top edge, shadow belly.
    ctx.fillStyle = shade(P.red, 1.12);
    ctx.beginPath(); ctx.ellipse(0, -6, 46, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shade(P.red, 0.78);
    ctx.beginPath(); ctx.ellipse(0, 4, 44, 14, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('1', 0, -4);
    // Legs trailing, one bent; arms reaching up for the ball.
    ctx.strokeStyle = shade(skin, 0.85); ctx.lineCap = 'round'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-72, 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-38, 8); ctx.lineTo(-66, 30); ctx.stroke();
    ctx.strokeStyle = shade(skin, 0.95); ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(38, -8); ctx.lineTo(72, -34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(36, 2); ctx.lineTo(64, -18); ctx.stroke();
    // Gloves.
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(74, -36, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(66, -20, 8, 0, Math.PI * 2); ctx.fill();
    // Head, tucked, looking up at the ball.
    face(ctx, 52, -14, 13, skin, { hair: '#101010' });
    ctx.restore();
    ctx.font = 'bold 11px Verdana, sans-serif';
    var w = ctx.measureText('REN').width + 12;
    ctx.fillStyle = 'rgba(10,6,26,0.9)';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 78 * s, w, 15, 4); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('REN', x, y - 70 * s);
  }

  // The cup, lifted: gold, two handles, catching the sun on its left.
  function cup(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = shade(P.gold, 1.15);
    ctx.beginPath(); ctx.moveTo(-26, -58); ctx.lineTo(26, -58);
    ctx.quadraticCurveTo(22, -18, 0, -8); ctx.quadraticCurveTo(-22, -18, -26, -58);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(P.gold, 0.8);
    ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(26, -58);
    ctx.quadraticCurveTo(22, -18, 0, -8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.gold; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(-26, -40, 12, Math.PI * 0.4, Math.PI * 1.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(26, -40, 12, -Math.PI * 0.4, Math.PI * 0.6); ctx.stroke();
    ctx.fillStyle = P.goldDark; ctx.fillRect(-4, -8, 8, 16);
    ctx.fillStyle = P.gold; ctx.fillRect(-22, 8, 44, 8);
    ctx.restore();
  }

  // The ball: white, one black pentagon, a grey shadow side.
  function ball(ctx, x, y, r) {
    shadow(ctx, x, y + r + 8, r * 1.1, r * 0.32);
    var g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.75, '#eef0ea'); g.addColorStop(1, '#b9beb4');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c1c22';
    ctx.beginPath();
    for (var i = 0; i < 5; i++) {
      var a = -Math.PI / 2 + i * Math.PI * 2 / 5;
      var px = x + Math.cos(a) * r * 0.45, py = y + Math.sin(a) * r * 0.45;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, r * 0.72, 0.4, 2.2); ctx.stroke();
  }

  // The curved shot: a rising curler, drawn as a cubic arc that BENDS —
  // it leaves the boot low, climbs, and curls into the top corner. A
  // glowing core, a soft halo, and speed ticks along the bend.
  function shotArc(ctx, p0, p1, p2, p3) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = P.trailGlow; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y);
    ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y); ctx.stroke();
    ctx.strokeStyle = P.trailCore; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y);
    ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y); ctx.stroke();
    // Speed ticks: short white dashes riding the curve.
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3;
    for (var i = 1; i <= 5; i++) {
      var t = i / 6, mt = 1 - t;
      var x = mt * mt * mt * p0.x + 3 * mt * mt * t * p1.x + 3 * mt * t * t * p2.x + t * t * t * p3.x;
      var y = mt * mt * mt * p0.y + 3 * mt * mt * t * p1.y + 3 * mt * t * t * p2.y + t * t * t * p3.y;
      ctx.beginPath(); ctx.moveTo(x - 7, y + 3); ctx.lineTo(x + 7, y - 3); ctx.stroke();
    }
    ctx.restore();
  }

  // A thin glowing lane line on the grass: the pass or shot lane, T17.
  function laneLine(ctx, x0, y0, x1, y1, color) {
    ctx.save();
    ctx.strokeStyle = color || 'rgba(255,233,138,0.85)';
    ctx.lineWidth = 2.5; ctx.setLineDash([12, 9]);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = color || 'rgba(255,233,138,0.9)';
    ctx.beginPath(); ctx.arc(x1, y1, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  window.SALT.figures = {
    player: player, heroStrike: heroStrike, heroLift: heroLift, keeperDive: keeperDive,
    cup: cup, ball: ball, shotArc: shotArc, laneLine: laneLine, face: face
  };
})();
