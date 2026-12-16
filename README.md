# sidebiz-08-micro-motion-spec-kit

方向 08：原创可商用「通用界面微动效 / 交互规范与组件母版」研究站。

- 在线：https://wulinjun007.github.io/sidebiz-08-micro-motion-spec-kit/
- 完整报告：report.md
- 微动效试验台：首页 #tool（时长 / 缓动 / 位移可调，60fps 摄影表，驾驶中与减弱动效检查，导出 CSS / Lottie / Token / 规范表）
- token 唯一来源：samples/tokens/motion.tokens.json → samples/tokens-build/（Style Dictionary 生成）
- 试跑脚本与输出：trials/t1–t4（style-dictionary、sd-transforms、playwright、lottie-web）
- 自制母版预览：samples/kit/；自制 Lottie：samples/lottie/
- 迭代记录：iterations/ROUND_LOG.md

授权说明：本仓库的组件、token、Lottie JSON、脚本都是自制。示意照片为 AI 生成（页面图注已标明），以 base64 内嵌在 assets-data-*.js。预览视频由 Playwright 录制自制页面。定价、工时和 HMI 300ms 上限均为建议值。

部署：gh-pages 分支直接发布，没有自定义 GitHub Actions 工作流。
