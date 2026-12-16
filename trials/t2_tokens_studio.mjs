// 部分实测：Tokens Studio（Figma 插件）导出的 token 格式，用官方 @tokens-studio/sd-transforms 转成 CSS；插件本体需 Figma 桌面端，未运行
import StyleDictionary from 'style-dictionary';
import { register } from '@tokens-studio/sd-transforms';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
register(StyleDictionary);
const dir = new URL('../samples/tokens-studio/', import.meta.url).pathname; mkdirSync(dir, { recursive: true });
// Tokens Studio 旧格式（value/type），模拟从插件导出
writeFileSync(dir + 'tokens.json', JSON.stringify({ motion: {
  duration: { base: { value: '200', type: 'duration' }, fast: { value: '{motion.duration.base} * 0.6', type: 'duration' } },
  easing: { standard: { value: { x1: 0.2, y1: 0, x2: 0, y2: 1 }, type: 'cubicBezier' } } } }, null, 1));
const sd = new StyleDictionary({ source: [dir + 'tokens.json'], preprocessors: ['tokens-studio'],
  platforms: { css: { transformGroup: 'tokens-studio', transforms: ['name/kebab'], buildPath: dir, files: [{ destination: 'tokens.css', format: 'css/variables' }] } } });
await sd.buildAllPlatforms();
const css = readFileSync(dir + 'tokens.css', 'utf8');
const out = { sd_transforms: JSON.parse(readFileSync(new URL('./node_modules/@tokens-studio/sd-transforms/package.json', import.meta.url))).version,
  lines: (css.match(/--[\w-]+:\s*[^;]+/g) || []), figma_plugin: '实测受限：Tokens Studio 插件需在 Figma 桌面端运行，本机无 Figma' };
writeFileSync(new URL('./t2_out.json', import.meta.url), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
