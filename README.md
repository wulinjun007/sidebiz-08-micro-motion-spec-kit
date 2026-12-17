# sidebiz-08-micro-motion-spec-kit

方向 08：原创可商用「通用界面微动效 / 交互规范与组件母版」研究站。

- 在线：https://wulinjun007.github.io/sidebiz-08-micro-motion-spec-kit/
- 完整报告：report.md
- 微动效试验台：首页 `#lab`（5 个组件，时长 / 缓动 / 位移可调，60fps 摄影表，普通 / 驾驶中 / 减弱动效检查，导出 CSS / Lottie / Token / 规范表）
- 组件与状态：`#states`（5 组件 × 8 状态外观矩阵）
- 实测对账：`#verify`（t1–t4 输出、Playwright 录制视频、7 天验证线）
- 全球坐标：`#global`（Apple HIG、Material 3、Fluent 2、Carbon、Polaris、Primer、WCAG 2.2、NHTSA 2013、W3C、DTCG）
- GitHub 20 深测：`#github`（20 个项目的许可证、commit、评分与试跑命令）
- GitHub Top 50：`#top50`（50 个设计规范 / 组件库 / 动效 / 工具链项目，数据取自 2026-12-17 GitHub API）
- 方法、风险、迭代：`#method`、`#risks`、`#rounds`
- 页面右上角「规范视图」可标出主要组件的动效参数。

## 文件

- `index.html` / `styles.css` / `app.js`：站点本体（纯静态，无构建步骤）
- `site-data.js`：由 `samples/ranked-repos.json`、`samples/top50-repos.json`、`samples/tokens/motion.tokens.json`、`trials/t1–t4_out.json` 汇总生成；重新生成：`node tools/build-site-data.mjs`
- `assets-data-video.js`：Playwright 录制的母版预览视频（base64 webm，199,980 字节）
- `samples/`：token、Style Dictionary 产物、Ranked 20 / Top 50 数据、自制组件页与 Lottie
- `trials/`：t1–t4 试跑脚本与输出（style-dictionary、sd-transforms、playwright、lottie-web）
- `diagrams/`：20 个深测项目的结构图
- `iterations/ROUND_LOG.md`：R1–R6 去 AI 味与改版记录
- `report.md`：完整文字报告

## 本地预览

```bash
python3 -m http.server 8808
# 打开 http://127.0.0.1:8808/
```

## 授权说明

本仓库的组件、token、Lottie JSON、脚本、图表与状态矩阵均为代码自制。页面不使用 AI 生成示意图；预览视频由 Playwright 录制自制组件页面。字体使用系统字体，不打包第三方字体。交付物不包含非 OSI 或附加条款的库（GSAP、animate.css、Remotion 仅作对照）。定价、工时、HMI 300ms 上限与 7 天验证线均为建议值，已在页面标注。

## 部署

`main` 与 `gh-pages` 同源；GitHub Pages 从 `gh-pages` 分支根目录发布，没有自定义 GitHub Actions 工作流。
