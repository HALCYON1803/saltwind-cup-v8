// match.js — the match itself: teams, the four staged moments the screenshots
// are taken at, keyboard play, and the ball. One job: what is happening.
(function () {
  'use strict';

  // The countable spine of the cup run. Every shot agrees on these numbers.
  var SPINE = {
    scores: [[0, 0], [1, 0], [2, 1], [3, 1]],
    chant: [3100, 6200, 12400, 24800],
    progress: ['1 OF 7', '3 OF 7', '5 OF 7', '7 OF 7'],
    stamina: [96, 88, 71, 58],
    momentum: [0, 1, 3, 3],
    clocks: ["00:00", "21'", "68'", "FULL-TIME"],
    halves: ['1ST HALF', '1ST HALF', '2ND HALF', 'FULL-TIME'],
    scorers: 'ASH 21′ · ILYA 48′ · ASH 68′ · TAM 83′'
  };

  // Outfield positions on the pitch, in pitch fractions (x along, y down).
  var HOME = [
    { name: 'HALDANE', num: 1, x: 0.10, y: 0.50, gk: true },
    { name: 'BRYN', num: 2, x: 0.28, y: 0.68 },
    { name: 'ELIO', num: 7, x: 0.42, y: 0.30 },
    { name: 'TAM', num: 10, x: 0.58, y: 0.62 },
    { name: 'ASH', num: 9, x: 0.72, y: 0.42 }
  ];
  var AWAY = [
    { name: 'REN', num: 1, x: 0.90, y: 0.50, gk: true },
    { name: 'CATO', num: 10, x: 0.62, y: 0.28 },
    { name: 'PETRA', num: 11, x: 0.52, y: 0.72 },
    { name: 'ILYA', num: 9, x: 0.36, y: 0.48 }
  ];

  function freshState() {
    return {
      shot: 'kickoff', shotIndex: 0,
      home: 0, away: 0, chant: 3100, progress: '1 OF 7',
      stamina: 96, momentum: 0, clock: "00:00", half: '1ST HALF', poss: 54,
      minute: 0, over: false, scorerFlash: '',
      ash: { x: 0.72, y: 0.42 }, // pitch fractions
      ball: { x: 0.74, y: 0.46, vx: 0, vy: 0, z: 0 },
      ren: { x: 0.90, y: 0.50, diving: false },
      rain: false, confetti: false, arc: null,
      dots: [], ballDot: { x: 0.74, y: 0.46 },
      t: 0
    };
  }

  // Stage one of the four moments. The screenshots are renders of these.
  function stage(state, shot) {
    var i = { kickoff: 0, goal: 1, power: 2, full: 3 }[shot] || 0;
    state.shot = shot; state.shotIndex = i;
    state.home = SPINE.scores[i][0]; state.away = SPINE.scores[i][1];
    state.chant = SPINE.chant[i]; state.progress = SPINE.progress[i];
    state.stamina = SPINE.stamina[i]; state.momentum = SPINE.momentum[i];
    state.clock = SPINE.clocks[i]; state.half = SPINE.halves[i];
    state.minute = [0, 21, 68, 90][i];
    state.over = shot === 'full';
    state.rain = shot === 'power';
    state.confetti = shot === 'goal' || shot === 'full';
    state.ren.diving = shot === 'power';
    // The power shot: ASH's boot to the top corner, bending up and across.
    // ASH strikes at pitch scale now (110 px), so the arc leaves his new
    // boot at (945, 584) — boot centre is (905 + 72*0.55, 600 - 30*0.55).
    // The goal mouth spans y 411–529, so the top corner is y ≈ 418. The
    // arc climbs steeply and peaks high, so it passes CLEAR ABOVE REN's
    // head and his outstretched gloves — never across his face: at x 1130–
    // 1160 the trail sits at y ≈ 388–398, a full head-clearance above his
    // eyes (y ≈ 425), then dips into the top corner past his hands. The
    // bend still reads: it leaves the boot low, rises, and curls down
    // into the corner.
    state.arc = shot === 'power' ? {
      p0: { x: 945, y: 584 }, p1: { x: 1015, y: 450 },
      p2: { x: 1100, y: 330 }, p3: { x: 1188, y: 418 }
    } : null;
    // Ball: at ASH's boot, in the net, mid-flight on the arc, at the cup.
    // The power ball rides the re-routed arc at t ≈ 0.62 — drawn at
    // (1090, 396) once its z-lift is applied — clear of REN's face, clear
    // of his name tag, and clear of his gloves: the ball beats the keeper
    // over the top, it never touches him.
    state.ball = shot === 'goal' ? { x: 1160, y: 440, vx: 0, vy: 0, z: 0 }
      : shot === 'power' ? { x: 1090, y: 422, vx: 0, vy: 0, z: 26 }
      : shot === 'full' ? { x: 640, y: 620, vx: 0, vy: 0, z: 0 }
      : { x: 1052, y: 600, vx: 0, vy: 0, z: 0 }; // at ASH's boot, contact moment — boot is (1037, 587) at pitch scale
    state.ash = shot === 'full' ? { x: 0.50, y: 0.55 } : { x: 0.72, y: 0.42 };
    state.ren = shot === 'power' ? { x: 0.88, y: 0.52, diving: true }
      : shot === 'full' ? { x: 0.62, y: 0.60, diving: false }
      : { x: 0.90, y: 0.50, diving: false };
    state.scorerFlash = shot === 'goal' ? 'ASH 21′ — THE QUAY ERUPTS' : '';
    // Radar dots from the team sheets.
    state.dots = HOME.concat(AWAY).map(function (p) {
      return { x: p.x, y: p.y, home: HOME.indexOf(p) >= 0 };
    });
    state.ballDot = { x: state.ball.x / 1280, y: state.ball.y / 800 };
    return state;
  }

  // --- live play: arrows, pass, shoot, dribble, a clock that can end ---
  function bindInput(state, keys) {
    window.addEventListener('keydown', function (e) {
      keys[e.key] = true;
      if (state.over) {
        if (e.key === 'r' || e.key === 'R') reset(state);
        return;
      }
      var k = e.key.toLowerCase();
      if (k === 'x') pass(state);
      if (k === 'z') shoot(state);
      if (e.key === 'Shift') dribble(state);
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].indexOf(e.key) >= 0) e.preventDefault();
    });
    window.addEventListener('keyup', function (e) { keys[e.key] = false; });
  }

  function reset(state) {
    var s = freshState();
    Object.keys(s).forEach(function (k) { state[k] = s[k]; });
    stage(state, 'kickoff');
  }

  function pass(state) {
    if (state.momentum < 3) state.momentum += 1;
    state.ball.x = 880; state.ball.y = 480; // finds TAM, up the pitch
    state.scorerFlash = 'PASS — TAM RECEIVES, +1 MOMENTUM';
  }

  function shoot(state) {
    var powered = state.momentum >= 3;
    state.ball.vx = powered ? 9 : 6; state.ball.vy = -3.4; state.ball.z = 1;
    if (powered) { state.momentum = 0; state.arc = null; }
    if (state.ball.x > 900 && Math.random() < (powered ? 0.75 : 0.4)) {
      goal(state, 'ASH');
    }
  }

  function dribble(state) {
    state.stamina = Math.max(20, state.stamina - 4);
    state.ash.x = Math.min(0.86, state.ash.x + 0.04);
    state.ball.x += 46;
    state.scorerFlash = 'DRIBBLE — BEATS A MAN, −4 STAMINA';
  }

  function goal(state, scorer) {
    state.home += 1;
    state.chant = Math.min(24800, state.chant * 2);
    state.scorerFlash = scorer + ' SCORES — THE CHANT DOUBLES TO ' + state.chant.toLocaleString('en-US');
    state.confetti = true;
    setTimeout(function () { state.confetti = false; }, 2600);
  }

  function tick(state, keys, dt) {
    state.t += dt;
    var sp = 0.22 * dt / 16;
    if (keys.ArrowLeft) state.ash.x = Math.max(0.08, state.ash.x - sp * 0.01);
    if (keys.ArrowRight) state.ash.x = Math.min(0.88, state.ash.x + sp * 0.01);
    if (keys.ArrowUp) state.ash.y = Math.max(0.12, state.ash.y - sp * 0.008);
    if (keys.ArrowDown) state.ash.y = Math.min(0.88, state.ash.y + sp * 0.008);
    // Ball physics: friction, then it settles at ASH's feet.
    var b = state.ball;
    b.x += b.vx; b.y += b.vy;
    b.vx *= 0.985; b.vy *= 0.985;
    // Right goal mouth first: a ball crossing the line is a goal, even a
    // slow one — the settle below must never drag it back out.
    if (b.x > 1210 && b.y > 410 && b.y < 530) goal(state, 'ASH');
    if (Math.abs(b.vx) < 0.2 && Math.abs(b.vy) < 0.2) {
      b.vx = 0; b.vy = 0;
      var fx = 640 + (state.ash.x - 0.5) * 1080, fy = 306 + state.ash.y * 386;
      b.x += (fx + 26 - b.x) * 0.06; b.y += (fy + 8 - b.y) * 0.06;
    }
    // REN shadows the ball line when it travels.
    state.ren.y += ((b.y / 800) - state.ren.y) * 0.02;
    // The clock runs; at 90 the match ends and the receipt stands.
    if (!state.over && state.shot === 'kickoff') {
      state.minute += dt / 9000;
      if (state.minute >= 90) {
        state.over = true; state.clock = 'FULL-TIME'; state.half = 'FULL-TIME';
      } else {
        var m = Math.floor(state.minute);
        state.clock = String(m).padStart(2, '0') + ':00';
        state.half = m < 45 ? '1ST HALF' : '2ND HALF';
      }
    }
    state.ballDot = { x: b.x / 1280, y: b.y / 800 };
  }

  window.SALT.match = {
    freshState: freshState, stage: stage, bindInput: bindInput, tick: tick,
    reset: reset, pass: pass, shoot: shoot, dribble: dribble, goal: goal,
    HOME: HOME, AWAY: AWAY, SPINE: SPINE
  };
})();
