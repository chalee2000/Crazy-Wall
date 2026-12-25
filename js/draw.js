'use strict';
// วาดชิ้นงาน เชือก และตัวหนังสือลงบน canvas (ใช้ชุดเดียวกันทั้งบนจอและตอนส่งออก PNG)
const F = { doc: 'Sarabun,"Noto Sans Thai",Thonburi,sans-serif', hand: 'Mali,"Noto Sans Thai",Thonburi,cursive', head: 'Kanit,"Noto Sans Thai",Thonburi,sans-serif' };
const STR = { red: ['#b3141d', '#e4646a', 'แดง'], black: ['#1d1b1a', '#6a6663', 'ดำ'], yellow: ['#c98f0c', '#f4d06a', 'เหลือง'], blue: ['#1a56a8', '#7fb0ea', 'น้ำเงิน'], green: ['#1e7a45', '#7ccb98', 'เขียว'], purple: ['#6c3a94', '#b991d6', 'ม่วง'], white: ['#d8cdb4', '#fffaf0', 'ขาว'] };
const PINS = { red: ['#c51b26', 'แดง'], blue: ['#1c5fc0', 'น้ำเงิน'], yellow: ['#e0a40e', 'เหลือง'], green: ['#1f8a4c', 'เขียว'], black: ['#2a2827', 'ดำ'], white: ['#e6e4df', 'ขาว'], purple: ['#7a45a8', 'ม่วง'] };
const RED = '#b3141d', INK = '#1f1b18';
const own = (o, k) => k != null && Object.hasOwn(o, k);
let imageOf = () => null; // app.js กำหนด: คืน canvas ของรูปที่ผู้ใช้ใส่
let pushStyle = false;    // หมุดหัวกลม หรือหมุดปัก

// ---------- ตัวหนังสือ ----------
const seg = (() => { try { return new Intl.Segmenter('th', { granularity: 'word' }); } catch { return null; } })();
function words(s) { // ตัดคำไทย โดยไม่หั่นเบอร์โทร/เวลา และไม่ทิ้งวรรคตอนไว้ต้นบรรทัด
  const out = [];
  s.split(/([0-9A-Za-z…][\w\-.,:/…%]*)/).forEach((p, i) => {
    if (!p) return;
    for (const t of i % 2 ? [p] : seg ? Array.from(seg.segment(p), x => x.segment) : p.split(/(\s+)/).filter(Boolean)) {
      const last = out.length - 1;
      if (last >= 0 && (/^[?!)\]}”’»…ๆฯ,.:;%]+$/.test(t) || /^[([{“‘«]+$/.test(out[last]))) out[last] += t; else out.push(t);
    }
  });
  return out;
}
let cache = new Map();
function clearText() { cache = new Map(); }

// มาร์กอัป: "! " ทั้งบรรทัดแดง · !!แดง!! · **หนา** · ==ไฮไลต์== · [ ] ช่องติ๊ก · a | b ตาราง · --- เส้นคั่น
function parse(str) {
  return String(str || '').split('\n').map(l => {
    if (/^\s*-{3,}\s*$/.test(l)) return { rule: true, cells: [[]] };
    const o = { red: false, chk: 0, cells: null }, m = l.match(/^\s*\[( |x|X)?\]\s*/);
    if (m) { o.chk = m[1] && m[1] !== ' ' ? 2 : 1; l = l.slice(m[0].length); }
    if (/^\s*!(?!!)/.test(l)) { o.red = true; l = l.replace(/^\s*!\s*/, ''); }
    let b = false, h = false, r = false;
    o.cells = l.split(/\s*\|\s*/).map(t => { const out = []; for (const p of t.split(/(\*\*|==|!!)/)) { if (p === '**') b = !b; else if (p === '==') h = !h; else if (p === '!!') r = !r; else if (p) out.push({ t: p, b, h, r }); } return out; });
    return o;
  });
}
const plain = s => String(s || '').replace(/^\s*(\[[ xX]?\]\s*)?!(?!!)\s*/gm, '').replace(/\*\*|==|!!/g, '').replace(/\s*\n\s*/g, ' ').trim();
const fnt = (size, bold, fam) => `${bold ? 700 : 400} ${size}px ${F[fam]}`;
function flow(c, runs, w, size, fam, bold) {
  const lines = [[]]; let x = 0; lines.broken = false;
  const put = (t, tw, r) => { if (x + tw > w && x > 0) { lines.push([]); x = 0; if (!t.trim()) return; } lines[lines.length - 1].push({ t, w: tw, r }); x += tw; };
  for (const r of runs) {
    c.font = fnt(size, r.b || bold, fam);
    for (const t of words(r.t)) {
      const tw = c.measureText(t).width;
      if (tw > w && t.length > 1 && (lines.broken = true)) for (const ch of t.match(/[^\u0E31\u0E34-\u0E3A\u0E47-\u0E4E][\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]*/g) || [t]) put(ch, c.measureText(ch).width, r);
      else put(t, tw, r);
    }
  }
  for (const l of lines) while (l.length && !l[l.length - 1].t.trim()) l.pop();
  return lines;
}
function layout(c, str, w, size, o) {
  const P = parse(str), lh = size * (o.lh || 1.42), cols = [], rows = []; let y = 0, wrapped = false, broken = false;
  for (const l of P) if (l.cells.length > 1) l.cells.forEach((r, i) => { let n = 0; for (const q of r) { c.font = fnt(size, q.b || o.bold, o.fam); n += c.measureText(q.t).width; } cols[i] = Math.max(cols[i] || 0, n + size * .8); });
  const sum = cols.reduce((a, b) => a + b, 0);
  if (sum > w) { // บีบเฉพาะช่องที่ยาวที่สุดก่อน ช่องสั้น (เวลา/ตัวเลข) จะได้ไม่ถูกตัดบรรทัด
    const big = cols.indexOf(Math.max(...cols)), rest = sum - cols[big];
    if (rest < w * .6) cols[big] = w - rest; else cols.forEach((v, i) => { cols[i] = v * w / sum; });
  } else if (cols.length) cols[cols.length - 1] += w - sum;
  for (const l of P) {
    if (l.rule) { rows.push({ y: y + lh * .3, rule: true }); y += lh * .6; continue; }
    const ind = l.chk ? size * 1.35 : 0, tab = l.cells.length > 1; let x = ind, n = 1;
    if (l.chk) rows.push({ y, chk: l.chk });
    l.cells.forEach((r, i) => {
      const cw = tab ? cols[i] - size * .3 : w - ind, L = flow(c, r, Math.max(cw, size), size, o.fam, o.bold);
      L.forEach((ln, j) => rows.push({ x, y: y + j * lh, cw, ln, red: l.red, al: tab || l.chk ? 'left' : o.align }));
      if (L.length > 1) wrapped = true; if (L.broken) broken = true; n = Math.max(n, L.length); x += tab ? cols[i] : 0;
    });
    y += n * lh;
  }
  return { rows, h: y, size, lh, wrapped, broken };
}
// จัดข้อความให้พอดีกล่อง ย่อตัวอักษรลงเองเมื่อยาวเกิน (one = พยายามให้อยู่บรรทัดเดียว) คืนความสูงที่ใช้
function text(c, str, x, y, w, h, o) {
  if (!str || w < 4 || h < 4) return 0;
  o = { fam: 'doc', color: INK, align: 'left', size: 16, ...o };
  const key = [str, w | 0, h | 0, o.size, o.fam, o.bold, o.align, o.lh, o.one].join('\u0001'); let L = cache.get(key);
  if (!L) {
    let s = o.size; const min = Math.max(5, s * .38);
    do { L = layout(c, str, w, s, o); s *= .94; } while ((L.h > h && s > min) || ((L.broken || (o.one && L.wrapped)) && s > o.size * .6)); // คำเดียวยาวเกินกล่อง ย่อก่อนค่อยหั่นคำ
    if (cache.size > 4000) clearText(); cache.set(key, L);
  }
  const y0 = o.mid ? y + Math.max(0, (h - L.h) / 2) : y, s = L.size; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  let cut = false;
  for (const r of L.rows) {
    if (y0 + r.y + L.lh * .7 > y + h && r !== L.rows[0]) { cut = true; break; }
    if (r.rule) { box(c, x, y0 + r.y, w, Math.max(1, s * .07), o.color); continue; }
    if (r.chk) {
      const by = y0 + r.y + L.lh * .5 - s * .38; c.strokeStyle = o.color; c.lineWidth = s * .08; c.strokeRect(x + 1, by, s * .75, s * .75);
      if (r.chk === 2) line(c, [[x + s * .18, by + s * .38], [x + s * .38, by + s * .6], [x + s * .85, by - s * .05]], RED, s * .13); continue;
    }
    const tw = r.ln.reduce((a, b) => a + b.w, 0), by = y0 + r.y + L.lh * .5 + s * .34; let X = x + r.x + (r.al === 'center' ? (r.cw - tw) / 2 : 0);
    for (const t of r.ln) {
      if (t.r.h) { c.fillStyle = '#ffe04d'; c.fillRect(X - .5, by - s * .92, t.w + 1, s * 1.22); }
      c.font = fnt(s, t.r.b || o.bold, o.fam); c.fillStyle = t.r.h ? (r.red || t.r.r ? RED : INK) : (r.red || t.r.r) && !o.noRed ? RED : o.color;
      if (o.halo) { c.strokeStyle = o.halo; c.lineWidth = s * .28; c.lineJoin = 'round'; c.strokeText(t.t, X, by); }
      c.fillText(t.t, X, by); X += t.w;
    }
  }
  if (cut) for (let i = 0; i < 3; i++) oval(c, x + w - 4 - i * 6, y + h - 2, 1.8, 1.8, RED); // มีข้อความที่แสดงไม่หมด
  return Math.min(h, L.h);
}

// ---------- รูป ----------
function tone(c, filter, w, h) { // ปรับโทนภาพแบบพิกเซล (ไม่พึ่ง ctx.filter ที่ Safari ไม่มี)
  const d = c.getImageData(0, 0, w, h), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    let l = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11;
    if (filter === 'ink') { l = Math.min(238, Math.max(26, (l - 128) * 3.4 + 128)); p[i] = l; p[i + 1] = l * .98; p[i + 2] = l * .94; }
    else if (filter === 'sepia') { p[i] = Math.min(255, l * 1.08 + 18); p[i + 1] = l * .92 + 10; p[i + 2] = l * .7; }
    else p[i] = p[i + 1] = p[i + 2] = l;
  }
  c.putImageData(d, 0, 0);
}
const TONES = { '': 'สีจริง', mono: 'ขาวดำ', ink: 'หมึก', sepia: 'เก่า' };
const artCache = new Map(); let artPx = 0;
function artBitmap(name, seed, filter, want) {
  const a = ART[name], k = Math.min([1, 2, 4, 8].find(b => b >= want) || 8, Math.sqrt(3e6 / (a.w * a.h))), key = [name, seed, filter, k].join('|');
  let e = artCache.get(key); if (e) return e;
  const W = Math.round(a.w * k), H = Math.round(a.h * k); if ((artPx += W * H) > 2e7) { artCache.clear(); artPx = W * H; }
  e = document.createElement('canvas'); e.width = W; e.height = H; const c = e.getContext('2d'); c.scale(k, k); a.f(c, seed); if (filter) { c.setTransform(1, 0, 0, 1, 0, 0); tone(c, filter, W, H); }
  artCache.set(key, e); return e;
}
function clearArt() { artCache.clear(); artPx = 0; }
function picture(c, it, x, y, w, h) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); box(c, x, y, w, h, '#cfcabd');
  const f = own(TONES, it.filter) ? it.filter : '', im = it.img ? imageOf(it.img, f) : null;
  if (im || !it.img) {
    const name = own(ART, it.art) ? it.art : 'unknown', W = im ? im.width : ART[name].w, H = im ? im.height : ART[name].h, k = Math.max(w / W, h / H) * (it.iz || 1), m = c.getTransform();
    c.drawImage(im || artBitmap(name, it.seed || 1, f, k * Math.hypot(m.a, m.b)), x + (w - W * k) * (it.ix ?? .5), y + (h - H * k) * (it.iy ?? (H > W ? .25 : .5)), W * k, H * k);
  }
  c.restore(); box(c, x, y, w, 1.5, 'rgba(0,0,0,.18)'); box(c, x, y, 1.2, h, 'rgba(0,0,0,.1)');
}

// ---------- ชิ้นส่วนกระดาษ ----------
const hash = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) | 0; return h; };
const dark = hex => { const n = parseInt(String(hex || '#ffffff').slice(1), 16); return ((n >> 16) * 3 + (n >> 8 & 255) * 6 + (n & 255)) / 10 < 120; };
function paper(w, h, edge, seed) {
  const p = new Path2D(), g = rng(seed); p.moveTo(0, 0); p.lineTo(w, 0); p.lineTo(w, h);
  if (edge === 'torn') for (let x = w; x > 0; x -= 3 + g() * 6) p.lineTo(x, h - g() * 5);
  else if (edge === 'zig') for (let x = w, i = 0; x > 0; x -= 5, i++) p.lineTo(x, h - (i % 2) * 5);
  else if (edge === 'curl') p.quadraticCurveTo(w * .5, h - 8, 0, h);
  p.lineTo(0, h); p.closePath(); return p;
}
function filler(c, x, y, w, h, seed, size) { // ลายบรรทัดหนังสือพิมพ์จำลอง
  if (h < 4) return; const g = rng(seed); c.fillStyle = 'rgba(45,40,36,.5)';
  for (let q = y + 2; q < y + h - 2; q += size) { let X = x; const end = x + (g() > .88 ? w * .6 : w); while (X < end - 2) { const l = Math.min(4 + g() * 18, end - X); c.fillRect(X, q, l, size * .36); X += l + 1.8; } }
}
function stamp(c, t, x, y, size, rot, max) {
  c.save(); c.translate(x, y); c.rotate(rot); c.font = `600 ${size}px ${F.head}`; let w = c.measureText(t).width; if (w + size > max) { size *= max / (w + size); c.font = `600 ${size}px ${F.head}`; w = c.measureText(t).width; } w += size;
  c.beginPath(); c.roundRect(-w / 2, -size * .85, w, size * 1.7, size * .18); c.fillStyle = 'rgba(255,248,240,.82)'; c.fill(); c.strokeStyle = RED; c.lineWidth = size * .1; c.stroke();
  c.fillStyle = RED; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(t, 0, size * .36); c.restore();
}

// ตัววาดเนื้อหาแต่ละชนิด: t = สีตามกระดาษ {ink, red, noRed}, d = ระยะเว้นด้านบนให้หมุด
const DRAW = {
  person(c, it, w, h, f, t) {
    const p = Math.max(6, Math.min(w, h) * .055);
    if (it.style === 'side') {
      const iw = Math.min(w * .36, (h - 2 * p) * .84); picture(c, it, p, p, iw, h - 2 * p); const x = p * 2 + iw, tw = w - x - p * .6; let y = p * .8;
      y += text(c, it.title, x, y, tw, h * .34, { fam: 'hand', bold: 1, size: 18 * f, one: 1, lh: 1.35, color: t.ink }); y += text(c, it.sub, x, y, tw, h * .32, { bold: 1, size: 21 * f, color: t.red, lh: 1.22, one: 1 }); text(c, it.body, x, y, tw, h - y - p * .5, { size: 15 * f, lh: 1.3, color: t.ink, noRed: t.noRed });
      return;
    }
    const ih = h * (it.ir || (it.body ? .6 : it.sub ? .68 : .78)); picture(c, it, p, p, w - 2 * p, ih); let y = p + ih + p * .3; const left = () => h - y - p * .4, o = { align: 'center' };
    y += text(c, it.title, p, y, w - 2 * p, left() * .5, { ...o, fam: 'hand', bold: 1, size: w * .098 * f, lh: 1.32, one: 1, color: t.ink }); y += text(c, it.sub, p, y, w - 2 * p, left() * .7, { ...o, bold: 1, size: w * .102 * f, color: t.red, lh: 1.22, one: 1 }); text(c, it.body, p, y, w - 2 * p, left(), { ...o, size: w * .076 * f, color: t.noRed ? t.ink : '#4a4540', lh: 1.3, noRed: t.noRed });
  },
  photo(c, it, w, h, f, t) {
    if (it.style === 'bare') { picture(c, it, 0, 0, w, h); if (it.title) { const s = 18 * f; text(c, it.title, 12, h - s * 1.9, w - 24, s * 1.6, { bold: 1, size: s, one: 1, color: it.art === 'blueprint' && !it.img ? '#fff' : INK, halo: it.art === 'blueprint' && !it.img ? '#2f6bb3' : 'rgba(255,253,245,.85)' }); } return; }
    if (it.style === 'poster') { const b = h * .15; picture(c, it, 0, b, w, h - b); box(c, 0, 0, w, b, '#35353a'); text(c, it.title, 8, b * .12, w - 16, b * .88, { fam: 'head', bold: 1, size: b * .5 * f, color: '#f6f3ea', align: 'center', mid: 1, noRed: 1, one: 1 }); if (it.sub) { box(c, 0, b, w, b * .52, '#efece2'); text(c, it.sub, 8, b, w - 16, b * .52, { bold: 1, size: b * .3 * f, align: 'center', mid: 1, one: 1 }); } return; }
    const p = Math.max(4, Math.min(w, h) * .045), cap = it.title || it.sub ? Math.min(h * .45, (it.title ? 25 * f : 0) + (it.sub ? 19 * f : 0) + 3) : 0; picture(c, it, p, p, w - 2 * p, h - 2 * p - cap);
    const y = h - p - cap + 3, n = text(c, it.title, p, y, w - 2 * p, it.sub ? cap * .58 : cap, { fam: 'hand', bold: 1, size: 17 * f, align: 'center', lh: 1.35, one: 1, color: t.ink, noRed: t.noRed }); text(c, it.sub, p, y + n, w - 2 * p, cap - n, { size: 14.5 * f, align: 'center', lh: 1.25, one: 1, color: t.ink, noRed: t.noRed });
  },
  phone(c, it, w, h, f, t, d) {
    if (it.accent) box(c, 0, 0, w, 4, it.accent); let y = d + 8; y += text(c, it.title, 18, y, w - 28, h * .5, { bold: 1, size: 23 * f, lh: 1.25, one: 1, color: t.ink, noRed: t.noRed }); text(c, it.body, 18, y, w - 28, h - y - 6, { size: 16 * f, lh: 1.32, color: t.ink, noRed: t.noRed });
  },
  note(c, it, w, h, f, t, d) {
    const m = 13, o = { fam: 'hand', color: t.ink, noRed: t.noRed };
    if (!it.body) { text(c, it.title, m, 7 + d, w - 2 * m, h - 16 - d, { ...o, bold: 1, size: 21 * f, align: 'center', mid: 1 }); return; }
    const n = text(c, it.title, m, 12 + d, w - 2 * m, h * .45, { ...o, bold: 1, size: 20 * f, lh: 1.35 }); text(c, it.body, m, 14 + d + n, w - 2 * m, h - n - 24 - d, { ...o, size: 16.5 * f });
  },
  doc(c, it, w, h, f, t, d) {
    const m = 18, a = it.style === 'center' ? 'center' : 'left', o = { color: t.ink, noRed: t.noRed }; let y = 13 + d; const n = text(c, it.title, m, y, w - 2 * m, h * .4, { ...o, bold: 1, size: 20 * f, align: a, lh: 1.3 }); y += n;
    if (n && it.body) { box(c, m, y + 3, w - 2 * m, 1.3, t.ink); y += 9; }
    if (it.art || it.img) { const ph = Math.min(h * .34, (w - 2 * m) * .62); picture(c, it, m, y, w - 2 * m, ph); y += ph + 8; }
    y += text(c, it.body, m, y, w - 2 * m, h - y - 10, { ...o, size: 16.5 * f }); if (it.fill) filler(c, m, y + 6, w - 2 * m, h - y - 18, it.seed || 3, 9);
  },
  head(c, it, w, h, f, t) {
    let y = h * .07; y += text(c, it.title, 20, y, w - 40, h * .56, { fam: 'head', bold: 1, size: 44 * f, lh: 1.32, one: 1, color: t.ink, noRed: t.noRed }); y += text(c, it.sub, 20, y, w - 40, h * .3, { bold: 1, size: 21 * f, color: t.red, lh: 1.35, one: 1 }); text(c, it.body, 20, y, w - 40, h - y - 5, { size: 16 * f, lh: 1.35, color: t.ink, noRed: t.noRed });
  },
  news(c, it, w, h, f, t, d) {
    const m = 9, s = it.style, o = { color: t.ink, noRed: t.noRed }; let y = m + d;
    if (s === 'banner') { const b = Math.min(h * .4, 46 * f); box(c, 0, 0, w, b + d, '#33302f'); text(c, it.title, m, d, w - 2 * m, b, { fam: 'head', bold: 1, size: b * .5, color: '#f4efe2', mid: 1, noRed: 1 }); y = b + d + 5; }
    else {
      if (s === 'mast') { const b = Math.min(h * .22, 34 * f); box(c, 0, 0, w, b + d, '#d98f92'); text(c, it.sub, m, d, w - 2 * m, b, { fam: 'head', bold: 1, size: b * .62, align: 'center', mid: 1, color: '#5c1518', one: 1 }); y = b + d + 5; }
      y += text(c, it.title, m, y, w - 2 * m, h * .42, { ...o, fam: 'head', bold: 1, size: Math.min(30, w * .1) * f, lh: 1.26 }) + 2;
    }
    if (s !== 'mast' && it.sub) y += text(c, it.sub, m, y, w - 2 * m, h * .2, { bold: 1, size: 13.5 * f, color: t.red, lh: 1.28 }) + 3;
    if (it.art || it.img) { const ph = Math.min((h - y) * .55, (w - 2 * m) * .6); picture(c, it, m, y, w - 2 * m, ph); y += ph + 5; }
    if (it.body) y += text(c, it.body, m, y, w - 2 * m, h - y - m, { ...o, size: 13 * f, lh: 1.38 }) + 4;
    if (it.fill !== false) { const n = Math.max(1, Math.round(w / 105)), cw = (w - 2 * m - (n - 1) * 7) / n; for (let i = 0; i < n; i++) filler(c, m + i * (cw + 7), y, cw, h - y - m, (it.seed || 1) + i * 17, 5.6); }
  },
  event(c, it, w, h, f, t, d) { const y = 18 + d, n = text(c, it.title, 12, y, w - 24, h * .4, { bold: 1, size: 31 * f, align: 'center', color: t.ink, lh: 1.3, one: 1, noRed: t.noRed }); text(c, it.body, 12, y + n, w - 24, h - n - y - 8, { size: 17.5 * f, align: 'center', color: t.ink, noRed: t.noRed }); },
  label(c, it, w, h, f, t) { const m = own(PINS, it.fix) ? 20 : 10; text(c, it.title, m, 2, w - 2 * m, h - 4, { fam: it.style === 'hand' ? 'hand' : 'doc', bold: 1, size: 22 * f, align: 'center', mid: 1, one: 1, color: it.ink || t.ink, noRed: t.noRed }); if (it.accent) box(c, 0, 0, 6, h, it.accent); },
  legend(c, it, w, h, f, t, d) {
    const L = it.leg || {}, rows = Object.keys(L).filter(k => L[k]), n = text(c, it.title, 20, 8 + d, w - 40, 34, { bold: 1, size: 20 * f, one: 1, color: t.ink }), rh = Math.min(36, (h - n - d - 20) / Math.max(1, rows.length));
    rows.forEach((k, i) => { const y = n + d + 12 + (i + .5) * rh; rope(c, [[20, y], [64, y]], k.replace('-', ''), k.endsWith('-'), 4.5, true); text(c, L[k], 76, y - rh / 2, w - 90, rh, { size: 17 * f, mid: 1, one: 1, color: t.ink, noRed: t.noRed }); });
  },
};

// ---------- หมุด ----------
function pin(c, x, y, col, r = 8.5) {
  const b = (own(PINS, col) ? PINS[col] : PINS.red)[0];
  if (!pushStyle) {
    c.fillStyle = 'rgba(25,8,0,.4)'; c.beginPath(); c.ellipse(x + r * .55, y + r * .65, r * 1.05, r * .85, .5, 0, TAU); c.fill();
    const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.28, b); g.addColorStop(1, b); oval(c, x, y, r, r, g); oval(c, x, y, r, r, null, 'rgba(0,0,0,.35)', .8); return;
  }
  c.save(); c.translate(x, y); c.fillStyle = 'rgba(25,8,0,.32)'; c.beginPath(); c.ellipse(r * 1.5, r * .75, r * 1.7, r * .55, .35, 0, TAU); c.fill(); c.rotate(.26);
  line(c, [[0, 0], [0, -r]], '#77736c', r * .2);
  const disc = (cy, rx, ry, t) => { box(c, -rx, cy - t, 2 * rx, t, b); oval(c, 0, cy, rx, ry, b); c.fillStyle = 'rgba(0,0,0,.32)'; c.fillRect(-rx, cy - t, 2 * rx, t); oval(c, 0, cy, rx, ry, 'rgba(0,0,0,.32)'); oval(c, 0, cy - t, rx, ry, b); };
  disc(-r * .8, r * .98, r * .42, r * .22); shape(c, `M${-r * .5} ${-r * 1.02}L${-r * .4} ${-r * 2.3}H${r * .4}L${r * .5} ${-r * 1.02}Q0 ${-r * .8} ${-r * .5} ${-r * 1.02}Z`, b); shape(c, `M${r * .08} ${-r * .95}V${-r * 2.3}H${r * .4}L${r * .5} ${-r * 1.02}Z`, 'rgba(0,0,0,.28)'); box(c, -r * .3, -r * 2.2, r * .16, r * 1.15, 'rgba(255,255,255,.4)');
  disc(-r * 2.25, r * .8, r * .36, r * .2); oval(c, -r * .22, -r * 2.5, r * .34, r * .13, 'rgba(255,255,255,.55)'); c.restore();
}
const pinR = it => { const m = pushStyle ? 7.4 : 8.5; return it.type === 'pin' ? m : Math.min(m, Math.max(4.6, Math.min(it.w, it.h * 1.6) * .1)); };
// จุดปักหมุดของชิ้นงาน (สัดส่วนในกรอบ) ป้ายข้อความมีหมุดสองปลาย
function pinAt(it, tx) {
  if (!own(PINS, it.fix)) return null; if (it.type === 'label') return [tx > it.x ? 1 - 10 / it.w : 10 / it.w, Math.min(.5, 10 / it.h)];
  return [it.pu ?? .5, it.pv ?? Math.min(7, it.h * .16) / it.h];
}

function drawItem(c, it) {
  const { w, h } = it, sd = hash(it.id), f = it.fs || 1;
  c.save(); c.translate(it.x, it.y); c.rotate((it.r || 0) * Math.PI / 180);
  if (it.type === 'pin') { pin(c, 0, 0, it.color); c.restore(); return; }
  c.translate(-w / 2, -h / 2);
  if (it.type === 'stamp') { stamp(c, it.title || ' ', w / 2, h / 2, h * .52 * f, 0, w * 1.6); c.restore(); return; }
  if (it.type === 'mark') {
    const col = it.color || RED, s = Math.min(w, h * (it.title ? .66 : 1)), X = w / 2, Y = s / 2; c.lineCap = 'round';
    if (it.style === 'cross') { for (const [q, k] of [['rgba(255,253,245,.75)', .2], [col, .11]]) { line(c, [[X - s * .34, Y - s * .34], [X + s * .34, Y + s * .34]], q, s * k); line(c, [[X + s * .34, Y - s * .34], [X - s * .34, Y + s * .34]], q, s * k); } }
    else if (it.style === 'star') { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - TAU / 4, q = s * (i % 2 ? .19 : .46); c.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } c.closePath(); c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,253,245,.75)'; c.lineWidth = s * .1; c.stroke(); c.fillStyle = col; c.fill(); }
    else { const rx = (it.title ? s : w) * .43; oval(c, X, Y, rx, s * .43, null, 'rgba(255,253,245,.7)', Math.max(5, s * .14)); oval(c, X, Y, rx, s * .43, null, col, Math.max(3, s * .075)); }
    if (it.title) text(c, it.title, 0, s, w, h - s, { fam: 'hand', bold: 1, size: 17 * f, color: col, align: 'center', one: 1, halo: 'rgba(255,253,245,.9)' }); c.restore(); return;
  }
  const P = paper(w, h, it.type === 'note' && !it.edge ? 'curl' : it.edge, sd), col = it.color || '#fbf8f0', dk = dark(col), pinned = own(PINS, it.fix);
  c.save(); c.fillStyle = 'rgba(35,14,0,.2)'; c.translate(5, 7); c.fill(P); c.translate(-3, -4); c.fillStyle = 'rgba(35,14,0,.3)'; c.fill(P); c.restore();
  c.fillStyle = col; c.fill(P); c.save(); c.clip(P);
  if (it.type !== 'photo' && it.type !== 'person') { const ox = sd & 255, oy = sd >> 8 & 255; c.save(); c.translate(-ox, -oy); c.fillStyle = c.createPattern(tile('crumple'), 'repeat'); c.fillRect(ox, oy, w, h); c.restore(); }
  if (it.pattern === 'lined') { for (let y = 34; y < h; y += 24) box(c, 0, y, w, 1, 'rgba(60,110,170,.28)'); box(c, 12, 0, 1, h, 'rgba(200,60,70,.4)'); }
  else if (it.pattern === 'grid') { for (let y = 12; y < h; y += 14) box(c, 0, y, w, .8, 'rgba(70,110,120,.2)'); for (let x = 12; x < w; x += 14) box(c, x, 0, .8, h, 'rgba(70,110,120,.2)'); }
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, `rgba(255,255,255,${dk ? .05 : .14})`); g.addColorStop(.6, 'rgba(120,90,40,0)'); g.addColorStop(1, 'rgba(100,70,25,.13)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const mid = pinned && it.pv == null && (it.pu ?? .5) > .15 && (it.pu ?? .5) < .85;
  (DRAW[it.type] || DRAW.note)(c, it, w, h, f, { ink: dk ? '#fffaf0' : INK, red: dk ? '#ffd58a' : RED, noRed: dk }, mid ? Math.min(9, h * .08) : 0);
  c.restore();
  if (it.stamp) { const s = Math.max(13, Math.min(w * .085, 26)); it.type === 'person' && it.style !== 'side' ? stamp(c, it.stamp, w * .3, h * (it.ir || .6) - s * .2, s, -.1, w * .6) : stamp(c, it.stamp, w * .76, h - s * 1.5, s, -.1, w * .6); }
  if (it.fix === 'tape') for (const [x, a] of w > 150 ? [[8, -.7], [w - 8, .7]] : [[w / 2, -.06]]) { c.save(); c.translate(x, 5); c.rotate(a); box(c, -28, -10, 56, 20, 'rgba(226,205,150,.8)'); box(c, -28, -10, 56, 2, 'rgba(255,255,255,.3)'); box(c, -28, 8, 56, 2, 'rgba(120,90,30,.12)'); c.restore(); }
  else if (it.fix === 'peg') { box(c, w / 2 - 5, -20, 16, 36, 'rgba(35,14,0,.3)'); box(c, w / 2 - 8, -22, 15, 35, '#c79a5b'); box(c, w / 2 - 8, -22, 4, 35, '#dcb679'); box(c, w / 2 - 8, -8, 15, 3, '#7d7a75'); }
  else if (pinned) for (const q of it.type === 'label' ? [-1, 1] : [0]) { const [u, v] = pinAt(it, it.x + q); pin(c, u * w, v * h, it.fix, pinR(it)); }
  c.restore();
}

// ---------- เชือก ----------
function rope(c, pts, col, dash, w = 5, flat) {
  const [a, b] = own(STR, col) ? STR[col] : STR.red, go = () => { c.beginPath(); c.moveTo(...pts[0]); pts.length === 3 ? c.quadraticCurveTo(...pts[1], ...pts[2]) : c.lineTo(...pts[1]); };
  c.lineCap = 'butt';
  if (!flat) { c.save(); c.translate(2.2, 3.8); go(); c.strokeStyle = 'rgba(25,8,0,.26)'; c.lineWidth = w; if (dash) c.setLineDash([15, 9]); c.stroke(); c.restore(); }
  go(); if (dash) c.setLineDash([15, 9]); c.strokeStyle = a; c.lineWidth = w; c.stroke(); c.setLineDash(dash ? [3, 3, 3, 15] : [3, 4]); c.strokeStyle = b; c.lineWidth = w * .36; c.stroke(); c.setLineDash([]);
}
function local(it, x, y) { const a = -(it.r || 0) * Math.PI / 180, dx = x - it.x, dy = y - it.y; return [(dx * Math.cos(a) - dy * Math.sin(a)) / it.w + .5, (dx * Math.sin(a) + dy * Math.cos(a)) / it.h + .5]; }
function world(it, u, v) { const a = (it.r || 0) * Math.PI / 180, dx = (u - .5) * it.w, dy = (v - .5) * it.h; return [it.x + dx * Math.cos(a) - dy * Math.sin(a), it.y + dx * Math.sin(a) + dy * Math.cos(a)]; }
// ปลายเชือก: ผู้ใช้กำหนดจุดเอง > หมุดของชิ้นนั้น > ขอบที่หันหาอีกฝั่ง
function endPt(e, other, get) {
  const it = get(e.id), o = get(other.id); if (!it || !o) return null; if (it.type === 'pin') return [it.x, it.y]; if (it.type === 'mark') return world(it, .5, it.title ? .33 : .5); if (e.u != null) return world(it, e.u, e.v);
  const p = other.u != null && o.type !== 'pin' ? world(o, other.u, other.v) : [o.x, o.y], q = pinAt(it, p[0]); if (q) return world(it, ...q);
  const dx = (p[0] - it.x) / it.w, dy = (p[1] - it.y) / it.h, i = 9;
  return Math.abs(dx) > Math.abs(dy) ? world(it, dx > 0 ? 1 - i / it.w : i / it.w, .5) : world(it, .5, dy > 0 ? 1 - i / it.h : i / it.h);
}
function curve(s, get) { const A = endPt(s.a, s.b, get), B = endPt(s.b, s.a, get); if (!A || !B) return null; return [A, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + Math.hypot(A[0] - B[0], A[1] - B[1]) * (s.sag || 0)], B]; }
const along = (p, t) => [0, 1].map(i => (1 - t) ** 2 * p[0][i] + 2 * t * (1 - t) * p[1][i] + t * t * p[2][i]);
function drawString(c, s, get) { const p = curve(s, get); if (p) rope(c, p, s.color, s.dash, s.thick || 5); }
function drawStringTop(c, s, get) {
  const p = curve(s, get); if (!p) return;
  for (const [e, q] of [[s.a, p[0]], [s.b, p[2]]]) { const it = get(e.id); if (it.type === 'mark') continue; pin(c, ...q, it.type === 'pin' ? it.color : e.u == null && own(PINS, it.fix) ? it.fix : s.color, pinR(it)); }
  if (!s.label) return;
  const t = s.lt ?? .5, m = along(p, t), q = along(p, Math.min(1, t + .02)), z = along(p, Math.max(0, t - .02)); let a = Math.atan2(q[1] - z[1], q[0] - z[0]);
  if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI; if (Math.abs(a) > 1.2) a = 0;
  c.save(); c.translate(...m); c.rotate(a); c.font = fnt(18, 1, 'doc'); const w = c.measureText(s.label).width + 20; box(c, -w / 2 + 2, -11, w, 28, 'rgba(35,14,0,.3)'); box(c, -w / 2, -14, w, 28, '#f8f1df'); c.fillStyle = s.color === 'white' ? INK : (own(STR, s.color) ? STR[s.color][0] : INK); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(s.label, 0, 6); c.restore();
}
// ภาพแคชของกระดานและแต่ละชิ้น ใช้เฉพาะตอนลาก/เลื่อน/ซูมบนเครื่องที่วาดไม่ทัน พอหยุดมือจะวาดใหม่แบบคมชัด
let shots = new Map(), shotPx = 0, tick = 0, backdrop = null;
function clearShots() { shots = new Map(); shotPx = 0; backdrop = null; }
function snap(w, h, k, fn) { const e = document.createElement('canvas'); e.width = Math.ceil(w * k); e.height = Math.ceil(h * k); const c = e.getContext('2d'); c.scale(k, k); fn(c); return e; }
function quickBoard(c, S, k) {
  const key = [S.bg, S.w, S.h].join(); k = Math.min(k, 1.4, Math.sqrt(6e6 / (S.w * S.h)));
  if (!backdrop || backdrop.key !== key || backdrop.k < k * .7) backdrop = { key, k, e: snap(S.w, S.h, k, g => drawBoard(g, S)) }; c.drawImage(backdrop.e, 0, 0, S.w, S.h);
}
function quickItem(c, it, k) {
  if (it.type === 'pin' || it.type === 'mark' || it.type === 'stamp') return drawItem(c, it);
  const W = it.w + 80, H = it.h + 80, { x, y, r, ...rest } = it, key = JSON.stringify(rest) + pushStyle, drop = id => { const q = shots.get(id); if (q) { shotPx -= q.px; shots.delete(id); } }; let s = shots.get(it.id); k = Math.min(k, Math.sqrt(2.4e6 / (W * H)));
  if (!s || s.key !== key || s.k < k * .55) {
    drop(it.id); const px = W * H * k * k, MAX = 1.6e7; if (shotPx + px > MAX) for (const [id, q] of shots) if (q.tick < tick - 1) drop(id);
    if (shotPx + px > MAX) return drawItem(c, it);
    shots.set(it.id, s = { key, k, px, e: snap(W, H, k, g => drawItem(g, { ...it, x: W / 2, y: H / 2, r: 0 })) }); shotPx += px;
  }
  s.tick = tick; c.save(); c.translate(x, y); c.rotate((r || 0) * Math.PI / 180); c.drawImage(s.e, -W / 2, -H / 2, s.e.width / s.k, s.e.height / s.k); c.restore();
}
// quick = สเกลจริงบนจอ ถ้าใส่จะวาดจากแคช, area = [x0,y0,x1,y1] ส่วนที่มองเห็น ชิ้นที่อยู่นอกจอไม่ต้องวาด
function render(c, S, dim, { quick, area } = {}) {
  tick++; pushStyle = S.pins === 'push'; quick ? quickBoard(c, S, quick) : drawBoard(c, S); const seen = it => { if (!area) return true; const R = Math.hypot(it.w, it.h) / 2 + 40; return it.x + R > area[0] && it.x - R < area[2] && it.y + R > area[1] && it.y - R < area[3]; }; const M = new Map(S.items.map(i => [i.id, i])), get = id => M.get(id);
  const tied = new Set(S.strings.flatMap(s => [s.a.id, s.b.id])), over = it => it.type === 'mark' && tied.has(it.id); // จุดบนแผนที่ที่มีเชือกผูก วาดทับเชือกเพื่อให้อ่านชื่อได้
  const items = top => { for (const it of S.items) if (over(it) === top && seen(it)) { c.globalAlpha = dim && !dim.has(it.id) ? .16 : 1; quick ? quickItem(c, it, quick) : drawItem(c, it); } };
  const ropes = fn => { for (const s of S.strings) { c.globalAlpha = dim && !dim.has(s.id) ? .1 : 1; fn(c, s, get); } };
  items(false); ropes(drawString); items(true); ropes(drawStringTop);
  c.globalAlpha = 1;
}
