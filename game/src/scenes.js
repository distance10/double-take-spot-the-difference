// Original procedural scenes. Each scene is drawn twice; `side` 1 applies the
// level's differences. Panel-local coordinates: 560 x 500.
export const PW = 560, PH = 500;

const TAU = Math.PI * 2;
function circ(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function ell(c, x, y, rx, ry, col, rot = 0) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); }
function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function rr(c, x, y, w, h, r, col) {
  c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}
function tri(c, x1, y1, x2, y2, x3, y3, col) {
  c.fillStyle = col; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill();
}
function poly(c, pts, col) {
  c.fillStyle = col; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, col, w = 3) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function grad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function cloud(c, x, y, s, col = 'rgba(255,255,255,.92)') {
  ell(c, x, y, 42 * s, 17 * s, col); ell(c, x - 30 * s, y + 5 * s, 28 * s, 13 * s, col);
  ell(c, x + 32 * s, y + 5 * s, 30 * s, 14 * s, col); ell(c, x + 2 * s, y - 12 * s, 27 * s, 16 * s, col);
}
function bird(c, x, y, s, col = '#33415e') {
  c.strokeStyle = col; c.lineWidth = 2.6 * s; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
  c.beginPath(); c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
}
function pine(c, x, y, s, dark = '#1e5c46', light = '#2e7d5b') {
  rect(c, x - 4 * s, y - 18 * s, 8 * s, 20 * s, '#6b4632');
  tri(c, x - 30 * s, y - 14 * s, x + 30 * s, y - 14 * s, x, y - 78 * s, dark);
  tri(c, x - 24 * s, y - 48 * s, x + 24 * s, y - 48 * s, x, y - 104 * s, light);
  tri(c, x - 16 * s, y - 80 * s, x + 16 * s, y - 80 * s, x, y - 126 * s, dark);
}
function flower(c, x, y, petal, s = 1) {
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU;
    circ(c, x + Math.cos(a) * 5 * s, y + Math.sin(a) * 5 * s, 4.4 * s, petal);
  }
  circ(c, x, y, 3.4 * s, '#ffd94d');
}
function star(c, x, y, r, col = '#ffe9a3') {
  poly(c, [[x, y - r], [x + r * .28, y - r * .28], [x + r, y], [x + r * .28, y + r * .28],
           [x, y + r], [x - r * .28, y + r * .28], [x - r, y], [x - r * .28, y - r * .28]], col);
}

/* ---------------- Level 1: Sunset Harbor ---------------- */
function harbor(c, side) {
  const D = (id) => side === 1 && id; // side 1 carries the changes
  rect(c, 0, 0, PW, PH, grad(c, 0, 330, [[0, '#7ec8e8'], [.55, '#bfe6f2'], [1, '#ffe3b3']]));
  // sun + glow
  const sunCol = D(1) ? '#ff8c42' : '#ffd94d';
  circ(c, 452, 84, 52, 'rgba(255,214,90,.35)');
  circ(c, 452, 84, D(1) ? 34 : 40, sunCol);
  cloud(c, 108, 66, 1); cloud(c, 300, 44, .75);
  if (!D(2)) cloud(c, 205, 112, .62);              // diff: small cloud vanishes
  bird(c, 150, 140, 1); bird(c, 196, 122, .8);
  if (!D(3)) bird(c, 352, 128, .9);                // diff: one bird missing
  // distant hills
  poly(c, [[0, 300], [90, 238], [190, 300]], '#7fb08a');
  poly(c, [[120, 300], [250, 222], [380, 300]], '#679c78');
  // sea
  rect(c, 0, 298, PW, 132, grad(c, 298, 430, [[0, '#3fa7c4'], [1, '#1d6f96']]));
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.4; c.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = (i * 83) % 540 + 8, y = 314 + (i * 37) % 104;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y - 5, x + 24, y); c.stroke();
  }
  ell(c, 452, 330, 46, 7, 'rgba(255,217,77,.5)'); ell(c, 452, 356, 34, 6, 'rgba(255,217,77,.4)');
  ell(c, 452, 384, 24, 5, 'rgba(255,217,77,.32)');
  // lighthouse on rocks (left)
  poly(c, [[0, 430], [0, 372], [58, 344], [118, 372], [132, 430]], '#5d6b7a');
  poly(c, [[0, 430], [30, 384], [84, 398], [110, 430]], '#48545f');
  const stripe = D(4) ? '#15917b' : '#e8483f';    // diff: stripes change colour
  poly(c, [[46, 356], [86, 356], [80, 196], [52, 196]], '#fdf6ec');
  poly(c, [[49, 322], [83, 322], [81, 288], [51, 288]], stripe);
  poly(c, [[52, 254], [80, 254], [79, 224], [53, 224]], stripe);
  rect(c, 48, 182, 36, 16, '#33415e'); rr(c, 54, 152, 24, 32, 4, '#ffe9a3');
  tri(c, 44, 154, 88, 154, 66, 126, '#33415e');
  circ(c, 66, 168, 7, '#fff3c4');
  rr(c, 60, 326, 13, 30, 6, '#33415e');
  // cottages (right shore)
  poly(c, [[368, 430], [392, 356], [560, 340], [560, 430]], '#8a9a5b');
  const cottage = (x, y, wall, roof, lit) => {
    rect(c, x, y, 74, 56, wall);
    tri(c, x - 8, y + 2, x + 82, y + 2, x + 37, y - 34, roof);
    rr(c, x + 28, y + 24, 18, 32, 3, '#6b4632');
    rect(c, x + 8, y + 14, 15, 15, lit ? '#ffd94d' : '#bfe6f2');
    rect(c, x + 52, y + 14, 15, 15, '#bfe6f2');
    line(c, x + 15, y + 14, x + 15, y + 29, '#fff', 2);
  };
  cottage(402, 330, '#fdf0d5', '#c65b39', false);
  cottage(486, 344, '#d9ecf7', '#3f6d8e', D(5));   // diff: window lights up
  pine(c, 386, 356, .62); pine(c, 548, 352, .55);
  // sailboat (centre)
  const bx = 238, by = 372;
  line(c, bx, by - 96, bx, by + 6, '#6b4632', 5);
  tri(c, bx + 4, by - 92, bx + 4, by - 12, bx + 58, by - 12, D(6) ? '#ff7b9c' : '#ffffff'); // diff: sail colour
  tri(c, bx - 4, by - 84, bx - 4, by - 12, bx - 44, by - 12, '#ffe3b3');
  if (!D(7)) poly(c, [[bx, by - 96], [bx + 26, by - 88], [bx, by - 79]], '#e8483f'); // diff: flag gone
  poly(c, [[bx - 56, by], [bx + 66, by], [bx + 46, by + 26], [bx - 36, by + 26]], '#8a4b2a');
  rect(c, bx - 56, by - 4, 122, 7, '#c65b39');
  ell(c, bx + 4, by + 34, 62, 6, 'rgba(255,255,255,.35)');
  // small rowboat + buoy
  poly(c, [[128, 404], [196, 404], [182, 424], [142, 424]], '#3f6d8e');
  line(c, 150, 402, 128, 384, '#6b4632', 4);
  circ(c, 330, 418, 11, D(8) ? '#ffd94d' : '#e8483f'); rect(c, 324, 404, 12, 7, '#fff'); // diff: buoy colour
  // beach foreground
  poly(c, [[0, PH], [0, 442], [180, 428], [380, 446], [560, 434], [560, PH]], '#f7dc9f');
  // umbrella + towel
  line(c, 96, 492, 108, 436, '#8a4b2a', 4);
  const umb = D(9) ? '#15917b' : '#ff7b9c';        // diff: umbrella colour (8th used below)
  c.fillStyle = umb; c.beginPath(); c.arc(108, 438, 46, Math.PI, TAU); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(108, 438);
  c.arc(108, 438, 46, Math.PI * 1.22, Math.PI * 1.45); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(108, 438); c.arc(108, 438, 46, Math.PI * 1.66, Math.PI * 1.88); c.closePath(); c.fill();
  rr(c, 150, 468, 74, 20, 5, '#3fa7c4'); rr(c, 150, 475, 74, 6, 3, '#fff');
  circ(c, 470, 472, 15, '#ff7b9c'); // beach ball
  c.fillStyle = '#fff'; c.beginPath(); c.arc(470, 472, 15, -.6, .9); c.lineTo(470, 472); c.fill();
  circ(c, 268, 476, 8, '#f2a65a'); star(c, 310, 482, 10, '#ff9e6d');
  flower(c, 520, 452, '#ff7b9c'); flower(c, 40, 470, '#ffffff');
}

/* ---------------- Level 2: Pinewood Cabin ---------------- */
function cabin(c, side) {
  const D = (id) => side === 1 && id;
  rect(c, 0, 0, PW, PH, grad(c, 0, 300, [[0, '#a8d8f0'], [.7, '#dff2fb'], [1, '#fff3d6']]));
  circ(c, 84, 72, 34, '#ffd94d'); circ(c, 84, 72, 46, 'rgba(255,217,77,.3)');
  cloud(c, 250, 58, .9); cloud(c, 452, 92, .8);
  bird(c, 330, 120, .9); bird(c, 376, 104, .75);
  // mountains
  poly(c, [[-10, 310], [130, 130], [270, 310]], '#8fa8c8');
  poly(c, [[96, 172], [130, 130], [166, 174], [146, 162], [130, 178], [114, 160]], D(1) ? '#8fa8c8' : '#ffffff'); // diff: snowcap melts
  poly(c, [[190, 310], [360, 108], [530, 310]], '#7b96bd');
  poly(c, [[318, 152], [360, 108], [404, 154], [380, 140], [360, 158], [340, 138]], '#ffffff');
  poly(c, [[400, 310], [510, 180], [580, 310]], '#93b183');
  // meadow
  rect(c, 0, 300, PW, 200, grad(c, 300, PH, [[0, '#8fce6e'], [1, '#5da24e']]));
  ell(c, 120, 470, 190, 44, 'rgba(255,255,255,.14)'); ell(c, 460, 430, 170, 38, 'rgba(0,0,0,.06)');
  // path
  poly(c, [[268, PH], [292, 398], [322, 398], [368, PH]], '#e8d3a2');
  ell(c, 306, 452, 22, 7, '#d9bd85'); ell(c, 322, 478, 28, 8, '#d9bd85');
  // cabin
  const x = 196, y = 282;
  rect(c, x + 108, y - 92, 26, 52, '#9a8a7a'); // chimney
  if (!D(2)) { circ(c, x + 122, y - 108, 11, 'rgba(255,255,255,.9)'); circ(c, x + 136, y - 128, 15, 'rgba(255,255,255,.8)'); circ(c, x + 154, y - 150, 19, 'rgba(255,255,255,.65)'); }
  else { circ(c, x + 122, y - 108, 11, 'rgba(255,255,255,.9)'); } // diff: less smoke
  rect(c, x, y, 176, 116, '#a06a42');
  for (let i = 0; i < 5; i++) rect(c, x, y + 12 + i * 22, 176, 4, 'rgba(0,0,0,.16)');
  poly(c, [[x - 18, y + 4], [x + 194, y + 4], [x + 88, y - 74]], '#7a3f2a');
  poly(c, [[x - 18, y + 4], [x + 194, y + 4], [x + 176, y - 12], [x, y - 12]], '#8f4c32');
  rr(c, x + 70, y + 46, 38, 70, 14, D(3) ? '#2e7d5b' : '#c0392b'); // diff: door colour
  circ(c, x + 99, y + 84, 4, '#ffd94d');
  const win = (wx) => {
    rr(c, wx, y + 34, 42, 42, 5, '#ffe9a3');
    rect(c, wx, y + 34, 42, 12, D(4) ? '#7ec8e8' : '#ff7b9c'); // diff: curtains (both windows)
    line(c, wx + 21, y + 34, wx + 21, y + 76, '#a06a42', 4);
    line(c, wx, y + 55, wx + 42, y + 55, '#a06a42', 4);
    rr(c, wx - 3, y + 76, 48, 9, 3, '#7a3f2a');
    flower(c, wx + 9, y + 72, '#ff7b9c', .8); flower(c, wx + 32, y + 72, '#ffd94d', .8);
  };
  win(x + 14); win(x + 122);
  circ(c, x + 88, y - 30, 15, '#ffe9a3'); line(c, x + 88, y - 45, x + 88, y - 15, '#a06a42', 3);
  // apple tree (left)
  rect(c, 92, 356, 14, 74, '#6b4632');
  circ(c, 99, 300, 58, '#3e8e4f'); circ(c, 58, 330, 40, '#357a43'); circ(c, 140, 330, 42, '#46a05a');
  const apples = [[72, 282], [112, 268], [134, 306], [84, 326], [118, 338], [52, 310]];
  apples.forEach(([ax, ay], i) => { if (!(D(5) && i === 2)) circ(c, ax, ay, 8, '#e8483f'); });
  // diff: one apple missing (5)
  // pines + birdhouse
  pine(c, 448, 420, 1.05); pine(c, 512, 436, .85); pine(c, 36, 448, .8);
  line(c, 424, 452, 424, 392, '#6b4632', 6);
  rr(c, 406, 356, 36, 38, 4, D(7) ? '#7ec8e8' : '#f2a65a'); // diff: birdhouse colour
  tri(c, 400, 358, 448, 358, 424, 334, '#7a3f2a'); circ(c, 424, 374, 8, '#33415e');
  // deer (right meadow)
  const dx = 478, dy = 452;
  ell(c, dx, dy - 26, 34, 20, '#c98d5a'); circ(c, dx + 36, dy - 48, 14, '#d29a66');
  ell(c, dx + 48, dy - 42, 10, 7, '#e8c39a'); circ(c, dx + 40, dy - 52, 2.6, '#26303c');
  line(c, dx + 30, dy - 60, dx + 22, dy - 84, '#8a5a34', 4); line(c, dx + 24, dy - 74, dx + 12, dy - 80, '#8a5a34', 3.4);
  if (!D(8)) { line(c, dx + 40, dy - 60, dx + 44, dy - 86, '#8a5a34', 4); line(c, dx + 43, dy - 76, dx + 54, dy - 84, '#8a5a34', 3.4); } // diff: antler missing
  [[-22, 0], [-8, 0], [16, 0], [28, 0]].forEach(([ox]) => line(c, dx + ox, dy - 12, dx + ox, dy + 22, '#b57e4e', 6));
  circ(c, dx - 12, dy - 32, 5, '#fff'); circ(c, dx + 6, dy - 22, 4.4, '#fff');
  // fence, mushrooms, flowers
  for (let i = 0; i < 5; i++) { const fx = 150 + i * 34; if (D(9) && i === 3) continue; rr(c, fx, 432, 9, 34, 3, '#c9a876'); } // diff: fence post gone
  line(c, 148, 444, 292, 444, '#b8935f', 5);
  const mush = (mx, my, s) => { rect(c, mx - 4 * s, my, 8 * s, 12 * s, '#fdf0d5'); c.fillStyle = '#e8483f'; c.beginPath(); c.arc(mx, my + 2 * s, 13 * s, Math.PI, TAU); c.fill(); circ(c, mx - 5 * s, my - 5 * s, 2.6 * s, '#fff'); circ(c, mx + 5 * s, my - 3 * s, 2.2 * s, '#fff'); };
  mush(176, 478, 1); if (!D(10)) mush(206, 486, .75); // diff: mushroom missing
  const cols = ['#ff7b9c', '#ffd94d', '#ffffff', '#c39bd3'];
  for (let i = 0; i < 22; i++) flower(c, 18 + (i * 97) % 530, 420 + (i * 53) % 66, cols[i % 4], .85);
  // rabbit
  ell(c, 128, 466, 17, 12, '#e8e4da'); circ(c, 143, 456, 10, '#f2eee4');
  ell(c, 139, 438, 4.4, 13, '#f2eee4', -.25); ell(c, 148, 439, 4.4, 13, '#e8e4da', .2);
  circ(c, 146, 455, 2.2, '#26303c'); circ(c, 112, 462, 6, '#fff');
}

/* ---------------- Level 3: Lantern Night Market ---------------- */
function market(c, side) {
  const D = (id) => side === 1 && id;
  rect(c, 0, 0, PW, PH, grad(c, 0, 360, [[0, '#141b3d'], [.6, '#2b2a5e'], [1, '#4a3566']]));
  for (let i = 0; i < 70; i++) {
    const x = (i * 137) % 552 + 4, y = (i * 61) % 210 + 8;
    if (D(1) && i === 17) continue; // diff handled by big star below
    circ(c, x, y, i % 5 === 0 ? 2.2 : 1.3, 'rgba(255,255,255,.85)');
  }
  if (!D(1)) star(c, 150, 66, 13); // diff: bright star vanishes
  // moon
  circ(c, 486, 70, 34, '#f7ead0');
  if (D(2)) circ(c, 472, 62, 30, '#1b2148'); // diff: crescent instead of full
  circ(c, 474, 82, 6, 'rgba(0,0,0,.08)'); circ(c, 498, 56, 4.6, 'rgba(0,0,0,.08)');
  // ferris wheel (left)
  const fx = 128, fy = 196, fr = 104;
  line(c, fx, fy, fx - 52, 372, '#5a6b9a', 7); line(c, fx, fy, fx + 52, 372, '#5a6b9a', 7);
  c.strokeStyle = '#8fa3d9'; c.lineWidth = 5; c.beginPath(); c.arc(fx, fy, fr, 0, TAU); c.stroke();
  c.lineWidth = 2.6; c.beginPath(); c.arc(fx, fy, fr - 26, 0, TAU); c.stroke();
  const cabCols = ['#ff7b9c', '#ffd94d', '#3fa7c4', '#8fce6e', '#c39bd3', '#f2a65a', '#ff7b9c', '#3fa7c4'];
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU + .4, px = fx + Math.cos(a) * fr, py = fy + Math.sin(a) * fr;
    line(c, fx, fy, px, py, 'rgba(143,163,217,.8)', 2.6);
    if (D(3) && i === 5) continue; // diff: one cabin missing
    const col = (D(4) && i === 1) ? '#ffffff' : cabCols[i]; // diff: cabin colour
    rr(c, px - 14, py - 2, 28, 22, 7, col); rect(c, px - 9, py + 3, 18, 9, 'rgba(20,27,61,.75)');
    circ(c, px, py - 6, 3.4, '#ffe9a3');
  }
  circ(c, fx, fy, 13, '#ffd94d'); circ(c, fx, fy, 6, '#f2a65a');
  // buildings
  const building = (x, w, h, col, litSeed) => {
    rect(c, x, 372 - h, w, h, col);
    for (let r = 0; r < Math.floor(h / 34); r++) for (let q = 0; q < Math.floor(w / 26); q++) {
      const lit = (r * 7 + q * 3 + litSeed) % 3 !== 0;
      rect(c, x + 9 + q * 26, 372 - h + 12 + r * 34, 14, 18, lit ? '#ffd94d' : '#232a52');
    }
  };
  building(258, 86, 196, '#2e3560', 1);
  building(352, 76, 150, '#3a2f5e', 2);
  building(436, 96, 224, '#2a3057', 0);
  if (D(5)) rect(c, 436 + 9 + 26, 372 - 224 + 12, 14, 18, '#232a52'); // diff: one window dark
  // cat on roof
  const cx = 472, cy = 148;
  ell(c, cx, cy, 17, 10, '#1c2138'); circ(c, cx + 15, cy - 8, 9, '#1c2138');
  tri(c, cx + 8, cy - 14, cx + 12, cy - 24, cx + 15, cy - 14, '#1c2138');
  tri(c, cx + 16, cy - 15, cx + 21, cy - 24, cx + 23, cy - 13, '#1c2138');
  c.strokeStyle = '#1c2138'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(cx - 16, cy); c.quadraticCurveTo(cx - 30, cy - 16, cx - 24, cy - 30); c.stroke();
  circ(c, cx + 18, cy - 9, 1.9, '#ffd94d');
  // lantern strings
  const lantern = (x, y, col, s = 1) => {
    ell(c, x, y, 13 * s, 16 * s, col); ell(c, x, y, 7 * s, 16 * s, 'rgba(255,255,255,.28)');
    rect(c, x - 5 * s, y - 19 * s, 10 * s, 5 * s, '#8a4b2a'); line(c, x, y + 16 * s, x, y + 26 * s, '#ffd94d', 2.4);
  };
  const string = (x0, y0, x1, y1, sag, cols, skipIdx = -1, recolorIdx = -1) => {
    c.strokeStyle = 'rgba(255,233,163,.65)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1); c.stroke();
    cols.forEach((col, i) => {
      if (i === skipIdx) return;
      const t = (i + .5) / cols.length;
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * (x0 + x1) / 2 + t * t * x1;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag) + t * t * y1;
      lantern(x, y + 20, i === recolorIdx ? '#3fa7c4' : col, .92);
    });
  };
  string(238, 120, 548, 96, 64, ['#ff5a4e', '#ffd94d', '#ff7b9c', '#f2a65a', '#ff5a4e'], D(7) ? 2 : -1); // diff: lantern missing
  string(20, 330, 250, 306, 40, ['#ffd94d', '#ff5a4e', '#3fa7c4', '#ff7b9c'], -1, D(8) ? 0 : -1);      // diff: lantern colour
  // ground + stalls
  rect(c, 0, 372, PW, 128, grad(c, 372, PH, [[0, '#3d2c50'], [1, '#2a1e3d']]));
  ell(c, 280, 470, 280, 30, 'rgba(255,180,90,.14)');
  const stall = (x, awnA, awnB, goods) => {
    rect(c, x + 6, 404, 8, 66, '#6b4632'); rect(c, x + 122, 404, 8, 66, '#6b4632');
    for (let i = 0; i < 6; i++) poly(c, [[x + i * 23, 404], [x + i * 23 + 23, 404], [x + i * 23 + 17, 374], [x + i * 23 + 6, 374]], i % 2 ? awnB : awnA);
    rect(c, x + 2, 404, 132, 8, '#8a4b2a');
    rr(c, x + 4, 438, 128, 34, 4, '#7a4a30');
    goods.forEach(([gx, gy, col, r]) => circ(c, x + gx, gy, r, col));
    lantern(x + 18, 428, '#ff5a4e', .62); lantern(x + 118, 428, '#ffd94d', .62);
  };
  stall(36, D(9) ? '#3fa7c4' : '#ff5a4e', '#fdf6ec', // diff: awning colour
    [[34, 430, '#f2a65a', 10], [56, 432, '#e8483f', 10], [78, 430, '#ffd94d', 10], [100, 432, '#8fce6e', 10], [45, 418, '#ff7b9c', 9], [88, 418, '#f2a65a', 9]]);
  stall(216, '#15917b', '#fdf6ec',
    [[34, 430, '#c39bd3', 10], [56, 432, '#ff7b9c', 10], [78, 430, '#3fa7c4', 10], [100, 432, '#ffd94d', 10], [66, 418, '#ffffff', 9]]);
  stall(396, '#f2a65a', '#fdf6ec',
    [[34, 430, '#e8483f', 10], [56, 432, '#ffd94d', 10], [78, 430, '#8fce6e', 10], [100, 432, '#ff7b9c', 10], [45, 418, '#3fa7c4', 9], [88, 418, '#c39bd3', 9]]);
  // balloon seller balloon
  if (!D(10)) { ell(c, 372, 330, 19, 24, '#ff7b9c'); tri(c, 366, 352, 378, 352, 372, 360, '#ff7b9c'); line(c, 372, 360, 366, 398, 'rgba(255,255,255,.7)', 2); } // diff: balloon gone
  // people silhouettes
  const person = (x, y, col, s = 1) => {
    circ(c, x, y - 34 * s, 10 * s, '#f2c9a0');
    poly(c, [[x - 13 * s, y + 16 * s], [x + 13 * s, y + 16 * s], [x + 8 * s, y - 22 * s], [x - 8 * s, y - 22 * s]], col);
  };
  person(196, 462, '#3fa7c4'); person(372, 466, '#ff7b9c', .92); person(548, 460, '#8fce6e', .85);
}

export const LEVELS = [
  {
    name: 'Sunset Harbor', draw: harbor, time: 150,
    diffs: [
      { x: 452, y: 84, r: 44, label: 'The sun changed colour' },
      { x: 205, y: 112, r: 40, label: 'A small cloud vanished' },
      { x: 352, y: 128, r: 30, label: 'One bird flew away' },
      { x: 66, y: 268, r: 42, label: 'Lighthouse stripes changed' },
      { x: 502, y: 366, r: 30, label: 'A cottage window lit up' },
      { x: 266, y: 322, r: 42, label: 'The sail turned pink' },
      { x: 248, y: 284, r: 30, label: 'The boat flag is gone' },
      { x: 330, y: 418, r: 28, label: 'The buoy changed colour' },
      { x: 108, y: 430, r: 48, label: 'The beach umbrella changed' },
    ],
  },
  {
    name: 'Pinewood Cabin', draw: cabin, time: 150,
    diffs: [
      { x: 130, y: 152, r: 40, label: 'The snowcap melted' },
      { x: 340, y: 150, r: 44, label: 'Less chimney smoke' },
      { x: 285, y: 364, r: 40, label: 'The door changed colour' },
      { x: 231, y: 322, r: 34, label: 'Window curtains changed', hx: 339, hy: 322, hr: 34 },
      { x: 134, y: 306, r: 30, label: 'One apple is missing' },
      { x: 424, y: 372, r: 38, label: 'The birdhouse changed colour' },
      { x: 512, y: 380, r: 40, label: 'The deer lost an antler' },
      { x: 255, y: 448, r: 32, label: 'A fence post is gone' },
      { x: 206, y: 486, r: 28, label: 'A mushroom vanished' },
    ],
  },
  {
    name: 'Lantern Night Market', draw: market, time: 180,
    diffs: [
      { x: 150, y: 66, r: 30, label: 'The bright star vanished' },
      { x: 486, y: 70, r: 42, label: 'The moon became a crescent' },
      { x: 89, y: 104, r: 36, label: 'A ferris-wheel cabin is missing' },
      { x: 167, y: 296, r: 36, label: 'One cabin turned white' },
      { x: 471, y: 169, r: 30, label: 'A window went dark' },
      { x: 394, y: 150, r: 36, label: 'A lantern is missing' },
      { x: 49, y: 358, r: 36, label: 'A lantern changed colour' },
      { x: 104, y: 390, r: 44, label: 'The stall awning changed' },
      { x: 372, y: 338, r: 40, label: 'The balloon floated away' },
    ],
  },
];
