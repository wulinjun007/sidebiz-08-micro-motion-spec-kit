// 从 samples/ 与 trials/ 的 JSON 重新生成 site-data.js
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const tokens = read('samples/tokens/motion.tokens.json');
const data = {
  tokens: tokens.motion,
  trials: Object.fromEntries(['t1', 't2', 't3', 't4'].map((k) => [k, read(`trials/${k}_out.json`)])),
  repos20: read('samples/ranked-repos.json'),
  top50: read('samples/top50-repos.json'),
};
const out = '// 数据由 samples/*.json 与 trials/*_out.json 生成；GitHub 星标与许可证取自 2026-12-17 的 API 查询\nwindow.MM=' + JSON.stringify(data) + ';\n';
writeFileSync(join(root, 'site-data.js'), out);
console.log('site-data.js', Buffer.byteLength(out), 'bytes');
