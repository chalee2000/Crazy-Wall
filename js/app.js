'use strict';
{
const $ = id => document.getElementById(id), cv = $('cv'), cx = cv.getContext('2d');
const uid = () => Math.random().toString(36).slice(2, 10);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const k in props) k in e ? e[k] = props[k] : e.setAttribute(k, props[k]); e.append(...kids.filter(x => x != null)); return e; };
const ICON = {
  sel: 'M5 3l14 8-6 1.6L10 19z', str: 'M5 6a2 2 0 1 0 .1 0M19 18a2 2 0 1 0 .1 0M7 7c8 0 2 10 10 10', person: 'M4 3h16v18H4zM12 7a2.6 2.6 0 1 0 .1 0M7 18c0-6 10-6 10 0', photo: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5', phone: 'M3 6h18v12H3zM6 10h8M6 14h12', note: 'M4 4h16v10l-6 6H4zM14 20v-6h6', doc: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4', news: 'M3 5h18v14H3zM6 8h12M6 12h5v4H6zM14 12h4M14 16h4', time: 'M2 6h20M5 6v3M12 6v3M19 6v3M3 9h5v8H3zM10 9h5v8h-5zM17 9h4v8h-4z', more: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 14v6M14 17h6',
  undo: 'M9 7L4 12l5 5M4 12h10a6 6 0 0 1 6 6', redo: 'M15 7l5 5-5 5M20 12H10a6 6 0 0 0-6 6', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', x: 'M6 6l12 12M18 6L6 18' };
const svg = k => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`; return t.content.firstChild; };

const PAPERS = { '#fdfaf2': 'ขาว', '#f3ead2': 'ครีม', '#e6e2d8': 'หนังสือพิมพ์', '#ffe272': 'เหลือง', '#f5b878': 'ส้ม', '#ff9fb4': 'ชมพู', '#cbe08a': 'เขียว', '#8fcfe0': 'ฟ้า', '#d2a566': 'น้ำตาล', '#b8161f': 'แดง', '#2f3134': 'ดำ' };
const INKS = { '#b3141d': 'แดง', '#1a56a8': 'น้ำเงิน', '#1e7a45': 'เขียว', '#a35c0a': 'น้ำตาล', '#6c3a94': 'ม่วง', '#1f1b18': 'ดำ' };
const BARS = { '#b3141d': 'แดง', '#1a56a8': 'น้ำเงิน', '#c98f0c': 'เหลือง', '#1e7a45': 'เขียว', '#7f98b8': 'ฟ้าเทา' };
const LEG = ['red', 'black', 'blue', 'yellow', 'green', 'purple', 'white', 'red-', 'black-', 'blue-', 'yellow-'];
const KIND = {
  person: { n: 'บุคคล', w: 212, h: 330, d: { title: 'ชื่อ', sub: '08X-XXX-XXXX', body: 'รายละเอียด', art: 'unknown', fix: 'none' }, f: { title: 'ชื่อ', sub: 'เบอร์โทร / เลขอ้างอิง', body: 'รายละเอียด', stamp: 'ตราประทับ' }, style: { '': 'แนวตั้ง', side: 'รูปซ้าย' }, img: 1 },
  photo: { n: 'รูปภาพ', w: 230, h: 200, d: { title: 'คำบรรยายภาพ', art: 'parcel', fix: 'white' }, f: { title: 'คำบรรยาย', sub: 'บรรทัดรอง', stamp: 'ตราประทับ' }, style: { '': 'ขอบขาว', bare: 'ไม่มีขอบ', poster: 'โปสเตอร์' }, img: 1 },
  phone: { n: 'เบอร์โทร', w: 254, h: 100, d: { title: '08X-XXX-XXXX !!ใคร?!!', body: 'จำนวนสาย', accent: RED }, f: { title: 'หมายเลข', body: 'รายละเอียด' }, accent: 1 },
  note: { n: 'โน้ต', w: 180, h: 130, d: { title: 'ข้อสังเกต', color: '#ffe272' }, f: { title: 'หัวข้อ (ตัวใหญ่)', body: 'รายละเอียด' }, multi: 1 },
  doc: { n: 'เอกสาร', w: 260, h: 220, d: { title: 'หัวเรื่อง', body: '08:00 | เหตุการณ์แรก\n! 09:30 | จุดสำคัญ\n---\nข้อสังเกต ==ไฮไลต์ได้==', edge: 'torn', fix: 'tape' }, f: { title: 'หัวเรื่อง', body: 'เนื้อหา', stamp: 'ตราประทับ' }, style: { '': 'ชิดซ้าย', center: 'หัวกลาง' }, paper: 1, img: 1, fill: 1 },
  news: { n: 'ข่าวตัด', w: 230, h: 260, d: { title: 'พาดหัวข่าว', sub: 'หัวรอง', color: '#e6e2d8', fix: 'red' }, f: { title: 'พาดหัว', sub: 'หัวรอง / ชื่อหนังสือพิมพ์', body: 'เนื้อข่าว', stamp: 'ตราประทับ' }, style: { '': 'ธรรมดา', banner: 'แถบดำ', mast: 'หน้าหนึ่ง' }, img: 1, fill: 1 },
  event: { n: 'เหตุการณ์', w: 230, h: 130, d: { title: '00:00', body: 'เกิดอะไรขึ้น', color: '#fffdf6', fix: 'peg' }, f: { title: 'เวลา', body: 'เหตุการณ์' } },
  label: { n: 'ป้ายข้อความ', w: 240, h: 40, d: { title: 'ข้อความ', color: '#f8e6a4' }, f: { title: 'ข้อความ' }, style: { '': 'ตัวพิมพ์', hand: 'ลายมือ' }, accent: 1, pen: 1 },
  head: { n: 'ชื่อกระดาน', w: 500, h: 132, d: { title: 'ชื่อคดี', sub: 'คำอธิบายสั้น' }, f: { title: 'ชื่อเรื่อง', sub: 'บรรทัดแดง', body: 'หมายเหตุ' } },
  stamp: { n: 'ตราประทับ', w: 140, h: 76, d: { title: 'ลับ', r: -6 }, f: { title: 'ข้อความ' }, bare: 1 },
  mark: { n: 'จุดบนแผนที่', w: 120, h: 80, d: { title: 'จุดสำคัญ', style: 'circle', color: RED }, f: { title: 'ข้อความ (เว้นว่างได้)' }, style: { circle: 'วงกลม', cross: 'กากบาท', star: 'ดาว' }, bare: 1, ink: 1 },
  legend: { n: 'คำอธิบายสี', w: 300, h: 220, d: { title: 'วิธีอ่าน', leg: { red: 'ติดต่อกัน', blue: 'ข้อมูลการข่าว', yellow: 'เส้นทางพัสดุ', 'yellow-': 'ยังไม่ยืนยัน', white: 'หลักฐานประกอบ' }, fix: 'white' }, f: { title: 'หัวเรื่อง' } },
  pin: { n: 'หมุดเปล่า', w: 20, h: 20, d: { color: 'white' }, f: {}, bare: 1 },
};
const FIX = ['none', 'tape', 'peg', ...Object.keys(PINS)];
const SIZES = { '2000x1414': 'A4 / A3 แนวนอน', '1414x2000': 'A4 / A3 แนวตั้ง', '2560x1090': 'ผนังกว้าง', '3000x2121': 'ใหญ่พิเศษ' };
const blank = () => ({ v: 1, name: 'กระดานใหม่', w: 2000, h: 1414, bg: 'cork', items: [], strings: [] });
const nameOf = it => plain(it.title) || KIND[it.type].n;

// ---------- สถานะ ----------
let S, bid, imgs = {}, sel = new Set(), hist = [], hi = -1, view = { x: 0, y: 0, z: .5 }, tool = 'sel', strCol = 'red', strDash = false, strFrom = null, focus = null, hits = null, hitI = 0, clip = null, act = null, dirty = true, busy = 0, cw = 0, ch = 0;
const get = id => S.items.find(i => i.id === id), str = id => S.strings.find(s => s.id === id);
const picks = () => S.items.filter(i => sel.has(i.id)), one = () => { if (sel.size !== 1) return null; const id = [...sel][0]; return get(id) || str(id) || null; };
const redraw = () => { dirty = true; };
let toastT; function toast(m) { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { $('toast').hidden = true; }, 3600); }

// ---------- รูปที่ผู้ใช้ใส่ ----------
const bmp = {};
imageOf = (id, filter) => {
  if (!own(imgs, id)) return null; const k = id + '|' + filter; if (bmp[k]) return bmp[k].c || null;
  const e = bmp[k] = {}, m = new Image(); m.onload = () => { const c = el('canvas', { width: m.naturalWidth, height: m.naturalHeight }), g = c.getContext('2d'); g.drawImage(m, 0, 0); if (filter) tone(g, filter, c.width, c.height); e.c = c; clearShots(); redraw(); }; m.onerror = () => { e.bad = true; }; m.src = imgs[id]; return null;
};
async function readImage(file) { // ย่อเหลือด้านยาวไม่เกิน 1400px เพื่อให้ไฟล์กระดานไม่บวม
  const u = URL.createObjectURL(file);
  try {
    const m = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }), k = Math.min(1, 1400 / Math.max(m.naturalWidth, m.naturalHeight)), c = el('canvas', { width: Math.max(1, m.naturalWidth * k | 0), height: Math.max(1, m.naturalHeight * k | 0) }), g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(m, 0, 0, c.width, c.height); const id = uid(); imgs[id] = c.toDataURL('image/jpeg', .88); return { id, w: c.width, h: c.height };
  } finally { URL.revokeObjectURL(u); }
}
async function addImages(files, at, onto) {
  files = [...files].filter(f => f.type.startsWith('image/')); if (!files.length) return; flush(); const drop = !!at; at = at || centre(); let n = 0, bad = 0; const made = [];
  for (const f of files) {
    let m; try { m = await readImage(f); } catch { bad++; continue; }
    if (onto && files.length === 1) { onto.img = m.id; delete onto.iz; delete onto.ix; delete onto.iy; made.push(onto.id); continue; }
    const k = 230 / Math.max(m.w, m.h), it = Object.assign(make('photo', at[0] + (drop ? n * 30 : 0), at[1] + (drop ? n * 30 : 0)), { img: m.id, title: f.name.replace(/\.\w+$/, '').slice(0, 40), w: Math.round(m.w * k) + 18, h: Math.round(m.h * k) + 46 }); if (!drop) free(it); S.items.push(it); made.push(it.id); n++;
  }
  if (made.length) { sel = new Set(made); commit(); inspect(); } if (bad) toast(`เปิดรูปไม่ได้ ${bad} ไฟล์ ลองแปลงเป็น JPG หรือ PNG`);
}

// ---------- เก็บในเครื่อง (IndexedDB) ----------
let dbp; const idb = () => dbp ||= new Promise((ok, no) => { const r = indexedDB.open('crazy-wall', 1); r.onupgradeneeded = () => { r.result.createObjectStore('boards', { keyPath: 'id' }); r.result.createObjectStore('imgs'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (st, mode, fn) => { const d = await idb(); return new Promise((ok, no) => { const t = d.transaction(st, mode), r = fn(t.objectStore(st)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); };
const both = async fn => { const d = await idb(); return new Promise((ok, no) => { const t = d.transaction(['boards', 'imgs'], 'readwrite'); t.oncomplete = () => ok(); t.onerror = t.onabort = () => no(t.error); fn(t.objectStore('boards'), t.objectStore('imgs')); }); };
const refs = json => { try { return JSON.parse(json).items.map(i => i.img).filter(Boolean); } catch { return []; } };
const remember = id => { try { localStorage.setItem('cw-last', id); } catch { /* โหมดส่วนตัวอาจไม่ให้เก็บ */ } };
const stored = new Set(); let saveT = 0, warned = false;
async function save() { // รูปกับกระดานลงในธุรกรรมเดียวกัน จึงไม่มีกระดานที่อ้างถึงรูปซึ่งยังไม่ถูกเก็บ
  clearTimeout(saveT); saveT = 0; const json = JSON.stringify(S), id = bid, name = S.name, put = [...new Set(refs(json))].filter(k => !stored.has(k) && imgs[k]);
  try { await both((B, M) => { for (const k of put) M.put(imgs[k], k); B.put({ id, name, t: Date.now(), json }); }); put.forEach(k => stored.add(k)); remember(id); warned = false; tell({ saved: id }); }
  catch { if (!warned) toast('บันทึกในเครื่องไม่ได้ ใช้ "บันทึกเป็นไฟล์" ในเมนูกระดานเพื่อเก็บงาน'); warned = true; }
}
const later = () => { clearTimeout(saveT); saveT = setTimeout(save, 500); };
const leave = () => { flush(); if (saveT) save(); }; addEventListener('pagehide', leave); document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); });
const listBoards = async () => (await tx('boards', 'readonly', o => o.getAll())).sort((a, b) => b.t - a.t);
async function purge() { // ลบรูปที่ไม่มีกระดานไหนใช้แล้ว ไม่ให้ค้างในเครื่อง
  const keep = new Set(hist.flatMap(refs)), gone = [];
  await both((B, M) => { B.getAll().onsuccess = e => { for (const b of e.target.result) for (const k of refs(b.json)) keep.add(k); M.getAllKeys().onsuccess = q => { for (const k of q.target.result) if (!keep.has(k)) { M.delete(k); gone.push(k); } }; }; });
  for (const k of gone) { stored.delete(k); delete imgs[k]; for (const q in bmp) if (q.startsWith(k + '|')) delete bmp[q]; } if (gone.length) tell({ gone });
}
// เปิดแอพหลายแท็บ: แท็บที่ไม่ได้แก้จะโหลดงานล่าสุดตาม ไม่บันทึกทับด้วยของเก่า
let bc = null; try { bc = new BroadcastChannel('crazy-wall'); } catch { /* ไม่มีก็ใช้แท็บเดียวได้ตามปกติ */ }
const tell = m => { try { bc?.postMessage(m); } catch { /* ไม่จำเป็นต้องส่งถึง */ } };
if (bc) bc.onmessage = async ({ data: d }) => { if (d?.gone) d.gone.forEach(k => stored.delete(k)); if (d?.saved && d.saved === bid && !act) { clearTimeout(saveT); clearTimeout(lazyT); saveT = lazyT = 0; const v = { ...view }; await openStored(bid); Object.assign(view, v); redraw(); } };

function commit() { const j = JSON.stringify(S); if (j !== hist[hi]) { hist.length = hi + 1; hist.push(j); if (hist.length > 120) hist.shift(); hi = hist.length - 1; later(); } bar(); redraw(); }
let lazyT = 0; const lazy = () => { redraw(); busy = performance.now() + 260; clearTimeout(lazyT); lazyT = setTimeout(() => { lazyT = 0; commit(); }, 450); };
const flush = () => { if (lazyT) { clearTimeout(lazyT); lazyT = 0; commit(); } };
function travel(d) { flush(); if (!hist[hi + d]) return; hi += d; S = JSON.parse(hist[hi]); sel = new Set([...sel].filter(i => get(i) || str(i))); if (focus && !get(focus)) focus = null; strFrom = null; later(); bar(); inspect(); hint(); redraw(); }
function bar() { $('b-undo').disabled = hi < 1; $('b-redo').disabled = hi >= hist.length - 1; $('bname').textContent = S.name || 'ไม่มีชื่อ'; $('empty').hidden = !!S.items.length; }
function use(state, id) { // เปิดกระดาน: มี id = มาจากที่เก็บ, ไม่มี = กระดานใหม่
  if (S) { flush(); if (saveT) save(); } S = state; bid = id || uid(); sel.clear(); focus = hits = strFrom = null; $('q').value = ''; $('qn').textContent = ''; clearShots(); hist = [JSON.stringify(S)]; hi = 0; if (id) remember(id); else save(); bar(); inspect(); hint(); fit(cw <= 760);
}
async function pull(json) { for (const k of new Set(refs(json))) if (!imgs[k] || !stored.has(k)) { const u = await tx('imgs', 'readonly', o => o.get(k)); if (u) { imgs[k] = u; stored.add(k); } } }
async function openStored(id) { const b = await tx('boards', 'readonly', o => o.get(id)); if (!b) return false; await pull(b.json); use(clean(JSON.parse(b.json)), id); return true; }
async function removeBoard(id) {
  if (id === bid) { clearTimeout(saveT); clearTimeout(lazyT); saveT = lazyT = 0; hist = []; }
  await tx('boards', 'readwrite', o => o.delete(id)); await purge(); if (id !== bid) return; const n = (await listBoards())[0]; if (n) await openStored(n.id); else use(blank());
}
// ตรวจข้อมูลที่โหลดเข้ามา: ค่าผิดชนิดถูกปรับหรือทิ้ง ไม่เชื่อไฟล์
function clean(o) {
  if (!o || !Array.isArray(o.items) || !Array.isArray(o.strings)) throw Error('format');
  const num = (v, a, b, d) => v !== null && v !== '' && typeof v !== 'boolean' && Number.isFinite(+v) ? clamp(+v, a, b) : d, hex = v => /^#[0-9a-f]{6}$/i.test(v), ids = new Set(), items = [];
  for (const raw of o.items) {
    const q = Object.fromEntries(Object.entries(raw || {}).filter(([k, v]) => k === 'leg' || typeof v !== 'object')); if (!own(KIND, q.type)) continue; const K = KIND[q.type], id = String(q.id || uid()); if (ids.has(id)) continue; ids.add(id);
    const it = { id, type: q.type, x: num(q.x, -9999, 19999, 200), y: num(q.y, -9999, 19999, 200), w: num(q.w, 16, 4000, K.w), h: num(q.h, 16, 4000, K.h), r: num(q.r, -360, 360, 0) };
    for (const k of ['title', 'sub', 'body', 'stamp', 'img']) if (q[k] != null) it[k] = String(q[k]).slice(0, 20000);
    if (own(K.style || {}, q.style)) it.style = q.style; if (['lined', 'grid'].includes(q.pattern)) it.pattern = q.pattern; if (['torn', 'zig'].includes(q.edge)) it.edge = q.edge; if (FIX.includes(q.fix)) it.fix = q.fix; if (own(TONES, q.filter)) it.filter = q.filter; if (own(ART, q.art)) it.art = q.art;
    for (const k of ['accent', 'ink']) if (hex(q[k])) it[k] = q[k]; if (q.type === 'pin') it.color = own(PINS, q.color) ? q.color : 'white'; else if (hex(q.color)) it.color = q.color;
    for (const [k, a, b] of [['seed', 0, 1e6], ['iz', 1, 4], ['ix', 0, 1], ['iy', 0, 1], ['ir', .3, .85], ['fs', .4, 3], ['pu', 0, 1], ['pv', 0, 1]]) { const v = num(q[k], a, b); if (v !== undefined) it[k] = k === 'seed' ? Math.round(v) : v; }
    if (typeof q.fill === 'boolean') it.fill = q.fill; if (q.lock) it.lock = true; if (q.type === 'legend') { it.leg = {}; for (const k of LEG) if (q.leg && own(q.leg, k) && q.leg[k]) it.leg[k] = String(q.leg[k]).slice(0, 200); }
    items.push(it);
  }
  const end = e => { if (!e || !ids.has(String(e.id))) return null; const u = num(e.u, 0, 1), v = num(e.v, 0, 1); return u !== undefined && v !== undefined ? { id: String(e.id), u, v } : { id: String(e.id) }; }, strings = [], sid = new Set();
  for (const s of o.strings) {
    const a = end(s?.a), b = end(s?.b); if (!a || !b || a.id === b.id) continue; let id = String(s.id || uid()); if (sid.has(id) || ids.has(id)) id = uid(); sid.add(id);
    const t = { id, a, b, color: own(STR, s.color) ? s.color : 'red', thick: num(s.thick, 2, 12, 5), sag: num(s.sag, 0, .5, 0) }; if (s.dash) t.dash = true; if (typeof s.label === 'string' && s.label) t.label = s.label.slice(0, 200); const lt = num(s.lt, .05, .95); if (lt !== undefined) t.lt = lt; strings.push(t);
  }
  const r = { v: 1, name: (typeof o.name === 'string' && o.name || 'กระดาน').slice(0, 120), w: num(o.w, 400, 6000, 2000), h: num(o.h, 400, 6000, 1414), bg: own(BOARDS, o.bg) ? o.bg : 'cork', items, strings }; if (o.pins === 'push') r.pins = 'push'; return r;
}

// ---------- มุมมอง ----------
const toW = (x, y) => [(x - view.x) / view.z, (y - view.y) / view.z], centre = () => toW(cw > 760 ? cw / 2 : cw / 2, cw > 760 ? ch / 2 : ch * .27);
const calm = matchMedia('(prefers-reduced-motion: reduce)'); let glide = null, nud = [0, 0];
function settle() { if (!glide) return; cancelAnimationFrame(glide.f); view.x += glide.d[0] * (1 - glide.k); view.y += glide.d[1] * (1 - glide.k); glide = null; redraw(); }
function shift(dx, dy) {
  if (Math.abs(dx) + Math.abs(dy) < 1) return; if (calm.matches) { view.x += dx; view.y += dy; redraw(); return; }
  const g = glide = { d: [dx, dy], k: 0 }, t0 = performance.now(), step = t => { if (glide !== g) return; const k = 1 - (1 - clamp((t - t0) / 170, 0, 1)) ** 3; view.x += dx * (k - g.k); view.y += dy * (k - g.k); g.k = k; redraw(); if (k < 1) g.f = requestAnimationFrame(step); else glide = null; }; g.f = requestAnimationFrame(step);
}
const manual = () => { settle(); nud = [0, 0]; }; // ผู้ใช้เลื่อน/ซูมเองแล้ว ไม่ต้องเลื่อนกลับ
function uncover() { // เลื่อนมุมมองไม่ให้แผงบังชิ้นที่เลือก แล้วเลื่อนกลับเมื่อปิดแผง
  settle(); const q = one(), t = [0, 0];
  if (q && !$('insp').hidden) {
    const c = q.a && curve(q, get), m = c ? along(c, .5) : [q.x || 0, q.y || 0], hw = q.a ? 0 : q.w / 2 * view.z, hh = q.a ? 0 : q.h / 2 * view.z, X = m[0] * view.z + view.x - nud[0], Y = m[1] * view.z + view.y - nud[1];
    if (cw > 760) { const lim = cw - 332; if (X + hw > lim) t[0] = Math.min(0, Math.max(lim - X - hw, 104 - X + hw)); } else { const lim = ch * .48 - 12; if (Y + hh > lim) t[1] = Math.min(0, Math.max(lim - Y - hh, 10 - Y + hh)); }
  }
  shift(t[0] - nud[0], t[1] - nud[1]); nud = t;
}
function fit(cover) { manual(); const wide = cw > 760, l = wide ? 98 : 6, b = wide ? 10 : 68, W = Math.max(50, cw - l - 10), H = Math.max(50, ch - b - 8), z = Math.min(W / S.w, H / S.h); view.z = cover ? Math.max(z, Math.min(H / S.h, .55)) : z; view.x = l + (W - S.w * view.z) / 2; view.y = 6 + Math.max(0, (H - S.h * view.z) / 2); redraw(); }
function zoom(k, x = cw / 2, y = ch / 2) { manual(); const [a, b] = toW(x, y); view.z = clamp(view.z * k, .08, 6); view.x = x - a * view.z; view.y = y - b * view.z; redraw(); }
function show(it) { manual(); view.z = Math.max(view.z, clamp(Math.min(cw * .5 / it.w, ch * .4 / it.h), .1, 1.2)); const wide = cw > 760, keep = (v, a, b) => clamp(v, Math.min(a, b), Math.max(a, b)); view.x = keep(cw / 2 - it.x * view.z, wide ? 98 : 6, cw - 10 - S.w * view.z); view.y = keep((wide ? ch / 2 : ch * .26) - it.y * view.z, 6, ch - (wide ? 10 : 68) - S.h * view.z); redraw(); }
function resize() { const was = cw, r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; cw = r.width; ch = r.height; cv.width = Math.round(cw * d); cv.height = Math.round(ch * d); if (S && Math.abs(was - cw) > 1) { fit(cw <= 760); uncover(); } redraw(); }
const near = id => { const o = new Set([id]); for (const s of S.strings) if (s.a.id === id || s.b.id === id) { o.add(s.id); o.add(s.a.id); o.add(s.b.id); } return o; };
function handles(it) { const o = 26 / view.z, a = (it.r || 0) * Math.PI / 180, [bx, by] = world(it, .5, 1); return { size: world(it, 1, 1), rot: [bx - Math.sin(a) * o, by + Math.cos(a) * o] }; }
let last = 0, full = false, heavy = false, soft = false; // heavy = เฟรมเต็มล่าสุดวาดไม่ทัน ให้ใช้ภาพแคชระหว่างขยับ
function frame(now) {
  requestAnimationFrame(frame); if (full) heavy = now - last > 26; last = now; full = false; const live = heavy && !!(act?.moved || pinch || glide || now < busy); if (soft && !live) { soft = false; dirty = true; }
  if (!dirty || !S || !cw) return; dirty = false; soft = live; full = !live; const d = devicePixelRatio || 1; cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#211309'; cx.fillRect(0, 0, cv.width, cv.height); cx.setTransform(view.z * d, 0, 0, view.z * d, view.x * d, view.y * d);
  render(cx, S, focus ? near(focus) : hits, { quick: live ? view.z * d : 0, area: [...toW(0, 0), ...toW(cw, ch)] }); const px = 1 / view.z, BLUE = '#1a63c4';
  const outline = it => { cx.save(); cx.translate(it.x, it.y); cx.rotate((it.r || 0) * Math.PI / 180); const g = it.type === 'pin' ? 5 : 3 * px; cx.strokeRect(-it.w / 2 - g, -it.h / 2 - g, it.w + 2 * g, it.h + 2 * g); cx.restore(); }, dot = (p, col = '#fff') => oval(cx, p[0], p[1], 8 * px, 8 * px, col, BLUE, 2.5 * px);
  cx.lineWidth = 2.5 * px; cx.strokeStyle = BLUE; for (const it of picks()) outline(it);
  const q = one(); if (q?.a) { const p = curve(q, get); if (p) { dot(p[0]); dot(p[2]); } } else if (q && tool === 'sel' && q.type !== 'pin' && !q.lock) { const h = handles(q); line(cx, [world(q, .5, 1), h.rot], BLUE, 2 * px); dot(h.size); dot(h.rot, '#ffc845'); }
  if (strFrom && get(strFrom.id)) { cx.strokeStyle = '#ffc845'; cx.lineWidth = 4 * px; outline(get(strFrom.id)); }
  if (act?.type === 'string' && act.moved) rope(cx, [act.from, act.to], strCol, strDash);
  if (act?.type === 'box') { const { a, b } = act; cx.fillStyle = 'rgba(26,99,196,.2)'; cx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); cx.strokeStyle = '#fff'; cx.lineWidth = 2 * px; cx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
  $('z-fit').textContent = Math.round(view.z * 100) + '%';
}

// ---------- เลือก / ลาก ----------
function hitItem(p, ...skip) {
  for (let i = S.items.length - 1; i >= 0; i--) {
    const it = S.items[i]; if (skip.includes(it.id)) continue; const [u, v] = local(it, ...p), m = it.type === 'pin' ? 12 / view.z : 0; if (u < -m / it.w || v < -m / it.h || u > 1 + m / it.w || v > 1 + m / it.h) continue;
    if (it.type === 'mark' && it.style === 'circle' && !it.title && Math.min(it.w, it.h) * view.z > 60 && Math.hypot(u - .5, v - .5) < .33) continue; // วงกลมใหญ่ กดทะลุถึงของข้างใน
    return it;
  } return null;
}
function hitString(p, tol) { let best = null, bd = tol / view.z; for (const s of S.strings) { const q = curve(s, get); if (!q) continue; let a = q[0]; for (let i = 1; i <= 24; i++) { const b = along(q, i / 24), l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = l ? clamp(((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l, 0, 1) : 0, d = Math.hypot(p[0] - a[0] - t * (b[0] - a[0]), p[1] - a[1] - t * (b[1] - a[1])); if (d < bd) { bd = d; best = s; } a = b; } } return best; }
const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function tie(a, b) { if (a.id === b.id) return; const s = { id: uid(), a, b, color: strCol, thick: 5, sag: 0 }; if (strDash) s.dash = true; S.strings.push(s); sel = new Set([s.id]); commit(); }
const spot = (it, p) => { if (it.type === 'pin' || it.type === 'mark') return { id: it.id }; const [u, v] = local(it, ...p); return { id: it.id, u: clamp(u, 0, 1), v: clamp(v, 0, 1) }; };
const anchor = (it, p) => it.w > 380 || it.art === 'map' || it.art === 'seamap' ? spot(it, p) : { id: it.id }; // แผนที่/ชิ้นใหญ่ผูกตรงจุดที่ชี้ ชิ้นอื่นเกาะหมุดหรือขอบการ์ดให้เอง
// จุด/วงกลมที่อยู่ในกรอบของชิ้นไหนทั้งดวง ให้เลื่อนตามชิ้นนั้น (เช่น จุดบนแผนที่)
const riders = ids => S.items.filter((m, n) => m.type === 'mark' && !m.lock && !ids.includes(m.id) && S.items.some((b, k) => k < n && b.type !== 'mark' && b.type !== 'pin' && !b.lock && ids.includes(b.id) && [[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([i, j]) => { const [u, v] = local(b, m.x + i * m.w * .45, m.y + j * m.h * .45); return u > 0 && v > 0 && u < 1 && v < 1; })));
const newPin = (p, color) => { const q = make('pin', ...p); q.color = color || strCol; S.items.push(q); return q; };
const ptr = new Map(); let pinch = null, lastTap = { t: 0, s: [0, 0] };
cv.addEventListener('pointerdown', e => {
  settle(); flush(); cv.focus({ preventScroll: true }); cv.setPointerCapture(e.pointerId); const s = at(e), p = toW(...s); ptr.set(e.pointerId, s);
  if (ptr.size === 2) { act?.undo?.(); act = null; const [a, b] = [...ptr.values()]; pinch = { d: dist(a, b), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; redraw(); return; } if (ptr.size > 2) return;
  const pan = it => { act = { type: 'pan', s, vx: view.x, vy: view.y, it }; }; if (e.button === 1 || e.button === 2) return pan();
  if (tool === 'str') { const it = hitItem(p); if (it) act = { type: 'string', it, from: p, to: p, s }; else pan(); return; }
  const R = (e.pointerType === 'touch' ? 22 : 13) / view.z, q = one();
  if (q?.a) { const c = curve(q, get); if (c) for (const [k, pt] of [['a', c[0]], ['b', c[2]]]) if (dist(p, pt) < R) { const o = q[k]; act = { type: 'end', q, k, s, undo() { q[k] = o; if (this.pin) S.items = S.items.filter(i => i !== this.pin); } }; return; } }
  else if (q && !q.lock && q.type !== 'pin') {
    const h = handles(q), o = { ...q }, undo = () => Object.assign(q, o), [u, v] = local(q, ...p), Ri = u > 0 && v > 0 && u < 1 && v < 1 ? Math.min(R, Math.min(q.w, q.h) * .3) : R;
    if (dist(p, h.rot) < R) { act = { type: 'rot', q, s, undo }; return; } if (dist(p, h.size) < Ri) { act = { type: 'size', q, s, o, undo }; return; }
  }
  const it = hitItem(p); if (e.shiftKey && !it) { act = { type: 'box', a: p, b: p, s }; return; } if (!it) return pan(); if (it.lock) return pan(it);
  const base = sel.has(it.id) ? [...sel] : e.shiftKey ? [...sel, it.id] : [it.id], mv = [...S.items.filter(i => base.includes(i.id) && !i.lock), ...riders(base)].map(i => [i, i.x, i.y]); act = { type: 'move', s, p, it, mv, base, undo: () => mv.forEach(([i, x, y]) => { i.x = x; i.y = y; }) };
});
cv.addEventListener('pointermove', e => {
  const s = at(e); if (!ptr.has(e.pointerId)) { if (e.pointerType !== 'touch') cv.style.cursor = tool === 'str' ? 'crosshair' : hitItem(toW(...s)) ? 'grab' : 'default'; return; } ptr.set(e.pointerId, s);
  if (pinch) { if (ptr.size < 2) return; const [a, b] = [...ptr.values()], d = dist(a, b), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; view.x += m[0] - pinch.m[0]; view.y += m[1] - pinch.m[1]; zoom(d / (pinch.d || 1), ...m); pinch = { d, m }; return; }
  if (!act) return; if (!act.moved && dist(s, act.s) < 5) return; act.moved = true; const p = toW(...s);
  if (act.type === 'pan') { nud = [0, 0]; view.x = act.vx + s[0] - act.s[0]; view.y = act.vy + s[1] - act.s[1]; cv.style.cursor = 'grabbing'; }
  else if (act.type === 'move') { if (!act.on) { act.on = true; sel = new Set(act.base); } for (const [i, x, y] of act.mv) { i.x = x + p[0] - act.p[0]; i.y = y + p[1] - act.p[1]; } }
  else if (act.type === 'string') act.to = p; else if (act.type === 'box') act.b = p;
  else if (act.type === 'rot') { let a = Math.atan2(p[1] - act.q.y, p[0] - act.q.x) * 180 / Math.PI - 90; if (a < -180) a += 360; act.q.r = e.shiftKey ? Math.round(a / 15) * 15 : Math.abs(a) < 1.2 ? 0 : Math.round(a * 10) / 10; }
  else if (act.type === 'size') { const { o, q } = act, a = (o.r || 0) * Math.PI / 180, [x0, y0] = world(o, 0, 0), dx = p[0] - x0, dy = p[1] - y0; q.w = Math.max(30, dx * Math.cos(a) + dy * Math.sin(a)); q.h = Math.max(24, -dx * Math.sin(a) + dy * Math.cos(a)); if (e.shiftKey) q.h = q.w * o.h / o.w; q.x = x0 + (q.w * Math.cos(a) - q.h * Math.sin(a)) / 2; q.y = y0 + (q.w * Math.sin(a) + q.h * Math.cos(a)) / 2; }
  else if (act.type === 'end') { // ปลายเชือก: เกาะชิ้นที่ชี้อยู่ ถ้าเป็นที่ว่างสร้างหมุดให้
    const it = hitItem(p, act.q[act.k === 'a' ? 'b' : 'a'].id, act.pin?.id);
    if (it) { act.q[act.k] = spot(it, p); if (act.pin) { S.items = S.items.filter(i => i !== act.pin); act.pin = null; } } else { act.pin ||= newPin(p, act.q.color); act.pin.x = p[0]; act.pin.y = p[1]; act.q[act.k] = { id: act.pin.id }; }
  }
  redraw();
});
function up(e) {
  if (!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId); if (pinch) { if (!ptr.size) pinch = null; return; } const A = act; act = null; if (!A) return; if (e.type === 'pointercancel') { A.undo?.(); redraw(); return; } const s = at(e), p = toW(...s);
  if (A.type === 'string') {
    if (A.moved) { const t = hitItem(p, A.it.id), b = t || (hitItem(p) ? null : newPin(p)); if (b) { strFrom = null; tie(anchor(A.it, A.from), anchor(b, p)); } }
    else { const here = anchor(A.it, p); if (strFrom && strFrom.id !== here.id) { const f = strFrom; strFrom = null; tie(f, here); } else { strFrom = strFrom ? null : here; sel.clear(); } }
    hint(); redraw(); return;
  }
  if (A.type === 'box') { const [x0, x1] = [A.a[0], p[0]].sort((a, b) => a - b), [y0, y1] = [A.a[1], p[1]].sort((a, b) => a - b); sel = new Set(S.items.filter(i => i.x > x0 && i.x < x1 && i.y > y0 && i.y < y1).map(i => i.id)); inspect(); redraw(); return; }
  if (A.moved) { if (A.type !== 'pan') { commit(); inspect(); } return; }
  if ((A.type !== 'pan' && A.type !== 'move') || e.button > 0) return; if (tool === 'str') { strFrom = null; hint(); redraw(); return; }
  const now = performance.now(), dbl = now - lastTap.t < 380 && dist(s, lastTap.s) < 24, prev = lastTap.id, it = A.it, st = it?.type === 'pin' ? null : hitString(p, e.pointerType === 'touch' ? 12 : 6);
  if (dbl && prev && (get(prev) || str(prev))) { lastTap.t = 0; sel = new Set([prev]); inspect(); $('insp').querySelector('textarea,input[type=text]')?.focus(); redraw(); return; }
  if (dbl && !it && !st) { lastTap.t = 0; add('note', p); return; }
  if (e.shiftKey && it) sel.has(it.id) ? sel.delete(it.id) : sel.add(it.id); else sel = new Set(st ? [st.id] : it ? [it.id] : []);
  lastTap = { t: now, s, id: sel.size === 1 ? [...sel][0] : null }; if (!sel.size) focus = null; else if (focus && it && !st) focus = it.id; inspect(); redraw();
}
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
let wheelT = 0, wheelMouse = false;
cv.addEventListener('wheel', e => { // ลูกกลิ้งเมาส์ = ซูม, ทัชแพดสองนิ้ว = เลื่อน, จีบนิ้ว/Ctrl = ซูม
  e.preventDefault(); const t = performance.now(); busy = t + 180; if (t - wheelT > 300) wheelMouse = !!e.deltaMode || (!e.deltaX && !!e.wheelDeltaY && Math.abs(e.wheelDeltaY) % 120 === 0); wheelT = t; const mouse = wheelMouse, dy = clamp(e.deltaMode ? e.deltaY * 33 : e.deltaY, -120, 120);
  if (e.ctrlKey || e.metaKey || mouse) zoom(Math.exp(-dy * (e.ctrlKey && !mouse ? .01 : .0018)), ...at(e)); else { manual(); view.x -= e.deltaX; view.y -= e.deltaY; redraw(); }
}, { passive: false });
cv.addEventListener('dragover', e => e.preventDefault()); cv.addEventListener('drop', e => { e.preventDefault(); const p = toW(...at(e)), it = hitItem(p); addImages(e.dataTransfer.files, p, it && KIND[it.type].img ? it : null); });

// ---------- คำสั่ง ----------
function make(type, x, y) { const K = KIND[type], flat = K.bare || ['head', 'label', 'legend'].includes(type); return { id: uid(), type, x, y, w: K.w, h: K.h, r: flat ? 0 : Math.round((Math.random() * 4 - 2) * 10) / 10, seed: 1 + (Math.random() * 998 | 0), color: '#fdfaf2', ...structuredClone(K.d) }; }
// หาที่ว่างในส่วนที่มองเห็น ใกล้กลางจอที่สุด ของใหม่จะได้ไม่ทับของเดิม
function free(it) {
  const wide = cw > 760, [x0, y0] = toW(wide ? 100 : 0, 0), [x1, y1] = toW(wide ? cw - 330 : cw, wide ? ch : ch * .48), W = it.w / 2 + 8, H = it.h / 2 + 8, lo = [Math.max(x0, 30) + W, Math.max(y0, 30) + H], hx = [Math.min(x1, S.w - 30) - W, Math.min(y1, S.h - 30) - H], c = [clamp(it.x, lo[0], Math.max(lo[0], hx[0])), clamp(it.y, lo[1], Math.max(lo[1], hx[1]))]; let best = c, score = Infinity;
  const cost = (x, y) => S.items.reduce((a, o) => a + (o.type === 'pin' || o.type === 'mark' ? 0 : Math.max(0, Math.min(x + W, o.x + o.w / 2) - Math.max(x - W, o.x - o.w / 2)) * Math.max(0, Math.min(y + H, o.y + o.h / 2) - Math.max(y - H, o.y - o.h / 2))), 0) * 9 + Math.hypot(x - c[0], y - c[1]);
  const test = (x, y) => { const v = cost(x, y); if (v < score) { score = v; best = [x, y]; } }; test(...c); for (let y = lo[1]; y <= hx[1]; y += 22) for (let x = lo[0]; x <= hx[0]; x += 22) test(x, y);
  [it.x, it.y] = best.map(Math.round);
}
function add(type, p, o) { flush(); if (tool !== 'sel') setTool('sel'); const it = Object.assign(make(type, ...(p || centre())), o); if (!p && !['mark', 'pin', 'stamp'].includes(type)) free(it); if (o?.back) { delete it.back; S.items.unshift(it); } else S.items.push(it); sel = new Set([it.id]); commit(); inspect(); return it; }
function del() {
  flush(); const n = S.items.length, locked = picks().some(i => i.lock); S.items = S.items.filter(i => !sel.has(i.id) || i.lock); const ok = new Set(S.items.map(i => i.id)); S.strings = S.strings.filter(s => !sel.has(s.id) && ok.has(s.a.id) && ok.has(s.b.id));
  if (locked) toast('ชิ้นที่ล็อกไว้ไม่ถูกลบ ปลดล็อกก่อนลบ'); if (!locked || n !== S.items.length) sel.clear(); focus = null; commit(); inspect(); hint();
}
function copy() { const I = picks(); if (!I.length) return false; const k = new Set(I.map(i => i.id)); clip = JSON.stringify({ I, T: S.strings.filter(s => k.has(s.a.id) && k.has(s.b.id)) }); return true; }
function paste() { if (!clip) return; flush(); const { I, T } = JSON.parse(clip), m = {}; for (const i of I) { m[i.id] = uid(); i.id = m[i.id]; i.x += 26; i.y += 26; delete i.lock; } for (const t of T) { t.id = uid(); t.a.id = m[t.a.id]; t.b.id = m[t.b.id]; } S.items.push(...I); S.strings.push(...T); clip = JSON.stringify({ I, T }); sel = new Set(I.map(i => i.id)); commit(); inspect(); }
function order(top) { flush(); const a = picks(), b = S.items.filter(i => !sel.has(i.id)); S.items = top ? [...b, ...a] : [...a, ...b]; commit(); }
function cycle(d) { if (!S.items.length) return; const i = S.items.findIndex(x => sel.has(x.id)), it = S.items[(i + d + S.items.length) % S.items.length]; sel = new Set([it.id]); show(it); inspect(); }
function setTool(t) { tool = t; strFrom = null; document.querySelectorAll('#rail [data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); sel.clear(); inspect(); hint(); redraw(); }
function hint() { // แถบเครื่องมือโยงเชือก
  const h = $('hint'); h.hidden = tool !== 'str'; if (h.hidden) { h.replaceChildren(); return; } const q = one(); let L = null;
  if (q?.a) { L = el('input', { type: 'text', id: 'h-label', value: q.label || '', placeholder: 'ใส่ป้ายให้เส้นล่าสุด', 'aria-label': 'ป้ายของเชือกเส้นล่าสุด' }); L.oninput = () => { q.label = L.value; lazy(); }; L.onkeydown = e => { if (e.key === 'Enter') cv.focus(); }; }
  h.replaceChildren(...[el('span', { textContent: strFrom ? 'แตะชิ้นปลายทาง' : 'ลากจากชิ้นหนึ่งไปอีกชิ้น หรือแตะทีละชิ้น' }), L, swatches(Object.keys(STR).map(k => [k, STR[k][0], 'เชือก' + STR[k][2]]), strCol, v => { strCol = v; hint(); }), toggle('เส้นประ', strDash, v => { strDash = v; hint(); }), btn('เสร็จ', () => setTool('sel'))].filter(Boolean));
}

// ---------- แผงรายละเอียด ----------
const btn = (t, fn, cls = 'b') => el('button', { type: 'button', className: cls, textContent: t, onclick: fn });
const toggle = (t, on, fn) => { const b = btn(t, () => fn(!on)); b.setAttribute('aria-pressed', !!on); return b; };
const swatches = (L, cur, fn) => el('span', { className: 'row' }, ...L.map(([v, col, n]) => { const b = el('button', { type: 'button', className: 'sw' + (v === 'none' ? ' no' : ''), title: n, 'aria-label': n, onclick: () => fn(v) }); if (v !== 'none') b.style.background = col; b.setAttribute('aria-pressed', v === cur); return b; }));
const colours = (O, pre = 'สี') => Object.entries(O).map(([v, n]) => [v, v, pre + n]);
const field = (n, ...k) => el('div', { className: 'f' }, el('span', { textContent: n }), ...k);
const row = (...k) => el('span', { className: 'row' }, ...k);
const choices = (O, cur, fn) => row(...Object.entries(O).map(([v, n]) => toggle(n, String(cur || '') === v, () => fn(v))));
const range = (n, o, k, a, b, st, d) => { const i = el('input', { type: 'range', min: a, max: b, step: st, value: o[k] ?? d, 'aria-label': n }); i.oninput = () => { o[k] = +i.value; lazy(); }; return field(n, i); };
function area(n, o, k, rows) {
  const t = el('textarea', { value: o[k] || '', rows, id: 'f-' + k, 'aria-label': n }), kids = [t]; t.oninput = () => { o[k] = t.value; lazy(); };
  if (k === 'body') {
    const wrap = (a, b) => () => { const s = t.selectionStart, e = t.selectionEnd; t.setRangeText(a + t.value.slice(s, e) + b, s, e, 'end'); if (s === e) t.selectionStart = t.selectionEnd = s + a.length; t.focus(); t.oninput(); };
    const lead = a => () => { const s = t.value.lastIndexOf('\n', t.selectionStart - 1) + 1; t.setRangeText(a, s, s, 'preserve'); t.focus(); t.oninput(); };
    kids.push(el('span', { className: 'row mk' }, btn('แดง', () => (t.selectionStart === t.selectionEnd ? lead('! ') : wrap('!!', '!!'))()), btn('หนา', wrap('**', '**')), btn('ไฮไลต์', wrap('==', '==')), btn('ช่องติ๊ก', lead('[ ] ')), btn('แบ่งช่อง', wrap(' | ', '')), btn('เส้นคั่น', lead('---\n'))));
  }
  return field(n, ...kids);
}
const folds = new Set(), fold = (key, t, build) => { const d = el('details', { open: folds.has(key) }, el('summary', { textContent: t })); let done = false; const go = () => { if (!done && d.open) { done = true; d.append(...build()); } }; d.ontoggle = () => { d.open ? folds.add(key) : folds.delete(key); go(); }; go(); return d; };
let imgFor = null; const pickImage = id => { imgFor = id || null; const f = $('f-img'); f.multiple = !id; f.value = ''; f.click(); };
$('f-img').onchange = e => addImages(e.target.files, null, imgFor && get(imgFor));
function artGrid(q, done) {
  const L = el('div', { className: 'arts' });
  for (const k in ART) { const c = el('canvas', { width: 88, height: 88 }), g = c.getContext('2d'), a = ART[k], z = Math.max(88 / a.w, 88 / a.h); g.translate((88 - a.w * z) / 2, 0); g.scale(z, z); a.f(g, q.seed || 1); const b = el('button', { type: 'button', title: a.n, 'aria-label': a.n, onclick: () => { delete q.img; if (q.art === k) q.seed = (q.seed || 1) + 1; q.art = k; done(); } }, c); b.setAttribute('aria-pressed', !q.img && q.art === k); L.append(b); }
  return [L, el('p', { className: 's', textContent: 'กดภาพเดิมซ้ำเพื่อเปลี่ยนแบบ เช่น เปลี่ยนใบหน้า' })];
}
function inspect() {
  const P = $('insp'), q = one(), shut = P.hidden; P.hidden = !sel.size || tool === 'str'; if (shut && !P.hidden) { P.classList.add('fresh'); setTimeout(() => P.classList.remove('fresh'), 380); } // คลิกที่สองของดับเบิลคลิกจะได้ไม่โดนปุ่มในแผงที่เพิ่งเปิด
  if (P.hidden) { P.replaceChildren(); P.dataset.id = ''; uncover(); return; }
  const K = [], again = () => { commit(); inspect(); }, set = k => v => { flush(); q[k] = v; again(); }, foot = (...k) => el('div', { className: 'row f' }, ...k);
  const head = t => el('div', { className: 'row' }, el('h2', { textContent: t }), el('button', { type: 'button', className: 'ic', 'aria-label': 'ปิดแผง', onclick: () => { flush(); sel.clear(); focus = null; inspect(); redraw(); } }, svg('x')));
  if (!q) {
    const alignTo = k => () => { const I = picks(), m = I.reduce((a, i) => a + i[k], 0) / I.length; I.forEach(i => { i[k] = m; }); commit(); };
    K.push(head(`เลือกอยู่ ${sel.size} ชิ้น`), el('p', { className: 's', textContent: 'ลากชิ้นใดชิ้นหนึ่งเพื่อย้ายพร้อมกันทั้งกลุ่ม' }), field('จัดเรียง', row(btn('ให้อยู่แถวเดียวกัน', alignTo('y')), btn('ให้อยู่คอลัมน์เดียวกัน', alignTo('x')), btn('เว้นห่างเท่ากัน', () => { const I = picks(), sp = k => Math.max(...I.map(i => i[k])) - Math.min(...I.map(i => i[k])), k = sp('x') > sp('y') ? 'x' : 'y'; I.sort((a, b) => a[k] - b[k]); const a = I[0][k], d = (I[I.length - 1][k] - a) / Math.max(1, I.length - 1); I.forEach((i, n) => { i[k] = a + d * n; }); commit(); }), btn('วางให้ตรง', () => { picks().forEach(i => { i.r = 0; }); commit(); }))), foot(btn('ทำสำเนา', () => { copy(); paste(); }), btn('ลบที่เลือก', del, 'b del')));
  } else if (q.a) {
    const inp = el('input', { type: 'text', value: q.label || '', id: 'f-label', placeholder: 'เช่น เพื่อนกัน หรือ โทรหากัน', 'aria-label': 'ป้ายบนเชือก' }); inp.oninput = () => { q.label = inp.value; lazy(); };
    K.push(head('เชือก'), el('p', { className: 's', textContent: `${nameOf(get(q.a.id))} – ${nameOf(get(q.b.id))}` }), field('ป้ายบนเชือก', inp), field('สี', swatches(Object.keys(STR).map(k => [k, STR[k][0], 'เชือก' + STR[k][2]]), q.color, set('color'))), field('ลักษณะ', row(toggle('เส้นทึบ', !q.dash, () => { delete q.dash; again(); }), toggle('เส้นประ ยังไม่ยืนยัน', q.dash, () => { q.dash = true; again(); }))), range('ตำแหน่งป้าย', q, 'lt', .05, .95, .01, .5), range('ความหย่อน', q, 'sag', 0, .4, .01, 0), range('ความหนา', q, 'thick', 2, 10, .5, 5), el('p', { className: 's', textContent: 'ลากจุดขาวที่ปลายเชือกเพื่อย้ายจุดที่ผูก' }), foot(btn('ผูกที่ขอบให้อัตโนมัติ', () => { q.a = { id: q.a.id }; q.b = { id: q.b.id }; again(); }), btn('ลบเชือก', del, 'b del')));
  } else {
    const D = KIND[q.type], links = S.strings.filter(s => s.a.id === q.id || s.b.id === q.id);
    K.push(head(D.n), foot(btn('โยงเชือกจากชิ้นนี้', () => { const id = q.id; flush(); setTool('str'); strFrom = { id }; hint(); redraw(); }), links.length ? toggle('ดูเฉพาะที่โยงถึง', focus === q.id, v => { focus = v ? q.id : null; inspect(); redraw(); }) : null));
    if (links.length) K.push(fold('links', `โยงอยู่ ${links.length} เส้น`, () => [el('ul', { className: 'ln' }, ...links.map(s => { const o = get(s.a.id === q.id ? s.b.id : s.a.id), d = el('i'); d.style.background = STR[s.color][0]; return el('li', {}, el('button', { type: 'button', onclick: () => { flush(); sel = new Set([o.id]); if (focus) focus = o.id; show(o); inspect(); } }, d, nameOf(o) + (s.label ? ` · ${s.label}` : '') + (s.dash ? ' (ยังไม่ยืนยัน)' : ''))); }))]));
    for (const k in D.f) if (k !== 'stamp') K.push(area(D.f[k], q, k, k === 'body' ? 5 : D.multi ? 3 : 1));
    if (D.img) {
      K.push(field('รูป', row(btn(q.img ? 'เปลี่ยนรูป' : 'ใส่รูปจากเครื่อง', () => pickImage(q.id)), q.img || q.art ? btn('เอารูปออก', () => { flush(); delete q.img; if (q.type === 'doc' || q.type === 'news') delete q.art; else q.art = 'unknown'; again(); }) : null)));
      K.push(fold('art', 'ภาพวาดสำเร็จรูป', () => artGrid(q, again)));
      if (q.img || q.art) K.push(fold('crop', 'ครอปและโทนภาพ', () => { const m = q.img && imageOf(q.img, own(TONES, q.filter) ? q.filter : ''), tall = m ? m.height > m.width : ART[q.art || 'unknown'].h > ART[q.art || 'unknown'].w; return [range('ขยายรูป', q, 'iz', 1, 4, .02, 1), range('เลื่อนซ้าย–ขวา', q, 'ix', 0, 1, .01, .5), range('เลื่อนบน–ล่าง', q, 'iy', 0, 1, .01, tall ? .25 : .5), ...(q.type === 'person' && q.style !== 'side' ? [range('พื้นที่รูปเทียบกับข้อความ', q, 'ir', .3, .85, .01, .6)] : []), field('โทนภาพ', choices(TONES, q.filter, set('filter')))]; }));
    }
    if (q.type === 'legend') for (const k of LEG) { const n = `เชือก${STR[k.replace('-', '')][2]}${k.endsWith('-') ? ' เส้นประ' : ''}`, i = el('input', { type: 'text', value: q.leg[k] || '', id: 'f-leg-' + k, placeholder: 'ไม่แสดง', 'aria-label': n }); i.oninput = () => { q.leg[k] = i.value; lazy(); }; K.push(field(n, i)); }
    if (D.style) K.push(field('รูปแบบ', choices(D.style, q.style, set('style'))));
    if (q.type === 'pin') K.push(field('สีหมุด', swatches(Object.entries(PINS).map(([k, v]) => [k, v[0], 'หมุด' + v[1]]), q.color, set('color'))));
    else if (D.ink) K.push(field('สี', swatches(colours(INKS), q.color, set('color'))));
    else if (!D.bare) K.push(field('สีกระดาษ', swatches(colours(PAPERS, 'กระดาษสี'), q.color || '#fdfaf2', set('color'))), field('ยึดด้วย', row(...swatches([['none', '', 'ไม่มี'], ...Object.entries(PINS).map(([k, v]) => [k, v[0], 'หมุด' + v[1]])], q.fix || 'none', set('fix')).children, el('span', { className: 'row mk in' }, toggle('เทปกาว', q.fix === 'tape', () => set('fix')('tape')), toggle('ไม้หนีบ', q.fix === 'peg', () => set('fix')('peg'))))));
    if (D.pen) K.push(field('สีตัวหนังสือ', swatches(colours(INKS), q.ink || INK, set('ink'))));
    if (D.accent) K.push(field('แถบสี', swatches([['none', '', 'ไม่มีแถบ'], ...colours(BARS, 'แถบ')], q.accent || 'none', v => { flush(); if (v === 'none') delete q.accent; else q.accent = v; again(); })));
    if (q.type !== 'pin') K.push(fold('fine', 'ปรับละเอียด', () => [D.f.stamp ? area(D.f.stamp, q, 'stamp', 1) : null, range('ขนาดตัวอักษร', q, 'fs', .5, 2, .05, 1), range('เอียง', q, 'r', -45, 45, .5, 0), D.paper || q.type === 'note' ? field('ลายกระดาษ', choices({ '': 'เรียบ', lined: 'เส้นบรรทัด', grid: 'ตาราง' }, q.pattern, set('pattern'))) : null, D.bare ? null : field('ขอบล่าง', choices({ '': 'ปกติ', torn: 'ฉีก', zig: 'หยัก' }, q.edge, set('edge'))), D.fill ? field('ที่ว่างในกระดาษ', toggle('เติมลายตัวหนังสือจำลอง', q.fill ?? q.type === 'news', set('fill'))) : null].filter(Boolean)));
    K.push(foot(btn('ไว้หน้าสุด', () => order(true)), btn('ไว้หลังสุด', () => order(false)), toggle('ล็อก', q.lock, v => { flush(); if (v) q.lock = true; else delete q.lock; again(); }), btn('ทำสำเนา', () => { copy(); paste(); }), btn('ลบ', del, 'b del')));
  }
  const id = [...sel].join(), same = P.dataset.id === id, top = same ? P.scrollTop : 0, all = () => [...P.querySelectorAll('button,input,textarea,summary')], fi = same ? all().indexOf(document.activeElement) : -1; P.replaceChildren(...K); P.dataset.id = id; P.scrollTop = top; if (fi >= 0) all()[fi]?.focus({ preventScroll: true }); uncover();
}

// ---------- กล่องโต้ตอบ ----------
const dlg = $('dlg'); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
function modal(t, ...k) { dlg.replaceChildren(el('div', { className: 'row' }, el('h2', { textContent: t }), el('button', { type: 'button', className: 'ic', 'aria-label': 'ปิด', onclick: () => dlg.close() }, svg('x'))), ...k); if (!dlg.open) { dlg.showModal(); dlg.scrollTop = 0; } }
async function boards() {
  flush(); if (saveT) await save(); let L = []; try { L = await listBoards(); } catch { /* ที่เก็บใช้ไม่ได้ แสดงเฉพาะเมนู */ }
  const nm = el('input', { type: 'text', value: S.name, id: 'd-name', 'aria-label': 'ชื่อกระดาน' }); nm.oninput = () => { S.name = nm.value; $('bname').textContent = S.name || 'ไม่มีชื่อ'; lazy(); };
  const size = v => { const [w, h] = v.split('x').map(Number), dx = (w - S.w) / 2, dy = (h - S.h) / 2; S.items.forEach(i => { i.x += dx; i.y += dy; }); S.w = w; S.h = h; commit(); fit(); if (S.items.some(i => i.x < 0 || i.y < 0 || i.x > w || i.y > h)) toast('บางชิ้นอยู่นอกกรอบ ย้ายเข้ามาหรือเลือกขนาดใหญ่ขึ้น'); boards(); }, start = s => { dlg.close(); use(clean(s)); };
  modal('กระดาน', field('ชื่อ', nm), field('พื้นหลัง', choices(BOARDS, S.bg, v => { S.bg = v; commit(); boards(); })), field('แบบหมุด', choices({ '': 'หัวกลม', push: 'หมุดปัก' }, S.pins, v => { if (v) S.pins = v; else delete S.pins; commit(); boards(); })), field('ขนาด', choices(SIZES, `${S.w}x${S.h}`, size)),
    el('h3', { textContent: 'ไฟล์กระดาน' }), row(btn('บันทึกเป็นไฟล์', saveFile), btn('เปิดไฟล์', () => { $('f-open').value = ''; $('f-open').click(); })), el('h3', { textContent: 'เริ่มกระดานใหม่' }), row(btn('กระดานเปล่า', () => start(blank())), btn('ตัวอย่าง: ไม้ก๊อกกับไทม์ไลน์', () => start(SAMPLES.cork())), btn('ตัวอย่าง: กระดาษคราฟต์กับแผนที่', () => start(SAMPLES.kraft())), btn('ตัวอย่าง: ผนังข่าวตัด', () => start(SAMPLES.fern()))),
    el('h3', { textContent: 'กระดานในเครื่องนี้' }), el('ul', { className: 'bl' }, ...L.map(b => { const now = b.id === bid, x = btn('ลบ', async () => { if (!x.dataset.sure) { x.dataset.sure = 1; x.textContent = 'ยืนยันลบถาวร'; return; } await removeBoard(b.id); boards(); }, 'b del'); return el('li', {}, el('button', { type: 'button', className: now ? 'on' : '', onclick: async () => { if (!now) await openStored(b.id); dlg.close(); } }, b.name || 'ไม่มีชื่อ', el('small', { textContent: now ? 'เปิดอยู่' : new Date(b.t).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }) })), x); })),
    el('p', { className: 's', textContent: 'รูปและข้อความเก็บในเบราว์เซอร์ของเครื่องนี้ แอพไม่ส่งขึ้นเซิร์ฟเวอร์ ถ้าล้างข้อมูลเบราว์เซอร์งานจะหาย จึงควรบันทึกเป็นไฟล์สำรองไว้' }));
}
function timeline() {
  const t = el('textarea', { rows: 8, id: 'd-tl', 'aria-label': 'รายการเหตุการณ์', value: '08:00 เหตุการณ์แรก\n09:30 เหตุการณ์ถัดมา\n! 10:15 เวลาเกิดเหตุ' });
  modal('สร้างไทม์ไลน์', el('p', { className: 's', textContent: 'หนึ่งบรรทัดต่อหนึ่งเหตุการณ์ ขึ้นต้นด้วยเวลา เว้นวรรค แล้วตามด้วยข้อความ ใส่ ! หน้าบรรทัดเพื่อให้เป็นการ์ดสีแดง' }), el('div', { className: 'f' }, t), el('div', { className: 'row f' }, btn('ปักไทม์ไลน์', () => {
    const R = t.value.split('\n').map(l => l.trim()).filter(Boolean); if (!R.length) return; flush(); dlg.close(); if (tool !== 'sel') setTool('sel');
    const W = 230, G = 20, H = 196, per = clamp(Math.floor((S.w - 160) / (W + G)), 1, R.length), n = [], c = centre(), rows = Math.ceil(R.length / per), full = per * (W + G) + 30, x0 = clamp(c[0] - full / 2, 50, Math.max(50, S.w - full - 50)), y0 = clamp(c[1], 60, Math.max(60, S.h - rows * H));
    for (let r = 0; r < rows; r++) {
      const L = R.slice(r * per, r * per + per), y = y0 + r * H, p = [x0, x0 + L.length * (W + G) + 30].map(x => { const q = make('pin', x, y); S.items.push(q); n.push(q.id); return q.id; }); S.strings.push({ id: uid(), a: { id: p[0] }, b: { id: p[1] }, color: 'white', thick: 4, sag: 0 });
      L.forEach((l, i) => { const hot = l.startsWith('!'), m = l.replace(/^!\s*/, '').match(/^(\S+)\s*\|?\s*(.*)$/) || [0, l, ''], q = make('event', x0 + 15 + (i + .5) * (W + G), y + 84); Object.assign(q, { title: m[1], body: m[2], color: hot ? '#b8161f' : (i + r) % 2 ? '#fbeca2' : '#fffdf6' }); S.items.push(q); n.push(q.id); });
    }
    sel = new Set(n); commit(); inspect(); fit(cw <= 760);
  }, 'pri'), btn('ยกเลิก', () => dlg.close())));
}
function more() {
  modal('เพิ่มชิ้นอื่น', el('div', { className: 'row f' }, btn('แผนที่', () => { dlg.close(); add('photo', null, { art: 'map', w: 420, h: 480, r: 0, title: 'แผนที่', back: true }); }), ...['mark', 'label', 'head', 'stamp', 'legend', 'event', 'pin'].map(k => btn(KIND[k].n, () => { dlg.close(); add(k); }))),
    el('h3', { textContent: 'ปุ่มลัด' }), el('dl', { className: 'keys' }, ...[['V / C', 'เลือก / โยงเชือก'], ['ดับเบิลคลิก', 'แก้ข้อความ หรือเพิ่มโน้ตเมื่อคลิกที่ว่าง'], ['Shift + ลาก', 'เลือกหลายชิ้น'], ['Ctrl + C / V / D', 'คัดลอก / วาง / ทำสำเนา'], ['Ctrl + Z / Y', 'ย้อนกลับ / ทำซ้ำ'], ['Ctrl + S', 'บันทึกเป็นไฟล์'], ['ลูกศร', 'ขยับทีละนิด (กด Shift ขยับไกลขึ้น)'], [', / .', 'เลือกชิ้นก่อนหน้า / ถัดไป'], ['Delete', 'ลบ'], ['0', 'พอดีจอ']].flatMap(([a, b]) => [el('dt', { textContent: a }), el('dd', { textContent: b })])), el('p', { className: 's', textContent: 'ลากไฟล์รูปมาวาง หรือวางรูปจากคลิปบอร์ดได้เลย ถ้าวางบนการ์ดบุคคลจะเปลี่ยนรูปของการ์ดนั้น' }));
}

// ---------- ไฟล์ ----------
const host = window.claude?.use ? Promise.resolve(claude.use('downloads')).catch(() => null) : null;
async function download(ext, blob) {
  const name = (S.name.replace(/[\\/:*?"<>|\n]/g, '-').trim().slice(0, 70) || 'กระดาน') + ext; let why = 'unavailable';
  if (!host) { const a = el('a', { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); return; }
  try { const d = await host; if (d) { await d.save({ filename: name, data: blob }); return; } } catch (e) { why = e?.code; }
  if (why === 'declined') toast('ยกเลิกการบันทึกไฟล์แล้ว'); else if (why === 'rate_limited') toast('มีหน้าต่างบันทึกไฟล์ค้างอยู่ ตอบหน้าต่างนั้นก่อน แล้วลองใหม่');
  else if (ext === '.png') { // บันทึกตรง ๆ ไม่ได้ ให้ผู้ใช้เซฟจากภาพเอง
    const u = URL.createObjectURL(blob); modal('บันทึกภาพ', el('p', { className: 's', textContent: 'กดค้างที่ภาพหรือคลิกขวา แล้วเลือกบันทึกรูปภาพ' }), el('img', { src: u, alt: 'ภาพกระดาน', className: 'shot' })); dlg.addEventListener('close', () => URL.revokeObjectURL(u), { once: true });
  } else toast('เปิดจากที่นี่บันทึกไฟล์ไม่ได้ ลองเปิดหน้านี้ในเบราว์เซอร์บนคอมพิวเตอร์');
}
const isPic = u => typeof u === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u);
function saveFile() { flush(); const o = {}; for (const k of refs(JSON.stringify(S))) if (imgs[k]) o[k] = imgs[k]; download('.json', new Blob([JSON.stringify({ app: 'crazy-wall', board: S, imgs: o })], { type: 'application/json' })); }
$('f-open').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try { const o = JSON.parse(await f.text()), b = clean(o.board), map = {}; for (const i of b.items) if (i.img) { const u = o.imgs && own(o.imgs, i.img) ? o.imgs[i.img] : null; if (isPic(u)) { map[i.img] ||= uid(); imgs[map[i.img]] = u; i.img = map[i.img]; } else delete i.img; } dlg.close(); use(b); }
  catch { toast('ไฟล์นี้ไม่ใช่ไฟล์กระดานของแอพ'); }
};
async function png() {
  flush(); toast('กำลังสร้างภาพ…'); await document.fonts?.ready; const k = Math.min(2, 8000 / Math.max(S.w, S.h), Math.sqrt(16e6 / (S.w * S.h))), c = el('canvas', { width: Math.round(S.w * k), height: Math.round(S.h * k) }), g = c.getContext('2d'); g.scale(k, k);
  const wait = () => S.items.some(i => { if (!i.img || !own(imgs, i.img)) return false; const f = own(TONES, i.filter) ? i.filter : ''; return !imageOf(i.img, f) && !bmp[i.img + '|' + f]?.bad; }); for (let n = 0; n < 100 && wait(); n++) await new Promise(r => setTimeout(r, 50));
  render(g, S, focus ? near(focus) : null); c.toBlob(b => { $('toast').hidden = true; if (b) download('.png', b); else toast('สร้างภาพไม่สำเร็จ ลองเลือกขนาดกระดานเล็กลง'); }, 'image/png');
}

// ---------- ค้นหา / ปุ่ม ----------
let found = [];
$('q').oninput = () => {
  const v = $('q').value.trim().toLowerCase(), z = v.replace(/[-\s]/g, ''); found = []; hitI = 0; hits = null;
  if (v) { found = S.items.filter(i => [i.title, i.sub, i.body, i.stamp].some(t => { if (!t) return false; const s = plain(t).toLowerCase(); return s.includes(v) || (z && s.replace(/[-\s]/g, '').includes(z)); })); hits = new Set(found.map(i => i.id)); for (const s of S.strings) if (s.label?.toLowerCase().includes(v)) { hits.add(s.id); for (const e of [s.a, s.b]) if (!hits.has(e.id)) { hits.add(e.id); found.push(get(e.id)); } } }
  $('qn').textContent = v ? found.length || 'ไม่พบ' : ''; if (found[0]) show(found[0]); else if (!v) fit(cw <= 760); redraw();
};
$('q').onkeydown = e => { if (e.key === 'Enter' && found.length) { hitI = (hitI + (e.shiftKey ? found.length - 1 : 1)) % found.length; show(found[hitI]); $('qn').textContent = `${hitI + 1}/${found.length}`; } if (e.key === 'Escape') { $('q').value = ''; $('q').oninput(); cv.focus(); } };
for (const [t, k, n, fn] of [['sel', 'sel', 'เลือก'], ['str', 'str', 'โยงเชือก'], [], [0, 'person', 'บุคคล', () => add('person')], [0, 'photo', 'รูปภาพ', () => pickImage()], [0, 'phone', 'เบอร์โทร', () => add('phone')], [0, 'note', 'โน้ต', () => add('note')], [0, 'doc', 'เอกสาร', () => add('doc')], [0, 'news', 'ข่าวตัด', () => add('news')], [0, 'time', 'ไทม์ไลน์', timeline], [0, 'more', 'อื่น ๆ', more]]) { if (!k) { $('rail').append(el('hr')); continue; } const b = el('button', { type: 'button', onclick: fn || (() => setTool(t)) }, svg(k), n); if (t) { b.dataset.t = t; b.setAttribute('aria-pressed', t === tool); } $('rail').append(b); }
for (const [id, k, fn] of [['b-undo', 'undo', () => travel(-1)], ['b-redo', 'redo', () => travel(1)], ['z-in', 'plus', () => zoom(1.25)], ['z-out', 'minus', () => zoom(.8)]]) { $(id).append(svg(k)); $(id).onclick = fn; }
$('z-fit').onclick = () => fit(); $('b-board').onclick = boards; $('b-png').onclick = png;
addEventListener('keydown', e => {
  if (dlg.open || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; const c = e.ctrlKey || e.metaKey, k = e.code, no = () => e.preventDefault();
  if (c) {
    if (k === 'KeyZ') { no(); travel(e.shiftKey ? 1 : -1); } else if (k === 'KeyY') { no(); travel(1); } else if (k === 'KeyC') copy(); else if (k === 'KeyX') { if (copy()) del(); } else if (k === 'KeyD') { no(); if (copy()) paste(); } else if (k === 'KeyA') { no(); if (tool !== 'sel') setTool('sel'); sel = new Set(S.items.map(i => i.id)); inspect(); redraw(); } else if (k === 'KeyS') { no(); saveFile(); } return;
  }
  if (e.altKey) return;
  if (e.key === 'Delete' || e.key === 'Backspace') { if (sel.size) { no(); del(); } } else if (e.key === 'Escape') { focus = null; setTool('sel'); } else if (k === 'KeyV') setTool('sel'); else if (k === 'KeyC') setTool('str'); else if (k === 'Digit0') fit(); else if (k === 'Comma') cycle(-1); else if (k === 'Period') cycle(1);
  else if (e.key.startsWith('Arrow') && sel.size) { no(); const d = e.shiftKey ? 20 : 3; for (const i of [...picks(), ...riders([...sel])]) if (!i.lock) { i.x += e.key === 'ArrowLeft' ? -d : e.key === 'ArrowRight' ? d : 0; i.y += e.key === 'ArrowUp' ? -d : e.key === 'ArrowDown' ? d : 0; } lazy(); }
});
addEventListener('paste', e => { if (dlg.open || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; const f = [...(e.clipboardData?.files || [])].filter(x => x.type.startsWith('image/')), q = one(); if (f.length) { e.preventDefault(); addImages(f, null, q?.type && KIND[q.type].img ? q : null); } else paste(); });

// ---------- เริ่ม ----------
const ro = new ResizeObserver(resize); ro.observe(cv); resize();
const fresh = () => { clearText(); clearArt(); clearShots(); redraw(); }; if (document.fonts) { document.fonts.addEventListener('loadingdone', fresh); for (const f of ['400 20px Sarabun', '600 20px Sarabun', '700 20px Sarabun', '400 20px Mali', '700 20px Mali', '600 20px Kanit', '700 20px Kanit']) document.fonts.load(f, 'กขA1').then(fresh, () => {}); }
let begun = false;
async function start(d) {
  if (begun) return; begun = true; let ok = false;
  try { if (d?.board) { const b = clean(d.board); for (const k in d.imgs || {}) if (isPic(d.imgs[k])) imgs[k] = d.imgs[k]; await pull(JSON.stringify(b)).catch(() => {}); use(b, String(d.id)); later(); ok = true; } } catch { /* ส่งต่อมาไม่สมบูรณ์ เปิดจากที่เก็บแทน */ }
  try { if (!ok) { const id = localStorage.getItem('cw-last'); ok = !!id && await openStored(id); } if (ok) await purge(); } catch { /* ไม่มีของเดิม */ }
  if (!ok) use(clean(SAMPLES.cork())); requestAnimationFrame(frame);
}
// ถ้าหน้าเว็บโหลดใหม่ระหว่างแก้งาน (เช่น มีแอพรุ่นใหม่) ส่งกระดานที่เปิดอยู่ข้ามไปด้วย รูปแนบไปเฉพาะเมื่อเครื่องนี้เก็บลงเบราว์เซอร์ไม่ได้
const hot = window.claude?.hot;
try { hot?.snapshot?.(() => { flush(); const o = {}; if (warned) for (const k of refs(JSON.stringify(S))) if (imgs[k]) o[k] = imgs[k]; return { id: bid, board: S, imgs: o }; }); } catch { /* ไม่รองรับก็ใช้ของที่บันทึกไว้ */ }
if (hot?.ready) { hot.ready(start); setTimeout(start, 3000); } else start(hot?.data);
}
