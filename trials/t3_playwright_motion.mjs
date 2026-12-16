// 实测：Playwright 驱动本机 Chrome，核对组件实际动画时长/缓动是否等于 token；模拟 reduced-motion；录制预览视频
import { chromium } from 'playwright-core';
import { writeFileSync, readdirSync, renameSync, statSync, mkdirSync } from 'node:fs';
const URL0 = process.env.BASE || 'http://localhost:8808/samples/kit/';
const EXPECT = { press: [120, 'cubic-bezier(0.2, 0, 0, 1)'], toggle: [200, 'cubic-bezier(0.2, 0, 0, 1)'], toast: [200, 'cubic-bezier(0, 0, 0.2, 1)'], modal: [200, 'cubic-bezier(0, 0, 0.2, 1)'] };
const SEL = { press: '#btn', toggle: '#tg', toast: '#toast', modal: '#modal' };
const t0 = Date.now();
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
async function measure(reduced) {
  const ctx = await browser.newContext({ reducedMotion: reduced ? 'reduce' : 'no-preference', viewport: { width: 900, height: 420 } });
  const p = await ctx.newPage(); await p.goto(URL0); await p.waitForTimeout(300);
  const rows = {};
  for (const k of Object.keys(EXPECT)) {
    rows[k] = await p.evaluate(([k, sel]) => { window.K[k](); const el = document.querySelector(sel);
      const an = el.getAnimations({ subtree: true }); return an.map(a => ({ prop: a.transitionProperty || a.animationName, dur: a.effect.getTiming().duration, easing: a.effect.getTiming().easing })); }, [k, SEL[k]]);
  }
  rows.spinner = await p.evaluate(() => document.getElementById('sp').getAnimations().map(a => ({ prop: a.animationName, dur: a.effect.getTiming().duration, iterations: a.effect.getTiming().iterations })));
  await ctx.close(); return rows;
}
const normal = await measure(false), reduced = await measure(true);
const checks = Object.keys(EXPECT).map(k => { const a = normal[k][0] || {}; return { comp: k, expect_ms: EXPECT[k][0], actual_ms: a.dur, easing_ok: a.easing === EXPECT[k][1], pass: a.dur === EXPECT[k][0] && a.easing === EXPECT[k][1] }; });
const reducedOk = Object.keys(EXPECT).every(k => (reduced[k] || []).every(a => a.dur <= 1)) && reduced.spinner.length === 0;
// 录制预览视频
const vdir = new URL('./video-tmp/', import.meta.url).pathname; mkdirSync(vdir, { recursive: true });
const vctx = await browser.newContext({ viewport: { width: 640, height: 360 }, recordVideo: { dir: vdir, size: { width: 640, height: 360 } } });
const vp = await vctx.newPage(); await vp.goto(URL0); await vp.waitForTimeout(400);
for (let i = 0; i < 2; i++) for (const k of ['press', 'toggle', 'toast', 'modal']) { await vp.evaluate(k => window.K[k](), k); await vp.waitForTimeout(450); }
await vctx.close();
const vf = readdirSync(vdir).find(f => f.endsWith('.webm')); const dest = new URL('../assets/kit-preview.webm', import.meta.url).pathname; renameSync(vdir + vf, dest);
await browser.close();
const out = { playwright: '1.66.0', checks, all_pass: checks.every(c => c.pass), reduced_motion_ok: reducedOk, spinner: normal.spinner, reduced_sample: reduced.toast, video: { file: 'assets/kit-preview.webm', bytes: statSync(dest).size }, seconds: (Date.now() - t0) / 1000 };
writeFileSync(new URL('./t3_out.json', import.meta.url), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
