'use strict';
// ภาพวาดสำเร็จรูปและพื้นผิว วาดด้วย canvas ล้วน ไม่มีไฟล์ภาพภายนอก
const TAU = Math.PI * 2;
function rng(seed) {
  let a = (seed | 0) + 0x6d2b79f5;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function shape(c, d, fill, stroke, lw) {
  const p = new Path2D(d);
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(p); }
  return p;
}
function oval(c, x, y, rx, ry, fill, stroke, lw) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.stroke(); }
}
function box(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function line(c, pts, col, lw) {
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
  c.strokeStyle = col; c.lineWidth = lw || 1; c.stroke();
}

// ทรงผม 6 แบบ: d = ผมหน้า, b = ผมหลัง
const HAIR = [
  { d: 'M27 47C24 20 38 11 52 12C70 12 77 24 73 47C71 38 69 34 66 31C54 34 40 32 33 30C30 35 28 40 27 47Z' },
  { d: 'M27 46C23 18 42 8 56 12C72 13 77 28 73 46C71 38 70 35 67 32C58 30 50 26 45 23C40 30 33 34 30 36Z' },
  { d: 'M27 48C24 24 36 15 50 15C64 15 76 24 73 48L70 36C62 26 38 26 30 36Z' },
  { d: 'M26 50C20 18 40 8 52 10C72 9 80 26 74 50C71 40 68 35 63 27C52 38 38 38 31 36C28 41 27 45 26 50Z', b: 'M22 52C17 14 40 6 51 7C74 6 84 26 78 54C80 74 78 84 74 92L26 92C21 82 21 70 22 52Z' },
  { d: 'M27 46C25 30 28 26 31 24C30 32 30 38 29 44ZM73 46C75 30 72 26 69 24C70 32 70 38 71 44Z' },
  { d: 'M27 46C26 20 40 14 50 14C62 14 75 20 73 46C70 34 62 27 50 27C38 27 30 34 27 46Z', b: 'M24 50C19 17 40 9 51 9C72 8 83 24 76 52C78 62 77 69 73 75L27 75C23 68 22 60 24 50Z' },
];
const SKIN = [['#c98f66', '#a86f49'], ['#dba77f', '#b9825b'], ['#b17850', '#8d5a38'], ['#e3b792', '#c08f69']];
const SHIRT = ['#2b3036', '#7a2a26', '#33506b', '#5c6149', '#b58a35', '#494049'];

function portrait(c, seed, plain) {
  const r = rng(seed * 97 + 5), h = HAIR[seed % 6], [sk, sh] = SKIN[(seed * 3 + 1) % 4], shirt = SHIRT[(seed * 5) % 6];
  const grey = seed % 6 === 4 || seed % 5 === 4, hair = grey ? '#8b8780' : ['#1f1a18', '#2b2019', '#17151a'][seed % 3];
  if (!plain) {
    box(c, 0, 0, 100, 120, '#e4e6e5'); box(c, 0, 0, 100, 50, '#eceeed');
    c.font = '600 7px Sarabun,sans-serif'; c.fillStyle = '#7d8385'; c.textAlign = 'left';
    for (let i = 0; i < 6; i++) { const y = 12 + i * 18; line(c, [[0, y], [100, y]], i % 2 ? '#c5caca' : '#8f9696', i % 2 ? .5 : .9); if (!(i % 2)) { c.fillText(180 - i * 10, 3, y - 2); c.fillText(180 - i * 10, 84, y - 2); } }
  }
  if (h.b) shape(c, h.b, hair);
  shape(c, 'M2 121C4 98 22 92 38 88L62 88C78 92 96 98 98 121Z', shirt);
  shape(c, 'M62 88C78 92 96 98 98 121L70 121Z', 'rgba(0,0,0,.22)');
  shape(c, 'M40 70L40 89C44 97 56 97 60 89L60 70Z', sh);
  if (seed % 3 === 0 || seed % 7 === 0) { shape(c, 'M38 87L50 103L62 87L68 93L54 112L50 104L46 112L32 93Z', '#eceae2'); shape(c, 'M47 104L53 104L55 121L45 121Z', '#6f2320'); }
  else shape(c, 'M38 87C42 99 58 99 62 87L66 90C60 105 40 105 34 90Z', 'rgba(255,255,255,.2)');
  oval(c, 27, 52, 4, 7, sk); oval(c, 73, 52, 4, 7, sh);
  const jaw = 30 + r() * 5;
  const face = shape(c, `M28 44C27 22 38 17 50 17C62 17 73 22 72 44C72 62 68 ${jaw + 40} 50 ${jaw + 48}C32 ${jaw + 40} 28 62 28 44Z`, sk);
  c.save(); c.clip(face); shape(c, 'M58 10C66 40 62 60 54 90L90 90L90 10Z', sh); c.globalAlpha = .45; shape(c, 'M30 60C36 66 40 66 43 62C40 72 36 76 34 78Z', sh); c.restore();
  shape(c, h.d, hair);
  const ink = '#241a17', brow = grey ? '#6e6a64' : hair;
  c.lineCap = 'round';
  const t = (r() - .5) * 4;
  line(c, [[34, 43 + t], [40, 41], [46, 43]], brow, 2.3); line(c, [[54, 43], [60, 41], [66, 43 + t]], brow, 2.3);
  for (const x of [40, 60]) { oval(c, x, 49, 4.6, 2.3, '#f3ece2'); oval(c, x, 49, 2.1, 2.2, ink); line(c, [[x - 5, 48.5], [x, 46.4], [x + 5, 48.5]], ink, 1.1); }
  line(c, [[51, 50], [54, 60], [47, 61]], 'rgba(70,35,20,.7)', 1.3);
  const m = (r() - .6) * 3;
  line(c, [[42, 69 - m], [50, 69], [58, 69 - m]], '#6d3028', 1.7);
  const beard = seed % 6 !== 3 && seed % 6 !== 5; // ทรงผมยาว/บ๊อบไม่มีหนวดเครา
  if (beard && seed % 4 === 1) shape(c, 'M39 67C43 61 48 62 50 64C52 62 57 61 61 67C56 65 53 66 50 66C47 66 44 65 39 67Z', brow);
  if (beard && seed % 5 === 2) shape(c, 'M43 74C47 72 53 72 57 74L54 82L46 82Z', brow);
  if (seed % 4 === 2) { c.strokeStyle = '#1b1b1f'; c.lineWidth = 1.6; c.strokeRect(33, 44.5, 14, 9.5); c.strokeRect(53, 44.5, 14, 9.5); line(c, [[47, 48], [53, 48]], '#1b1b1f', 1.6); }
  if (grey) { line(c, [[36, 58], [40, 60]], 'rgba(70,35,20,.45)', .9); line(c, [[60, 60], [64, 58]], 'rgba(70,35,20,.45)', .9); line(c, [[40, 32], [60, 32]], 'rgba(70,35,20,.35)', .9); }
}
function gear(c, x, y, r, n, col) {
  c.beginPath();
  for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * TAU, q = (i % 4) < 2 ? r : r * .86; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  c.closePath(); c.strokeStyle = col; c.lineWidth = 1.2; c.stroke();
  oval(c, x, y, r * .68, r * .68, null, col, .7); oval(c, x, y, r * .16, r * .16, null, col, 1.2);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; line(c, [[x + Math.cos(a) * r * .16, y + Math.sin(a) * r * .16], [x + Math.cos(a) * r * .68, y + Math.sin(a) * r * .68]], col, .9); }
}
function clockFace(c, x, y, r, seed, col) {
  oval(c, x, y, r, r, '#f7f3e8', col, r * .09);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(c, [[x + Math.cos(a) * r * .72, y + Math.sin(a) * r * .72], [x + Math.cos(a) * r * .85, y + Math.sin(a) * r * .85]], col, r * .05); }
  const g = rng(seed * 31 + 7), a = g() * TAU, b = g() * TAU; c.lineCap = 'round';
  line(c, [[x, y], [x + Math.cos(a) * r * .45, y + Math.sin(a) * r * .45]], col, r * .1);
  line(c, [[x, y], [x + Math.cos(b) * r * .68, y + Math.sin(b) * r * .68]], col, r * .06);
}

const ART = {
  face: { n: 'ใบหน้า', w: 100, h: 120, f: (c, s) => portrait(c, s) },
  portrait: { n: 'ภาพเหมือน', w: 100, h: 120, f(c, s) {
    box(c, 0, 0, 100, 120, '#e9e4d6'); const g = rng(s * 13 + 1); for (let y = 2; y < 120; y += 2.6) { const q = 10 + g() * 26; box(c, 0, y, q, .9, '#4a443d'); box(c, 100 - 8 - g() * 24, y, 34, .9, '#4a443d'); }
    portrait(c, s, true);
  } },
  unknown: { n: 'ไม่ทราบตัว', w: 100, h: 120, f(c) {
    box(c, 0, 0, 100, 120, '#ccd5e2'); oval(c, 50, 48, 21, 21, '#7e90ae'); shape(c, 'M12 121C14 90 32 82 50 82C68 82 86 90 88 121Z', '#7e90ae');
    c.fillStyle = '#fff'; c.font = '700 32px Sarabun,sans-serif'; c.textAlign = 'center'; c.fillText('?', 50, 59);
  } },
  group: { n: 'กลุ่มคน', w: 200, h: 130, f(c, s) {
    box(c, 0, 0, 200, 130, '#d5d2c6'); box(c, 0, 96, 200, 34, '#a9a493');
    [[2, 8, .72], [50, 2, .72], [98, 5, .72], [140, 9, .7], [22, 42, .8], [76, 40, .82], [124, 44, .8]].forEach(([x, y, k], i) => { c.save(); c.translate(x, y); c.scale(k, k); portrait(c, s + i * 2 + 1, true); c.restore(); });
  } },
  family: { n: 'ผังตระกูล', w: 200, h: 420, f(c, s) {
    box(c, 0, 0, 200, 420, '#eee9dc');
    [[42, 52], [100, 46], [158, 52], [42, 146], [158, 146]].forEach(([x, y], i) => { c.save(); c.beginPath(); c.ellipse(x, y, 25, 37, 0, 0, TAU); c.clip(); box(c, x - 30, y - 40, 60, 80, '#cfc8b5'); c.translate(x - 32, y - 34); c.scale(.64, .64); portrait(c, s + i, true); c.restore(); oval(c, x, y, 25, 37, null, '#28211c', 2.2); });
    clockFace(c, 100, 140, 24, 4, '#28211c');
    c.save(); c.translate(-8, 210); c.scale(1.18, 1.75); portrait(c, s + 7, true); c.restore();
    c.save(); c.translate(88, 226); c.scale(1.12, 1.62); portrait(c, s + 8, true); c.restore();
  } },
  clock: { n: 'นาฬิกา', w: 60, h: 50, f(c, s) { box(c, 0, 0, 60, 50, ['#f3f0e6', '#f0dfa6', '#eceae4', '#f2cf9d'][s % 4]); clockFace(c, 30, 25, 18, s, '#2a2320'); } },
  tower: { n: 'หอนาฬิกา', w: 120, h: 160, f(c) {
    box(c, 0, 0, 120, 160, '#eeebe2'); const k = '#38332f';
    shape(c, 'M60 12V28M46 42C46 22 74 22 74 42Z', '#d4cdbd', k, 1.4); shape(c, 'M40 42H80V74H40Z', '#e2dccd', k, 1.4); clockFace(c, 60, 58, 12, 3, k);
    shape(c, 'M34 74H86V80H34ZM38 80H82V132H38ZM28 132H92V140H28ZM22 140H98V152H22Z', '#e2dccd', k, 1.4); shape(c, 'M66 42H80V74H86V80H82V132H92V140H98V152H70Z', 'rgba(50,40,30,.2)');
    for (let y = 88; y < 128; y += 14) for (let x = 44; x < 78; x += 12) shape(c, `M${x} ${y + 9}V${y + 3}A4 4 0 0 1 ${x + 8} ${y + 3}V${y + 9}Z`, '#4a443e');
  } },
  ship: { n: 'เรือ', w: 160, h: 110, f(c) {
    const g = c.createLinearGradient(0, 0, 0, 110); g.addColorStop(0, '#d9d4c4'); g.addColorStop(1, '#b9b6aa'); c.fillStyle = g; c.fillRect(0, 0, 160, 110);
    box(c, 0, 76, 160, 34, '#8c918c'); shape(c, 'M18 62H146L132 86H32Z', '#26272a'); shape(c, 'M50 62V46H112V62ZM60 46V36H98V46Z', '#ece8dc', '#26272a', 1);
    shape(c, 'M70 36L72 16H84L86 36Z', '#8f2b22'); shape(c, 'M78 14C90 2 110 12 126 4C118 18 96 16 84 17Z', 'rgba(60,60,60,.4)'); for (let x = 56; x < 108; x += 9) oval(c, x, 54, 2, 2, '#26272a');
    for (let i = 0; i < 12; i++) line(c, [[i * 14, 92 + i % 3 * 5], [i * 14 + 16, 92 + i % 3 * 5]], '#c3c6bf', 1);
  } },
  truck: { n: 'รถกระบะ', w: 160, h: 110, f(c) {
    box(c, 0, 0, 160, 110, '#a9b99a'); box(c, 0, 0, 160, 40, '#c4d0c3'); shape(c, 'M0 42C20 20 34 30 46 24C70 12 90 30 112 20C130 14 146 24 160 20V60H0Z', '#64794f'); box(c, 0, 76, 160, 34, '#a08b6d');
    oval(c, 82, 90, 62, 6, 'rgba(30,20,10,.35)'); shape(c, 'M18 58H78V38C80 34 84 32 90 32H112C118 32 122 36 126 44L132 56C142 58 146 62 146 68V82H18Z', '#a8392c'); shape(c, 'M18 70H146V82H18Z', '#7d261d');
    shape(c, 'M85 54V40C85 38 87 37 90 37H100V54ZM104 54V37H111C115 37 117 40 119 44L124 54Z', '#cfdde2'); for (const x of [44, 118]) { oval(c, x, 82, 13, 13, '#1c1b1b'); oval(c, x, 82, 6, 6, '#a9a9a6'); }
  } },
  parcel: { n: 'พัสดุ', w: 120, h: 100, f(c) {
    box(c, 0, 0, 120, 100, '#e5dfd1'); oval(c, 60, 82, 46, 7, 'rgba(60,40,20,.25)'); shape(c, 'M16 40L62 52V88L16 72Z', '#c98f4e'); shape(c, 'M62 52L104 36V68L62 88Z', '#a87238'); shape(c, 'M16 40L58 26L104 36L62 52Z', '#ddab6c');
    shape(c, 'M36 33L82 44L82 56L74 59V47L30 35Z', '#efdcae'); shape(c, 'M70 62L94 52V64L70 75Z', '#f5f2ea'); line(c, [[74, 65], [90, 58]], '#555', 1.2); line(c, [[74, 69], [86, 64]], '#555', 1.2);
  } },
  orchid: { n: 'กล้วยไม้', w: 160, h: 130, f(c, s) {
    const g = rng(s + 3), wall = c.createLinearGradient(0, 0, 0, 100); wall.addColorStop(0, '#d9ddcf'); wall.addColorStop(1, '#b9c2ab'); c.fillStyle = wall; c.fillRect(0, 0, 160, 130); box(c, 0, 104, 160, 26, '#8d6b48'); box(c, 0, 104, 160, 3, '#a98660');
    [[34, '#f3e9f2', '#b04a86'], [80, '#c75a9b', '#7a1f57'], [127, '#f1d56a', '#b0671b']].forEach(([x, petal, core], n) => {
      oval(c, x + 4, 116, 19, 4, 'rgba(40,20,5,.35)'); c.lineCap = 'round';
      for (const a of [-1, -.55, .5, 1]) { c.beginPath(); c.moveTo(x, 90); c.quadraticCurveTo(x + a * 14, 66, x + a * 25, 78); c.strokeStyle = a > 0 ? '#3f6b35' : '#54854a'; c.lineWidth = 6; c.stroke(); }
      const d = n % 2 ? -1 : 1, top = 20 + n * 5; c.beginPath(); c.moveTo(x, 88); c.bezierCurveTo(x - d * 4, 50, x, top, x + d * 21, top + 6); c.strokeStyle = '#4d6b34'; c.lineWidth = 1.8; c.stroke();
      [[-2.6, 38], [2, 14], [11, 3], [21, 7]].forEach(([dx, dy]) => { const X = x + d * dx, Y = top + dy, r0 = g() * TAU; for (let i = 0; i < 5; i++) { const a = r0 + i / 5 * TAU; c.save(); c.translate(X + Math.cos(a) * 4.4, Y + Math.sin(a) * 4.4); c.rotate(a); oval(c, 0, 0, 4.6, 3, petal, 'rgba(60,20,40,.35)', .5); c.restore(); } oval(c, X, Y, 2.3, 2.3, core); });
      shape(c, `M${x - 17} 90H${x + 17}L${x + 12} 117H${x - 12}Z`, '#b9653c'); shape(c, `M${x + 4} 90H${x + 17}L${x + 12} 117H${x + 5}Z`, 'rgba(70,25,5,.28)'); box(c, x - 19, 87, 38, 6, '#cc7a4e');
    });
  } },
  chat: { n: 'แชต', w: 100, h: 100, f(c) { box(c, 0, 0, 100, 100, '#1f9d55'); shape(c, 'M18 22H82Q88 22 88 28V60Q88 66 82 66H46L30 82V66H18Q12 66 12 60V28Q12 22 18 22Z', '#fff'); for (const x of [32, 50, 68]) oval(c, x, 44, 5, 5, '#1f9d55'); } },
  map: { n: 'แผนที่ตำบล', w: 280, h: 280, f(c, s) {
    box(c, 0, 0, 280, 280, '#e9dfc0'); shape(c, 'M190 0C184 50 208 84 206 120C214 170 262 196 280 236V0Z', '#a9c8d2'); shape(c, 'M0 0H190C186 40 200 70 205 100C150 116 90 90 0 124Z', '#d3dbb6'); shape(c, 'M0 204C60 176 120 210 170 190C206 200 230 210 262 208L280 236V280H0Z', '#e8cfb0');
    const g = rng(s + 11), P = []; for (let y = 0; y < 7; y++) { P[y] = []; for (let x = 0; x < 7; x++) P[y][x] = [x * 38 - 6 + g() * 24, y * 46 - 4 + g() * 26]; }
    c.save(); c.clip(new Path2D('M0 0H190C184 50 208 84 206 120C214 170 262 196 280 236V280H0Z'));
    for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) { if (x < 6 && g() > .18) line(c, [P[y][x], P[y][x + 1]], '#a49a78', .8); if (y < 6 && g() > .18) line(c, [P[y][x], P[y + 1][x]], '#a49a78', .8); }
    c.restore(); shape(c, 'M20 280C40 210 110 190 120 130C126 80 100 40 118 0', null, '#c0503a', 1.8); shape(c, 'M190 0C184 50 208 84 206 120C214 170 262 196 280 236', null, '#6d97a5', 1.4);
    for (const q of [93, 187]) { box(c, q, 0, 1.2, 280, 'rgba(255,255,255,.5)'); box(c, q + 1.2, 0, 4, 280, 'rgba(90,70,30,.08)'); box(c, 0, q, 280, 1.2, 'rgba(255,255,255,.5)'); box(c, 0, q + 1.2, 280, 4, 'rgba(90,70,30,.08)'); }
    line(c, [[14, 268], [54, 268]], '#3b332a', 1.6);
  } },
  seamap: { n: 'แผนที่ทะเล', w: 300, h: 190, f(c) {
    box(c, 0, 0, 300, 190, '#e4d9b8'); box(c, 8, 8, 284, 174, '#9fc0b8');
    for (let x = 36; x < 290; x += 36) line(c, [[x, 8], [x, 182]], 'rgba(50,80,80,.25)', .6); for (let y = 34; y < 180; y += 30) line(c, [[8, y], [292, y]], 'rgba(50,80,80,.25)', .6);
    ['M8 8H120C112 24 92 22 84 38C70 34 52 54 34 46C24 52 14 44 8 50Z', 'M62 92C74 74 98 82 110 72C128 74 130 92 120 104C126 122 108 124 100 138C88 134 90 120 76 122C62 118 54 104 62 92Z', 'M176 120C186 108 206 114 214 126C210 142 196 140 188 150C176 146 168 132 176 120Z', 'M292 30V96C276 94 270 80 256 82C246 66 262 58 258 44C268 32 280 38 292 30Z', 'M150 58C156 50 168 54 168 62C162 72 150 70 150 58Z'].forEach(d => shape(c, d, '#ecdfb4', '#8d8258', 1));
    c.setLineDash([5, 4]); shape(c, 'M100 104C140 150 160 100 192 128M192 128C230 110 240 90 262 70', null, '#a22a22', 1.6); c.setLineDash([]);
    oval(c, 258, 150, 17, 17, null, '#5d5a42', 1); shape(c, 'M258 130L262 150L258 170L254 150ZM238 150L258 146L278 150L258 154Z', '#5d5a42');
  } },
  blueprint: { n: 'พิมพ์เขียว', w: 320, h: 220, f(c) {
    box(c, 0, 0, 320, 220, '#2f6bb3'); for (let x = 0; x < 320; x += 10) box(c, x, 0, x % 50 ? .3 : .8, 220, 'rgba(255,255,255,.35)'); for (let y = 0; y < 220; y += 10) box(c, 0, y, 320, y % 50 ? .3 : .8, 'rgba(255,255,255,.35)');
    const w = '#eaf3ff'; c.strokeStyle = w; c.lineWidth = 1.4; c.strokeRect(8, 8, 304, 204);
    gear(c, 104, 98, 56, 24, w); gear(c, 188, 72, 32, 14, w); gear(c, 196, 136, 34, 15, w); gear(c, 250, 104, 27, 12, w); gear(c, 58, 174, 24, 10, w);
    c.setLineDash([6, 4]); line(c, [[104, 20], [104, 204]], w, .8); line(c, [[20, 98], [300, 98]], w, .8); c.setLineDash([]);
    for (const [x, y] of [[286, 40], [286, 170], [150, 196]]) { line(c, [[x - 28, y], [x + 16, y]], w, .8); line(c, [[x - 28, y + 5], [x + 6, y + 5]], w, .8); line(c, [[x - 28, y], [x - 44, y + 12]], w, .8); }
  } },
};

// พื้นกระดาน
const _tiles = {};
function tile(kind) {
  if (_tiles[kind]) return _tiles[kind];
  const s = 512, k = document.createElement('canvas'); k.width = k.height = s; const c = k.getContext('2d'), g = rng(9);
  const put = (n, cols, a, b, ratio) => { for (let i = 0; i < n; i++) { const x = g() * s, y = g() * s, r = a + g() * b, t = g() * TAU; c.fillStyle = cols[g() * cols.length | 0]; for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) { if (x + dx < -9 || x + dx > s + 9 || y + dy < -9 || y + dy > s + 9) continue; c.beginPath(); c.ellipse(x + dx, y + dy, r, r * ratio, t, 0, TAU); c.fill(); } } };
  if (kind === 'cork') { c.fillStyle = '#c08a4e'; c.fillRect(0, 0, s, s); put(900, ['rgba(222,174,112,.35)', 'rgba(150,96,46,.25)'], 4, 8, .7); put(2600, ['#a87238', '#d6a468', '#b57f45', '#cc9857'], 1, 2.4, .6); put(380, ['#74451d', '#855226'], 1, 2.6, .5); }
  else if (kind === 'kraft') { c.fillStyle = '#c79f6c'; c.fillRect(0, 0, s, s); put(1500, ['rgba(226,192,145,.35)', 'rgba(160,118,70,.2)'], 1, 5, .5); put(900, ['rgba(120,82,42,.3)', 'rgba(240,214,170,.4)'], .5, 3, .16); }
  else if (kind === 'crumple') { // รอยยับกระดาษ โปร่งใส ซ้อนทับสีกระดาษ
    for (let i = 0; i < 90; i++) { const x = g() * s, y = g() * s, q = 40 + g() * 90, a = g() * TAU, p = [0, 1, 2].map(j => [Math.cos(a + j * 2.1 + g()) * q, Math.sin(a + j * 2.1 + g()) * q]), lt = g() > .5, e = .008 + g() * .016;
      for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) { c.beginPath(); p.forEach(([u, v], j) => j ? c.lineTo(x + dx + u, y + dy + v) : c.moveTo(x + dx + u, y + dy + v)); c.closePath(); c.fillStyle = lt ? `rgba(255,255,255,${e * 1.6})` : `rgba(95,65,25,${e})`; c.fill(); if (i % 5 === 0) line(c, [[x + dx + p[0][0], y + dy + p[0][1]], [x + dx + p[1][0], y + dy + p[1][1]]], lt ? 'rgba(255,255,255,.2)' : 'rgba(95,65,25,.05)', 1); } }
  }
  else if (kind === 'green') { c.fillStyle = '#2f4a40'; c.fillRect(0, 0, s, s); put(2600, ['rgba(255,255,255,.05)', 'rgba(0,0,0,.09)'], .6, 2, .6); }
  return _tiles[kind] = k;
}
const FERN = (() => { let d = ''; for (let i = 0; i < 7; i++) { const x = i * 6, l = 11 - i * 1.3; d += `M${x} 0Q${x + 3} ${-l * .7} ${x + 9} ${-l}Q${x + 8} ${-l * .3} ${x + 4} 0ZM${x} 0Q${x + 3} ${l * .7} ${x + 9} ${l}Q${x + 8} ${l * .3} ${x + 4} 0Z`; } return new Path2D(d + 'M-6 -.8H46V.8H-6Z'); })();
const BOARDS = { cork: 'ไม้ก๊อก', kraft: 'กระดาษคราฟต์', fern: 'วอลเปเปอร์เฟิร์น', green: 'สักหลาดเขียว' };
function drawBoard(c, S) {
  const { w, h, bg } = S, f = bg === 'kraft' ? 0 : 24;
  if (bg === 'fern') {
    box(c, 0, 0, w, h, '#93432c'); box(c, 0, h * .62, w, h * .38, '#b28a3c'); box(c, 0, h * .62 - 2, w, 4, 'rgba(60,20,5,.35)');
    const g = rng(4);
    for (let y = 44, j = 0; y < h; y += 74, j++) for (let x = (j % 2) * 62 + 30; x < w; x += 124) { const lo = y > h * .62; c.save(); c.translate(x + g() * 22, y + g() * 16); c.rotate(-.6 + g() * 1.1 + (g() > .5 ? Math.PI : 0)); c.scale(.8, .8); c.fillStyle = lo ? '#80672a' : '#b9643b'; c.fill(FERN); c.restore(); }
  } else { c.fillStyle = c.createPattern(tile(own(BOARDS, bg) ? bg : 'cork'), 'repeat'); c.fillRect(0, 0, w, h); }
  if (!f) return;
  const e = 60, sh = (x0, y0, x1, y1, x, y, ww, hh) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(45,20,4,.5)'); g.addColorStop(1, 'rgba(45,20,4,0)'); c.fillStyle = g; c.fillRect(x, y, ww, hh); };
  sh(0, f, 0, f + e, 0, f, w, e); sh(f, 0, f + e, 0, f, 0, e, h); sh(w - f, 0, w - f - e, 0, w - f - e, 0, e, h); sh(0, h - f, 0, h - f - e, 0, h - f - e, w, e);
  const wood = (d, col) => shape(c, d, col);
  wood(`M0 0H${w}L${w - f} ${f}H${f}Z`, '#7a4b26'); wood(`M0 0L${f} ${f}V${h - f}L0 ${h}Z`, '#64391a'); wood(`M${w} 0V${h}L${w - f} ${h - f}V${f}Z`, '#5a3216'); wood(`M0 ${h}L${f} ${h - f}H${w - f}L${w} ${h}Z`, '#6d4120');
  c.strokeStyle = 'rgba(30,12,2,.6)'; c.lineWidth = 2; c.strokeRect(f, f, w - 2 * f, h - 2 * f);
}
