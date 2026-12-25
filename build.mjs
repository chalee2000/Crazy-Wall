// รวมไฟล์ใน src/ เป็น index.html ไฟล์เดียว เปิดเดี่ยว ๆ ได้โดยไม่ต้องมีไฟล์อื่นอยู่ข้าง ๆ
// วิธีใช้: node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const file = f => new URL(f, import.meta.url), text = f => readFileSync(file('src/' + f), 'utf8');
const css = f => text(f).replace(/url\(\.\.\/(fonts\/[\w-]+\.woff2)\)/g, (_, p) => `url(data:font/woff2;base64,${readFileSync(file('src/' + p)).toString('base64')})`);
const js = f => { const t = text(f); if (/<\/script|<!--/i.test(t)) throw Error(`${f} มีข้อความที่ทำให้แท็ก script จบก่อนกำหนด`); return t; };

const page = text('index.html')
  .replace('<meta charset="utf-8">\n', m => m + '<!-- สร้างจาก src/ ด้วยคำสั่ง node build.mjs ถ้าจะแก้ ให้แก้ใน src/ แล้วสั่งสร้างใหม่ -->\n')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => `<style>\n${css(f)}</style>\n`)
  .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${js(f)}</script>\n`);
if (/<script src|<link |url\((?!data:)/.test(page)) throw Error('ยังมีไฟล์ที่ไม่ได้รวมเข้ามา');
writeFileSync(file('index.html'), page);
console.log(`index.html ${Math.round(page.length / 1024)} KB`);
