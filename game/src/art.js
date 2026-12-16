// All artwork is drawn in code: flat fills, thick plum outlines, chunky shapes.
// A scene is drawn in panel space (580x420) and translated by the caller.

export const INK = '#231638';
export const CREAM = '#fff3d6';
export const MINT = '#76e5bd';
export const CORAL = '#ff657a';
export const GOLD = '#ffd35a';
export const VIOLET = '#8b66e8';

function shape(ctx, fill, draw) {
  ctx.beginPath();
  draw();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.stroke();
}
const circle = (ctx, x, y, r, fill) => shape(ctx, fill, () => ctx.arc(x, y, r, 0, Math.PI * 2));
const ellipse = (ctx, x, y, rx, ry, fill, rot = 0) =>
  shape(ctx, fill, () => ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2));
const rect = (ctx, x, y, w, h, r, fill) =>
  shape(ctx, fill, () => ctx.roundRect(x, y, w, h, r));
const poly = (ctx, pts, fill) => shape(ctx, fill, () => {
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (const [x, y] of pts.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
});

export function star(ctx, x, y, r, fill, points = 5) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 ? r * 0.48 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]);
  }
  poly(ctx, pts, fill);
}

export function heart(ctx, x, y, s, fill) {
  shape(ctx, fill, () => {
    ctx.moveTo(x, y + s * 0.85);
    ctx.bezierCurveTo(x - s * 1.25, y, x - s * 0.7, y - s, x, y - s * 0.35);
    ctx.bezierCurveTo(x + s * 0.7, y - s, x + s * 1.25, y, x, y + s * 0.85);
  });
}

function crescent(ctx, x, y, r, fill) {
  shape(ctx, fill, () => {
    ctx.arc(x, y, r, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(x + r * 0.55, y, r * 0.78, Math.PI * 1.5, Math.PI * 0.5, true);
    ctx.closePath();
  });
}

// ---- Mochi, the mint alien pastry chef. Centre (290,215), ~330px tall. ----
function drawMochi(ctx, p, wave = 0) {
  // Antenna from the side of the head, tip shape is a difference.
  const tilt = p.antennaTilt * 26;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(392, 128);
  ctx.quadraticCurveTo(428, 108 + tilt * 0.4, 428 + tilt, 92 + tilt);
  ctx.stroke();
  if (p.antennaTip === 'star') star(ctx, 428 + tilt, 88 + tilt, 34, GOLD);
  else crescent(ctx, 424 + tilt, 88 + tilt, 32, GOLD);

  // Arms behind the body; oven mitts are big colour blocks.
  ellipse(ctx, 140, 272, 58, 30, MINT, 0.7);
  ellipse(ctx, 440, 272 - wave * 46, 58, 30, MINT, -0.7 - wave * 0.5);
  const mitt = (x, y) => {
    circle(ctx, x, y, 42, p.mittColor);
    if (p.mittStripe) {
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, 38, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = CREAM;
      for (let i = -2; i < 3; i++) ctx.fillRect(x - 44, y + i * 20 - 5, 88, 10);
      ctx.restore();
      circle(ctx, x, y, 42, 'rgba(0,0,0,0)');
    }
    ellipse(ctx, x + (x < 290 ? 30 : -30), y + 16, 17, 13, p.mittColor, x < 290 ? -0.6 : 0.6);
  };
  mitt(112, 262);
  mitt(468, 262 - wave * 92);

  // Body: one huge round blob.
  ellipse(ctx, 290, 228, 158, 148, MINT);
  // Belly / apron.
  shape(ctx, CREAM, () => ctx.ellipse(290, 312, 104, 74, 0, 0, Math.PI * 2));
  // Apron pocket shape is a difference.
  if (p.pocket === 'round') circle(ctx, 198, 292, 30, CORAL);
  else if (p.pocket === 'square') rect(ctx, 170, 264, 56, 56, 8, CORAL);
  else if (p.pocket === 'diamond') poly(ctx, [[198, 258], [232, 292], [198, 326], [164, 292]], CORAL);
  else heart(ctx, 198, 290, 30, CORAL);
  star(ctx, 382, 292, 24, GOLD);

  // Scarf tail (present only in one panel on its level).
  if (p.scarf) {
    poly(ctx, [[372, 272], [424, 292], [406, 352], [362, 330]], VIOLET);
    rect(ctx, 360, 330, 48, 16, 6, GOLD);
  }

  // Hat: chef / crown / round cap, colour is a difference.
  if (p.hat === 'crown') {
    poly(ctx, [[216, 108], [216, 48], [254, 82], [290, 36], [326, 82], [364, 48], [364, 108]], GOLD);
    circle(ctx, 290, 88, 13, CORAL);
  } else if (p.hat === 'capRound') {
    shape(ctx, p.hatColor, () => ctx.ellipse(290, 104, 86, 52, 0, Math.PI, Math.PI * 2));
    rect(ctx, 196, 96, 188, 24, 12, GOLD);
  } else {
    circle(ctx, 238, 66, 44, p.hatColor);
    circle(ctx, 290, 50, 50, p.hatColor);
    circle(ctx, 342, 66, 44, p.hatColor);
    rect(ctx, 216, 84, 148, 34, 14, CREAM);
  }

  // Face: huge eyes, blush, nose, mouth.
  const eye = (x, wink) => {
    if (wink) {
      ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x, 180, 26, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    } else {
      ellipse(ctx, x, 188, 27, 34, '#ffffff');
      circle(ctx, x, 194, 15, INK);
      circle(ctx, x + 6, 186, 5.5, '#ffffff');
    }
  };
  eye(228, false);
  eye(352, p.eye === 'wink');
  ellipse(ctx, 182, 232, 30, 17, '#ffb3c1');
  ellipse(ctx, 398, 232, 30, 17, '#ffb3c1');
  if (p.nose === 'heart') heart(ctx, 290, 214, 17, CORAL);
  else ellipse(ctx, 290, 216, 17, 12, CORAL);
  if (p.mouth === 'open') {
    shape(ctx, '#7a2440', () => ctx.ellipse(290, 248, 26, 22, 0, 0, Math.PI * 2));
    ellipse(ctx, 290, 258, 15, 9, '#ff8fab');
  } else {
    ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(290, 232, 30, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
  }
}

// ---- Dishes on the counter, centred (290,358). ----
function drawDish(ctx, dish, p) {
  if (dish === 'cookiePlate') {
    ellipse(ctx, 290, 386, 104, 26, VIOLET);
    circle(ctx, 252, 350, 42, '#e8a558');
    circle(ctx, 322, 342, 46, '#f2b96e');
    for (const [x, y] of [[238, 338], [264, 360], [306, 330], [336, 352], [322, 368]])
      circle(ctx, x, y, 7, '#6b3a1f');
  } else if (dish === 'pancakes') {
    if (p.saucerRing) ellipse(ctx, 290, 398, 122, 24, CORAL);
    ellipse(ctx, 290, 390, 100, 22, CREAM);
    for (let i = 0; i < p.stack; i++)
      ellipse(ctx, 290, 378 - i * 24, 84 - i * 4, 21, i % 2 ? '#f2b96e' : '#e8a558');
    const topY = 378 - (p.stack - 1) * 24;
    shape(ctx, p.syrup, () => ctx.ellipse(290, topY - 8, 62, 17, 0, 0, Math.PI * 2));
    if (p.butter === 'star') star(ctx, 290, topY - 30, 26, GOLD);
    else rect(ctx, 266, topY - 52, 48, 34, 8, GOLD);
  } else if (dish === 'cocoa') {
    // Steam shape is a difference.
    ctx.strokeStyle = '#b8c7e8'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    if (p.steam === 'spiral') {
      ctx.beginPath();
      for (let t = 0; t < Math.PI * 4.4; t += 0.25) {
        const r = 3 + t * 2.6;
        const x = 290 + Math.cos(t) * r, y = 284 - t * 4.5;
        t === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else {
      for (const dx of [-38, 0, 38]) {
        circle(ctx, 290 + dx, 276 - Math.abs(dx) * 0.25, 17, '#e6eeff');
      }
    }
    // Mug handle side is a difference.
    const hx = p.handle === 'left' ? 196 : 384;
    shape(ctx, CORAL, () => ctx.ellipse(hx, 356, 30, 36, 0, 0, Math.PI * 2));
    shape(ctx, CREAM, () => ctx.ellipse(hx, 356, 15, 20, 0, 0, Math.PI * 2));
    rect(ctx, 216, 312, 148, 92, 20, CORAL);
    ellipse(ctx, 290, 316, 74, 18, '#6b3a1f');
    if (p.marsh === 'heart') heart(ctx, 290, 308, 26, '#ffffff');
    else circle(ctx, 290, 308, 25, '#ffffff');
    star(ctx, 290, 362, 24, GOLD);
  } else if (dish === 'sundae') {
    // Saturn ring width is a difference.
    ellipse(ctx, 290, 372, p.ring === 'wide' ? 138 : 92, 26, GOLD);
    if (p.base === 'cone') poly(ctx, [[238, 330], [342, 330], [290, 416]], '#e8a558');
    else { rect(ctx, 234, 326, 112, 74, 16, VIOLET); rect(ctx, 222, 318, 136, 20, 10, CREAM); }
    const scoopCols = ['#ff8fab', MINT, '#b8c7e8'];
    for (let i = 0; i < p.scoops; i++)
      circle(ctx, 290 + (i % 2 ? 34 : -30) * (i === 2 ? 0 : 1), 322 - i * 40, 42, scoopCols[i]);
    if (p.topper === 'star') star(ctx, 290, 322 - p.scoops * 40 + 6, 28, GOLD);
    else { circle(ctx, 290, 322 - p.scoops * 40 + 8, 24, '#d90429'); }
  } else if (dish === 'parcel') {
    // Cart handle height + wheel count are differences.
    const hy = p.cartHandle === 'tall' ? 268 : 322;
    ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(448, 392); ctx.lineTo(502, hy); ctx.stroke();
    circle(ctx, 502, hy, 15, GOLD);
    rect(ctx, 176, 380, 228, 18, 9, VIOLET);
    const wheelXs = p.wheels === 3 ? [212, 290, 368] : [226, 354];
    for (const x of wheelXs) { circle(ctx, x, 406, 17, INK); circle(ctx, x, 406, 6, CREAM); }
    if (p.parcel === 'round') circle(ctx, 290, 318, 66, '#ffb3c1');
    else rect(ctx, 222, 252, 136, 128, 14, '#ffb3c1');
    ctx.strokeStyle = CORAL; ctx.lineWidth = 15;
    ctx.beginPath();
    if (p.ribbon === 'cross') {
      ctx.moveTo(290, 254); ctx.lineTo(290, 382);
      ctx.moveTo(224, 318); ctx.lineTo(356, 318);
    } else {
      ctx.moveTo(230, 262); ctx.lineTo(350, 374);
      ctx.moveTo(350, 262); ctx.lineTo(230, 374);
    }
    ctx.stroke();
    if (p.seal === 'star') star(ctx, 290, 318, 30, GOLD);
    else crescent(ctx, 286, 318, 28, GOLD);
  } else if (dish === 'cake') {
    if (p.plate === 'star') {
      // Flattened star plate, so its points stay inside the panel.
      ctx.save(); ctx.translate(290, 392); ctx.scale(1, 0.34); ctx.translate(-290, -392);
      star(ctx, 290, 392, 98, VIOLET, 8);
      ctx.restore();
    }
    else ellipse(ctx, 290, 396, 118, 24, VIOLET);
    if (p.cake === 'cone') poly(ctx, [[214, 388], [366, 388], [290, 272]], '#f2b96e');
    else shape(ctx, '#f2b96e', () => ctx.ellipse(290, 388, 80, 108, 0, Math.PI, Math.PI * 2));
    shape(ctx, p.icing, () => ctx.ellipse(290, p.cake === 'cone' ? 316 : 306, 58, 34, 0, Math.PI, Math.PI * 2));
    const candleXs = p.candles === 3 ? [248, 290, 332] : [262, 318];
    for (const x of candleXs) {
      rect(ctx, x - 8, 262, 16, 34, 6, '#ffffff');
      ellipse(ctx, x, 250, 10, 14, GOLD);
    }
  }
}

// ---- Side props. ----
function drawProp(ctx, side, dish, p) {
  const x = side === 'L' ? 78 : 502;
  if (side === 'L') {
    if (dish === 'cocoa') { // moon biscuit, full or half
      if (p.biscuit === 'full') circle(ctx, x, 350, 44, '#f2b96e');
      else shape(ctx, '#f2b96e', () => ctx.arc(x, 350, 44, -Math.PI / 2, Math.PI / 2));
      circle(ctx, x - 14, 336, 7, '#6b3a1f'); circle(ctx, x + 10, 362, 7, '#6b3a1f');
    } else if (dish === 'sundae') { // wafer stick, striped or plain
      ctx.save(); ctx.translate(x, 350); ctx.rotate(-0.35);
      rect(ctx, -17, -58, 34, 116, 12, '#e8a558');
      if (p.waferStripe) {
        ctx.fillStyle = '#6b3a1f';
        for (let i = -2; i < 3; i++) ctx.fillRect(-17, i * 24 - 5, 34, 10);
      }
      ctx.restore();
    } else if (dish === 'parcel') { // giant pastry, may vanish
      if (p.pastry) {
        ellipse(ctx, x, 356, 46, 34, '#f2b96e');
        ellipse(ctx, x, 338, 34, 22, '#ff8fab');
        circle(ctx, x, 322, 13, '#d90429');
      } else ellipse(ctx, x, 386, 48, 13, VIOLET);
    } else { // striped or plain mug
      rect(ctx, x - 36, 312, 72, 76, 14, VIOLET);
      shape(ctx, VIOLET, () => ctx.ellipse(x + 44, 350, 17, 24, 0, 0, Math.PI * 2));
      if (p.mugStripe) {
        ctx.fillStyle = GOLD;
        ctx.fillRect(x - 36, 332, 72, 13); ctx.fillRect(x - 36, 356, 72, 13);
      }
      ellipse(ctx, x, 316, 36, 10, '#6b3a1f');
    }
  } else {
    if (dish === 'cookiePlate') { // giant cookie, may vanish
      if (p.cookie) {
        circle(ctx, x, 350, 48, '#e8a558');
        for (const [dx, dy] of [[-18, -14], [14, -22], [20, 14], [-12, 20], [0, 0]])
          circle(ctx, x + dx, 350 + dy, 8, '#6b3a1f');
      } else ellipse(ctx, x, 388, 50, 13, VIOLET);
    } else if (dish === 'sundae') { // spoon, may vanish
      if (p.spoon) {
        ellipse(ctx, x, 318, 24, 34, '#cfd8ec');
        rect(ctx, x - 7, 344, 14, 58, 7, '#cfd8ec');
      } else ellipse(ctx, x, 388, 50, 13, VIOLET);
    } else if (dish === 'parcel') {
      // cart handle drawn with the dish; the shelf fills this corner
    } else { // fork or spoon
      if (p.utensil === 'fork') {
        rect(ctx, x - 7, 336, 14, 66, 7, '#cfd8ec');
        for (const dx of [-20, 0, 20]) rect(ctx, x + dx - 6, 282, 12, 58, 6, '#cfd8ec');
        rect(ctx, x - 26, 326, 52, 16, 7, '#cfd8ec');
      } else {
        ellipse(ctx, x, 312, 27, 38, '#cfd8ec');
        rect(ctx, x - 7, 342, 14, 60, 7, '#cfd8ec');
      }
    }
  }
}

// ---- Café set dressing. Each piece carries one background difference. ----
function drawBunting(ctx, p) {
  // Sagging string of flags across the top; flag colour is a difference.
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(146, 4);
  ctx.quadraticCurveTo(360, 44, 574, 4); ctx.stroke();
  const main = p.bunting === 'mint' ? MINT : CORAL;
  for (let i = 0; i < 9; i++) {
    const t = i / 8, x = 168 + t * 384;
    const y = 8 + Math.sin(t * Math.PI) * 22;
    poly(ctx, [[x - 19, y], [x + 19, y], [x, y + 36]], i % 2 ? GOLD : main);
  }
}

function drawWindow(ctx, p) {
  // Arched window, top-left: planet with or without its ring.
  shape(ctx, '#241547', () => {
    ctx.moveTo(30, 172); ctx.lineTo(30, 104);
    ctx.arc(84, 104, 54, Math.PI, 0);
    ctx.lineTo(138, 172); ctx.closePath();
  });
  star(ctx, 52, 84, 9, CREAM); star(ctx, 118, 70, 7, GOLD);
  star(ctx, 122, 140, 8, CREAM); star(ctx, 44, 146, 7, GOLD);
  circle(ctx, 84, 108, 25, '#ff8fab');
  circle(ctx, 76, 100, 7, '#ffb3c1'); circle(ctx, 94, 118, 5, '#ffb3c1');
  if (p.planet === 'ring') {
    ctx.save(); ctx.translate(84, 112); ctx.rotate(-0.32);
    ctx.beginPath(); ctx.ellipse(0, 0, 46, 13, 0, 0, Math.PI * 2);
    ctx.lineWidth = 9; ctx.strokeStyle = GOLD; ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.ellipse(0, 0, 52, 16, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  rect(ctx, 22, 168, 124, 14, 7, '#7a4fb0');
}

function drawShelf(ctx, p) {
  // Shelf of preserve jars, top-right; centre jar colour is a difference.
  const jar = (x, h, fill) => {
    rect(ctx, x - 21, 118 - h, 42, h, 10, fill);
    rect(ctx, x - 23, 112 - h, 46, 13, 6, GOLD);
    circle(ctx, x - 7, 100 - h / 2, 6, 'rgba(255,255,255,0.55)');
  };
  jar(448, 46, MINT); jar(498, 58, p.jar); jar(544, 40, VIOLET);
  rect(ctx, 416, 118, 152, 13, 6, '#7a4fb0');
}

function drawLamps(ctx, p) {
  // Two hanging lamps; shade colour is a difference.
  const shade = p.lamp === 'gold' ? GOLD : CORAL;
  for (const x of [178, 402]) {
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 40); ctx.stroke();
    ctx.globalAlpha = 0.16; circle(ctx, x, 74, 34, GOLD); ctx.globalAlpha = 1;
    poly(ctx, [[x - 30, 72], [x + 30, 72], [x + 15, 38], [x - 15, 38]], shade);
    circle(ctx, x, 76, 9, '#fff6cf');
  }
}

function drawMenu(ctx, p) {
  // Menu board, mid-left; its emblem (star or heart) is a difference.
  rect(ctx, 28, 188, 102, 78, 10, '#7a4fb0');
  rect(ctx, 38, 198, 82, 58, 7, '#241547');
  if (p.menu === 'heart') heart(ctx, 79, 216, 15, CORAL);
  else star(ctx, 79, 216, 17, GOLD);
  ctx.fillStyle = '#cfc2ee';
  for (let i = 0; i < 2; i++) ctx.fillRect(52, 238 + i * 11, 54 - i * 14, 5);
}

function drawClock(ctx, p) {
  // Wall clock, mid-right; the time shown is a difference.
  circle(ctx, 508, 196, 35, CREAM);
  circle(ctx, 508, 196, 35, 'rgba(0,0,0,0)');
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    circle(ctx, 508 + Math.sin(a) * 26, 196 - Math.cos(a) * 26, 3.5, INK);
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(508, 196); ctx.lineTo(508, 174); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(508, 196);
  if (p.clock === 'three') ctx.lineTo(528, 196); else ctx.lineTo(508, 182);
  ctx.stroke();
  circle(ctx, 508, 196, 6, CORAL);
}

function drawPicture(ctx, p) {
  // Framed picture, lower-right wall; moon or star is a difference.
  rect(ctx, 464, 242, 92, 72, 9, GOLD);
  rect(ctx, 474, 252, 72, 52, 6, '#241547');
  if (p.picture === 'star') star(ctx, 510, 278, 21, GOLD);
  else crescent(ctx, 504, 278, 20, GOLD);
  star(ctx, 488, 264, 6, CREAM);
}

function drawPlant(ctx, p) {
  // Potted plant on the counter, left; flower colour is a difference.
  const flower = p.plant === 'gold' ? GOLD : '#ff8fab';
  for (const [dx, dy, rot] of [[-20, -26, -0.7], [0, -36, 0], [20, -26, 0.7], [-9, -18, -0.35], [11, -18, 0.35]])
    ellipse(ctx, 126 + dx, 322 + dy, 11, 22, '#3fae7c', rot);
  circle(ctx, 108, 292, 10, flower); circle(ctx, 144, 290, 10, flower);
  circle(ctx, 126, 280, 11, flower);
  poly(ctx, [[102, 322], [150, 322], [142, 354], [110, 354]], CORAL);
  rect(ctx, 98, 314, 56, 14, 6, GOLD);
}

// One full café panel. `label` is ORDER or SERVED.
// Mochi (80%) stands behind the counter; the dish (84%) and counter props
// (90%) sit in front of it, so the whole panel carries the scene.
export function drawScene(ctx, level, p, label, wave = 0) {
  rect(ctx, 0, 0, 580, 420, 24, '#3b2566');
  ctx.fillStyle = 'rgba(255,255,255,0.045)';
  for (let i = 0; i < 5; i++) ctx.fillRect(0, 56 + i * 62, 580, 26);
  drawBunting(ctx, p);
  drawWindow(ctx, p);
  drawShelf(ctx, p);
  drawLamps(ctx, p);
  drawMenu(ctx, p);
  drawClock(ctx, p);
  drawPicture(ctx, p);
  if (level.dish === 'cake' && p.balloon) {
    ctx.strokeStyle = CREAM; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(498, 150); ctx.quadraticCurveTo(486, 190, 498, 226); ctx.stroke();
    ellipse(ctx, 498, 96, 42, 52, CORAL);
    crescent(ctx, 490, 92, 24, GOLD);
  }
  // Mochi behind the counter.
  ctx.save();
  ctx.translate(290, 205); ctx.scale(0.8, 0.8); ctx.translate(-290, -215);
  drawMochi(ctx, p, wave);
  ctx.restore();
  // Counter front and top, then the foreground table the dish stands on.
  rect(ctx, -6, 340, 592, 86, 10, '#5b3a8e');
  for (let i = 0; i < 4; i++) rect(ctx, 34 + i * 140, 360, 104, 44, 10, '#4a2d75');
  rect(ctx, -6, 328, 592, 17, 8, '#c98a4b');
  ellipse(ctx, 290, 404, 256, 23, '#6d4496');
  drawPlant(ctx, p);
  for (const side of ['L', 'R']) {
    const x = side === 'L' ? 78 : 502;
    ctx.save();
    ctx.translate(x, 392); ctx.scale(0.9, 0.9); ctx.translate(-x, -392);
    drawProp(ctx, side, level.dish, p);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(290, 398); ctx.scale(0.84, 0.84); ctx.translate(-290, -398);
  drawDish(ctx, level.dish, p);
  ctx.restore();
  // Panel label pill.
  rect(ctx, 18, 16, label === 'ORDER' ? 128 : 148, 42, 21, label === 'ORDER' ? GOLD : CORAL);
  ctx.fillStyle = INK;
  ctx.font = '900 26px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, 18 + (label === 'ORDER' ? 64 : 74), 39);
}

// Big standalone Mochi for title / completion screens (panel-space scene, no frame).
export function drawHero(ctx, p, wave = 0) {
  drawMochi(ctx, p, wave);
}
