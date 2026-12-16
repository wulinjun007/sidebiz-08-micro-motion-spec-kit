// 实测：Style Dictionary v5 把 DTCG 格式的动效 token 编译成 CSS 变量 / JS / JSON
import StyleDictionary from 'style-dictionary';
import { readFileSync, writeFileSync } from 'node:fs';
const t0 = Date.now();
const sd = new StyleDictionary({
  source: [new URL('../samples/tokens/motion.tokens.json', import.meta.url).pathname],
  platforms: {
    css: { transformGroup: 'css', buildPath: new URL('../samples/tokens-build/', import.meta.url).pathname, files: [{ destination: 'motion.css', format: 'css/variables' }] },
    js: { transformGroup: 'js', buildPath: new URL('../samples/tokens-build/', import.meta.url).pathname, files: [{ destination: 'motion.js', format: 'javascript/es6' }] },
    json: { transformGroup: 'js', buildPath: new URL('../samples/tokens-build/', import.meta.url).pathname, files: [{ destination: 'motion.flat.json', format: 'json/flat' }] }
  }
});
await sd.buildAllPlatforms();
const css = readFileSync(new URL('../samples/tokens-build/motion.css', import.meta.url), 'utf8');
const vars = css.match(/--[\w-]+:\s*[^;]+/g) || [];
const out = { style_dictionary: JSON.parse(readFileSync(new URL('./node_modules/style-dictionary/package.json', import.meta.url))).version, css_vars: vars.length, sample: vars.filter(v => /easing-standard|duration-base|hmi-feedback/.test(v)), ms: Date.now() - t0 };
writeFileSync(new URL('./t1_out.json', import.meta.url), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
