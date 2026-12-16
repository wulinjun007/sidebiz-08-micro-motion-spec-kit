// 实测：用代码从 token 生成原创 Lottie JSON（spinner / press），在本机 Chrome 中用 lottie-web 渲染并逐帧截图比对
import { chromium } from 'playwright-core';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const FR = 60, ms2f = ms => Math.round(ms / 1000 * FR);
const ease = ([x1, y1, x2, y2]) => ({ o: { x: [x1], y: [y1] }, i: { x: [x2], y: [y2] } });
const tr = { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } };
const ks = (extra) => Object.assign({ o: { a: 0, k: 100 }, r: { a: 0, k: 0 }, p: { a: 0, k: [60, 60, 0] }, a: { a: 0, k: [0, 0, 0] }, s: { a: 0, k: [100, 100, 100] } }, extra);
const spinOp = ms2f(800);
const spinner = { v: '5.7.0', fr: FR, ip: 0, op: spinOp, w: 120, h: 120, nm: 'd08-spinner-800ms', ddd: 0, assets: [], layers: [{ ddd: 0, ind: 1, ty: 4, nm: 'arc', sr: 1, ao: 0, ip: 0, op: spinOp, st: 0, bm: 0,
  ks: ks({ r: { a: 1, k: [Object.assign({ t: 0, s: [0] }, ease([0, 0, 1, 1])), { t: spinOp, s: [360] }] } }),
  shapes: [{ ty: 'gr', nm: 'g', it: [{ ty: 'el', nm: 'ring', p: { a: 0, k: [0, 0] }, s: { a: 0, k: [72, 72] } }, { ty: 'st', nm: 'stroke', c: { a: 0, k: [0.784, 0.063, 0.18, 1] }, o: { a: 0, k: 100 }, w: { a: 0, k: 8 }, lc: 2, lj: 2 }, { ty: 'tm', nm: 'trim', s: { a: 0, k: 0 }, e: { a: 0, k: 30 }, o: { a: 0, k: 0 }, m: 1 }, tr] }] }] };
const pf = ms2f(120);
const press = { v: '5.7.0', fr: FR, ip: 0, op: pf * 2, w: 120, h: 120, nm: 'd08-press-120ms', ddd: 0, assets: [], layers: [{ ddd: 0, ind: 1, ty: 4, nm: 'btn', sr: 1, ao: 0, ip: 0, op: pf * 2, st: 0, bm: 0,
  ks: ks({ s: { a: 1, k: [Object.assign({ t: 0, s: [100, 100, 100] }, ease([0.2, 0, 0, 1])), Object.assign({ t: pf, s: [97, 97, 100] }, ease([0.2, 0, 0, 1])), { t: pf * 2, s: [100, 100, 100] }] } }),
  shapes: [{ ty: 'gr', nm: 'g', it: [{ ty: 'rc', nm: 'rect', p: { a: 0, k: [0, 0] }, s: { a: 0, k: [96, 40] }, r: { a: 0, k: 0 } }, { ty: 'fl', nm: 'fill', c: { a: 0, k: [0.067, 0.067, 0.067, 1] }, o: { a: 0, k: 100 } }, tr] }] }] };
const dir = new URL('../samples/lottie/', import.meta.url).pathname; mkdirSync(dir, { recursive: true });
writeFileSync(dir + 'spinner.json', JSON.stringify(spinner)); writeFileSync(dir + 'press.json', JSON.stringify(press));
const lib = readFileSync(new URL('./node_modules/lottie-web/build/player/lottie.min.js', import.meta.url), 'utf8');
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 300, height: 160 } }); const errs = []; p.on('pageerror', e => errs.push(String(e)));
await p.setContent('<div id="a" style="width:120px;height:120px;display:inline-block"></div><div id="b" style="width:120px;height:120px;display:inline-block"></div>');
await p.addScriptTag({ content: lib });
const info = await p.evaluate(([s, pr]) => { window.A = lottie.loadAnimation({ container: document.getElementById('a'), renderer: 'svg', loop: false, autoplay: false, animationData: s });
  window.B = lottie.loadAnimation({ container: document.getElementById('b'), renderer: 'svg', loop: false, autoplay: false, animationData: pr });
  return { spinnerFrames: A.totalFrames, pressFrames: B.totalFrames, fr: A.frameRate, version: lottie.version }; }, [spinner, press]);
const hashes = [];
for (const fr of [0, 12, 24, 36]) { await p.evaluate(f => { A.goToAndStop(f, true); B.goToAndStop(Math.min(f, 7), true); }, fr); hashes.push(createHash('md5').update(await p.locator('#a').screenshot()).digest('hex').slice(0, 8)); }
const pressScale = await p.evaluate(() => { B.goToAndStop(7, true); return document.querySelector('#b svg g g').getAttribute('transform'); });
await b.close();
const out = { lottie_web: info.version, spinner: { frames: info.spinnerFrames, ms: Math.round(info.spinnerFrames / info.fr * 1000), distinct_frames: new Set(hashes).size, hashes }, press: { frames: info.pressFrames, transform_at_peak: pressScale }, page_errors: errs.length, files: ['samples/lottie/spinner.json', 'samples/lottie/press.json'] };
writeFileSync(new URL('./t4_out.json', import.meta.url), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
