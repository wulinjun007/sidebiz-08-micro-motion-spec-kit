# 方向 08｜原创可商用「通用界面微动效 / 交互规范与组件母版」— 完整报告

在线：https://wulinjun007.github.io/sidebiz-08-micro-motion-spec-kit/

## 01 深度重写需求
先回答专家四问，再把原始需求改写成可以检验的版本。

### ① 顶尖专家会做、但你没要求的事

1. 先定 token 再做动效：时长、缓动、位移、错峰间隔是一套有限的数，所有组件只从这套数里取。素材风格杂乱，根源是没有这层约束。
2. 每个组件都要有完整的状态表：默认、悬停、按下、聚焦、禁用、加载、成功、错误，以及每两个状态之间的过渡。只做「好看的那一下」不够。
3. 每个动效都有「减弱动效」版本（prefers-reduced-motion），并写明在驾驶、医疗等场景的时长上限。
4. 规范和实现自动对账：用脚本读回页面上真实的动画时长，和规范表逐项比对（本站 t3 已实测）。
5. 授权文件和素材一样认真做：写清可以用在哪、不能转售源文件、字体和图标的来源，以及每个依赖库的许可证。
6. 同一份 token 同时输出 CSS、Lottie、Figma 变量三种格式，买家用哪种工具都能接上。

### ② 应该从哪些原始一手素材入手

| 素材 | 为什么是一手 | 获取方式 |
|---|---|---|
| W3C 规范原文：CSS Transitions / Animations、Web Animations API、Media Queries Level 5（prefers-reduced-motion） | 动效在浏览器里怎样运行，以这里为准 | w3.org 公开 |
| WCAG 2.2 的 2.3.3 动画来自交互、2.2.2 暂停停止隐藏 | 可访问性要求的出处 | w3.org 公开 |
| Design Tokens Community Group（DTCG）格式草案 | token 文件格式的出处 | designtokens.org 公开 |
| Lottie 格式规范（lottie/lottie-spec） | Lottie JSON 字段含义 | GitHub 公开 |
| NHTSA《视觉-手动驾驶员分心指南》（2013） | 单次视线离开道路 ≤2 秒、任务累计 ≤12 秒，是 HMI 时长约束的出处 | nhtsa.gov 公开 |
| 自己录的真机操作视频，逐帧数出常见系统控件的过渡时长 | 观察真实手感，只记数值，不复制视觉 | 本人录制，只用作参考 |

### ③ 具体方法与专业工具

- 方法：动画摄影表（dope sheet）逐帧规划、缓动曲线（cubic-bezier）与弹簧参数、状态表、动效分级（功能性 / 装饰性）、减弱动效映射。
- 工具：Style Dictionary（token 编译）、Tokens Studio（Figma 同步）、Playwright（读回动画、录预览视频、模拟减弱动效）、lottie-web（渲染校验）、Figma 变量与原型动效。
- AI 侧：模型只负责起草组件状态表和参数初稿；裁判是脚本（时长对账、减弱动效检查、许可证清单）。

### ④ 你我之外的客观依据

- 可复现：t3 用 getAnimations() 读回 4 个组件的实际时长和缓动，全部等于 token；减弱动效下全部降到 1ms（trials/t3_out.json）。
- 可计算：Lottie 帧数＝时长×帧率，800ms×60fps＝48 帧，渲染实测一致（trials/t4_out.json）。
- 有标准出处：WCAG 条款号、NHTSA 指南的 2 秒/12 秒。
- 许可证有原文：本站对 GSAP、animate.css、Remotion、Fluent UI 都读取了许可证原文，不只看 GitHub 标签。
- 市场信号（邻近外推）：小红书绘画/设计素材 18 个商品累计已售 95,651，中位 2.99 元。原创底纹 7.9 元 / ≈1.5万；LUT 38.5 元 / ≈1.2万（第三方榜单累计口径）。国内没有找到组件/动效母版的直接成交证据。

### 重写后的需求

产品：一套原创、可商用的「通用界面微动效与组件母版」。首个小包包含 5 个组件：按钮、开关、Toast、加载、弹窗。

- 每个组件交付 8 种状态的状态表（默认/悬停/按下/聚焦/禁用/加载/成功/错误）。另附过渡参数、CSS 片段、Lottie JSON、Figma 组件与变量、减弱动效版本和预览视频。
- 统一来源：一份 motion.tokens.json，脚本生成 CSS / JS / JSON；Lottie 也由同一份 token 生成。
- 发货前必须通过：Playwright 对账全部一致；减弱动效检查通过；Lottie 渲染 0 报错；依赖许可证清单里没有非 OSI 或附加条款的库被打包。
- 定价假设（建议值，未验证）：小包 29.9 元 / 系列包 99 元 / 商用扩展授权（团队、客户项目）199 元。
- 7 天验证：做 1 个小包样板和预览视频，写上架草稿，由本人确认后发布。成功线建议值＝收藏 ≥30 且咨询 ≥5 且成交 ≥2；止损线建议值＝7 天收藏 <10。
- 红线：零官方 IP、不临摹他人组件库、字体与图标只用可商用许可（如 SIL OFL）、授权条款写清楚。


## 02 四档年薪的 AI 用法
区别不在 prompt，而在谁定义裁判、谁掌握验证回路。每一档都落到「动效母版」上。

| 层级 | AI 角色 | 人做什么 | 方向 08 的具体工作流 | 别人抄不走的部分 |
|---|---|---|---|---|
| 30–80w | 起草状态表和参数 | 亲自调手感、做 Figma 组件 | AI 列出组件状态 → 人在 Figma 里做 → 手动导出 GIF | 手感和细节 |
| 100–300w | 自动化生产台 | 设计 token 体系和对账规则 | token → Style Dictionary 出 CSS → 代码生成 Lottie → Playwright 对账并录视频 → 人只看不一致项 | 规范与实现自动一致 |
| 500w–千万 | 评估标准制定者 | 定义「好的微动效」可测量的标准 | 把时长上限、减弱动效、驾驶场景约束写成公开的检查规则；让 AI 扮演晕动症用户、驾驶中的用户来挑问题 | 标准本身被引用 |
| 上亿 | 决策沙盘 | 决定做素材店、插件还是 SaaS | 推演：一次性素材包 / Figma 插件订阅 / 嵌入 AI 编程工具的动效 skill，各自的复购和被替代风险 | 路线判断 |

### 现在就能跑的工作流（个人、零额外资源）

1. 先写裁判：时长对账、减弱动效、Lottie 渲染、许可证清单四项检查（本站 t1–t4 已经能跑）。
2. 改 token：只在 motion.tokens.json 里改数。
3. 生成：一条命令生成 CSS / JS / Lottie，并录预览视频。
4. 对抗：让模型扮演「对动效敏感、容易晕」的用户，指出哪些动效应该在减弱动效下完全取消。
5. 交付：检查全部通过才打包。

> 对 HMI 转型的直接迁移：座舱动效最受约束的就是时长和注意力。「token + 驾驶场景上限 + 自动对账」可以直接写成作品集里的方法论页。


## 03 GitHub 20 个项目：统一样题与排名
检索时间 2026-12-17 04:15–04:20（上海时间）。每个项目都用 listCommits 取到默认分支最新 commit；GSAP、animate.css、Remotion、Fluent UI 的许可证读取了原文。

### 统一样题
输入：一份组件清单（按钮、开关、Toast、加载、弹窗）和一句动效意图（例如「克制、快、适合工具类产品」）。处理：本地脚本负责编译和校验，远程模型起草状态表和参数初稿，本地模型兜底，设计师复核。输出：motion.tokens.json、CSS 变量、Lottie JSON、预览视频、规范表和授权清单。

**交付物**
- motion.tokens.json（唯一来源）与 CSS / JS / JSON 产物
- 每个组件的状态表与过渡参数
- 由 token 生成的 Lottie JSON 与预览视频
- 依赖许可证清单与授权说明

**通过标准**
1. Playwright 读回的实际时长、缓动与 token 完全一致
2. 减弱动效（reduced-motion）下所有过渡 ≤1ms、循环动画停止
3. Lottie 帧数＝时长×帧率，渲染 0 报错
4. 远程模型超时 → 本地模型继续起草；设计师退回某个组件 → 只重做该组件

候选 23 个，排除 shadcn-ui/ui、storybookjs/storybook、theatre-js/theatre。实纳 20 个。

| # | 项目 | commit | 日期 | ★ | 许可 | 适配/协同/追踪/维护 | 总分 | 状态 |
|---|---|---|---|---|---|---|---|---|
| 1 | [microsoft/playwright](https://github.com/microsoft/playwright) | 63ea496 | 2026-12-16 | 102677 | Apache-2.0 | 30/20/18/10 | 78 | 实测通过 |
| 2 | [style-dictionary/style-dictionary](https://github.com/style-dictionary/style-dictionary) | 539ed7f | 2026-12-16 | 4946 | Apache-2.0 | 34/18/14/10 | 76 | 实测通过 |
| 3 | [tokens-studio/figma-plugin](https://github.com/tokens-studio/figma-plugin) | 91e9d6c | 2026-12-14 | 1639 | MIT | 34/18/12/9 | 73 | 实测受限 |
| 4 | [motiondivision/motion](https://github.com/motiondivision/motion) | 95c12c6 | 2026-12-15 | 36755 | MIT | 36/14/12/10 | 72 | 源码或文档可见 |
| 5 | [LottieFiles/dotlottie-web](https://github.com/LottieFiles/dotlottie-web) | 2927c8d | 2026-12-15 | 982 | MIT | 36/14/12/9 | 71 | 源码或文档可见 |
| 6 | [remotion-dev/remotion](https://github.com/remotion-dev/remotion) | ae93df8 | 2026-12-16 | 79853 | Remotion License（非 OSI，公司规模超限需购买授权） | 30/18/16/4 | 68 | 源码或文档可见 |
| 7 | [juliangarnier/anime](https://github.com/juliangarnier/anime) | 271ec67 | 2026-12-16 | 75969 | MIT | 36/12/10/10 | 68 | 源码或文档可见 |
| 8 | [rive-app/rive-wasm](https://github.com/rive-app/rive-wasm) | 911d31d | 2026-12-16 | 1071 | MIT | 32/16/12/8 | 68 | 源码或文档可见 |
| 9 | [frankxai/awesome-motion-design-agent-skills](https://github.com/frankxai/awesome-motion-design-agent-skills) | f34fb25 | 2026-12-07 | 357 | CC0-1.0 | 28/26/6/8 | 68 | 源码或文档可见 |
| 10 | [junmer/mcp-server-lottiefiles](https://github.com/junmer/mcp-server-lottiefiles) | 343e7b2 | 2025-04-29 | 19 | MIT | 30/26/6/5 | 67 | 源码或文档可见 |
| 11 | [airbnb/lottie-web](https://github.com/airbnb/lottie-web) | bede03d | 2024-11-19 | 33063 | MIT | 36/12/10/6 | 64 | 实测通过 |
| 12 | [material-components/material-web](https://github.com/material-components/material-web) | 5789292 | 2026-12-16 | 11549 | Apache-2.0 | 34/10/10/10 | 64 | 源码或文档可见 |
| 13 | [greensock/GSAP](https://github.com/greensock/GSAP) | 5e6c35f | 2026-11-04 | 32390 | GreenSock Standard「no charge」License（非 OSI） | 34/12/12/4 | 62 | 源码或文档可见 |
| 14 | [microsoft/fluentui](https://github.com/microsoft/fluentui) | 41c47ef | 2026-12-15 | 20474 | MIT（LICENSE 文件已读取） | 32/10/10/10 | 62 | 源码或文档可见 |
| 15 | [pmndrs/react-spring](https://github.com/pmndrs/react-spring) | 40c3ce8 | 2026-12-14 | 29392 | MIT | 32/10/10/9 | 61 | 源码或文档可见 |
| 16 | [radix-ui/primitives](https://github.com/radix-ui/primitives) | ae1f09d | 2026-12-16 | 19810 | MIT | 30/8/10/10 | 58 | 源码或文档可见 |
| 17 | [lottie/lottie-spec](https://github.com/lottie/lottie-spec) | 4b55957 | 2026-05-29 | 120 | NOASSERTION（以仓库为准） | 32/10/8/7 | 57 | 源码或文档可见 |
| 18 | [emilkowalski/sonner](https://github.com/emilkowalski/sonner) | 5469621 | 2026-12-13 | 13515 | MIT | 30/8/8/9 | 55 | 源码或文档可见 |
| 19 | [formkit/auto-animate](https://github.com/formkit/auto-animate) | cdaef56 | 2026-11-24 | 14012 | MIT | 28/8/8/9 | 53 | 源码或文档可见 |
| 20 | [animate-css/animate.css](https://github.com/animate-css/animate.css) | 3f8ab23 | 2024-03-02 | 83139 | Hippocratic License 2.1（非 OSI） | 28/6/4/2 | 40 | 源码或文档可见 |

### Top 3 试跑
- playwright：实测通过（t3：4/4 一致，减弱动效通过，录制 200 KB 视频）
- style-dictionary：实测通过（t1：15 个 CSS 变量）
- tokens-studio：实测受限（插件需 Figma 桌面；sd-transforms 对象缓动输出 [object Object]）
- 附：lottie-web 实测通过（t4）


#### #01 microsoft/playwright
- 核心机制：浏览器自动化：可模拟 prefers-reduced-motion、录制视频，用 getAnimations() 读回元素实际的动画时长和缓动
- 可借用：「规范即测试」：把规范表里的时长/缓动和页面上真实运行的动画逐项比对，不一致就报错；同时录出预览视频
- 位置与调度：客户端：Node 脚本 / 推理：无（规则比对） / 交接：t3_out.json + webm 视频 / 存储：本地 assets/
- 证据：trials/t3_playwright_motion.mjs → t3_out.json：4 个组件时长与缓动全部等于 token；reduced-motion 下全部降到 1ms、spinner 停止；录出 200 KB 预览视频
- 图：diagrams/repo-01.svg
- 试跑：`cd trials && npm i playwright-core && npx playwright-core install ffmpeg && BASE=http://localhost:8808/samples/kit/ node t3_playwright_motion.mjs  # 通过条件：all_pass=true 且 reduced_motion_ok=true`

#### #02 style-dictionary/style-dictionary
- 核心机制：设计 token 构建系统：一份 JSON（支持 DTCG 格式）编译成 CSS 变量、JS、iOS、Android 等多端格式
- 可借用：动效规范的唯一来源：时长、缓动、位移、HMI 上限都写在 motion.tokens.json，网页、Figma、App 都从这里生成
- 位置与调度：客户端：Node CLI / 推理：无 / 交接：tokens-build/ 产物 / 存储：仓库内
- 证据：trials/t1_style_dictionary.mjs → t1_out.json：v5.8.1，123 ms 生成 15 个 CSS 变量和 JS、JSON 文件
- 图：diagrams/repo-02.svg
- 试跑：`cd trials && npm i style-dictionary && node t1_style_dictionary.mjs  # 通过条件：samples/tokens-build/motion.css 含 --motion-easing-standard: cubic-bezier(0.2, 0, 0, 1)`

#### #03 tokens-studio/figma-plugin
- 核心机制：Figma 插件：在 Figma 里管理 token 并同步到 Git，配套 @tokens-studio/sd-transforms 交给 Style Dictionary
- 可借用：让买家在 Figma 里改一个时长值，就能同步到代码；母版的 Figma 版与代码版不再各改各的
- 位置与调度：客户端：Figma 桌面插件 / 推理：无 / 交接：Git 同步的 tokens.json / 存储：GitHub 等
- 证据：插件需 Figma 桌面端，本机未运行；用官方 sd-transforms 2.0.3 实测转换：时长与引用计算正确，但对象写法的 cubicBezier 输出成 [object Object]（trials/t2_out.json）
- 图：diagrams/repo-03.svg
- 试跑：`cd trials && npm i style-dictionary @tokens-studio/sd-transforms && node t2_tokens_studio.mjs  # 通过条件：duration 两行正确；缓动建议改用数组写法后再验证`

#### #04 motiondivision/motion
- 核心机制：React 与原生 JS 动画库：animate()、弹簧、手势、布局动画、退出动画
- 可借用：规范表直接输出 Motion 参数：{ duration: 0.2, ease: [0.2, 0, 0, 1] }，买家复制即可
- 位置与调度：客户端：浏览器 / 推理：无 / 交接：代码片段 / 存储：项目内
- 证据：README 可见；未在本站运行
- 图：diagrams/repo-04.svg
- 试跑：`npm i motion && 在页面中 import { animate } from 'motion'; animate(el, { scale: 0.97 }, { duration: 0.12, ease: [0.2, 0, 0, 1] })  # 通过条件：getAnimations 读回 120ms`

#### #05 LottieFiles/dotlottie-web
- 核心机制：Rust + WASM 的 Lottie / dotLottie 播放器，支持状态机（state machine）与主题
- 可借用：.lottie 打包多段动画与交互状态，适合把开关的 on/off 两段动效放进一个文件交付
- 位置与调度：客户端：浏览器 canvas / 推理：无 / 交接：.lottie 文件 / 存储：项目内
- 证据：README 可见；未运行
- 图：diagrams/repo-05.svg
- 试跑：`npm i @lottiefiles/dotlottie-web && new DotLottie({ canvas, src: 'samples/lottie/spinner.json', autoplay: true })  # 通过条件：画面旋转一周约 800ms`

#### #06 remotion-dev/remotion
- 核心机制：用 React 代码渲染视频，帧级控制，可服务端批量渲染
- 可借用：批量渲染每个组件的预览 MP4（上架展示用）；但授权有公司规模条件，必须先核对
- 位置与调度：客户端：Node + 浏览器渲染 / 推理：无 / 交接：MP4 / 存储：本地
- 证据：LICENSE.md 已读取：个人和小公司可免费使用，超过规模的公司需购买授权；未运行
- 图：diagrams/repo-06.svg
- 试跑：`npx create-video@latest  # 通过条件：渲染出 3 秒按钮按下预览；商用前核对 LICENSE.md`

#### #07 juliangarnier/anime
- 核心机制：轻量 JS 动画引擎：时间线（timeline）、错峰（stagger）、缓动
- 可借用：stagger 做列表依次进场的标准参数（每项间隔 30–50ms，建议值）
- 位置与调度：客户端：浏览器 / 推理：无 / 交接：代码片段 / 存储：项目内
- 证据：README 可见；未运行
- 图：diagrams/repo-07.svg
- 试跑：`npm i animejs && import { animate, stagger } from 'animejs'; animate('.item', { y: [16, 0], delay: stagger(40) })  # 通过条件：列表依次进场`

#### #08 rive-app/rive-wasm
- 核心机制：Rive 的 Web 运行时，播放带状态机的交互动画
- 可借用：Rive 状态机的输入（Boolean/Trigger）对应组件状态，适合游戏 UI 风格的高级包
- 位置与调度：客户端：浏览器 canvas/WASM / 推理：无 / 交接：.riv 文件 / 存储：项目内
- 证据：README 可见；.riv 需用 Rive 编辑器制作（编辑器本身不开源），未运行
- 图：diagrams/repo-08.svg
- 试跑：`npm i @rive-app/canvas && new rive.Rive({ src: 'toggle.riv', canvas, stateMachines: 'State Machine 1' })  # 通过条件：切换输入后动画进入 on 状态`

#### #09 frankxai/awesome-motion-design-agent-skills
- 核心机制：整理给 AI 编程代理用的动效技能（GSAP、Motion、Remotion、Lottie、Rive）
- 可借用：把母版的规范写成一份 agent skill，让买家的 AI 编程工具按同一套 token 生成动效
- 位置与调度：客户端：AI 编程工具（Cursor 等） / 推理：远程或本地模型 / 交接：SKILL.md / 存储：项目内
- 证据：README 可见（CC0）；未运行
- 图：diagrams/repo-09.svg
- 试跑：`git clone https://github.com/frankxai/awesome-motion-design-agent-skills && 挑选所需 skill 放入 AI 工具的技能目录  # 通过条件：模型生成的动效使用 --motion-* 变量`

#### #10 junmer/mcp-server-lottiefiles
- 核心机制：MCP Server：让模型搜索、读取 LottieFiles 上的动画
- 可借用：只借「让模型按关键词找参考」的方式；商用素材仍需自制，不能直接用搜到的动画
- 位置与调度：客户端：MCP 客户端 / 推理：客户端所连模型 / 交接：tool call / 存储：LottieFiles 云
- 证据：README 可见；最近提交 2025-04-29，维护分低；未运行
- 图：diagrams/repo-10.svg
- 试跑：`按 README 把它注册为 MCP server，让模型搜索 loading  # 通过条件：返回动画列表；注意每个动画的授权各不相同`

#### #11 airbnb/lottie-web
- 核心机制：在网页上渲染 After Effects 导出的 Lottie JSON，支持 svg/canvas 渲染与逐帧控制
- 可借用：不依赖 AE：用代码从 token 直接生成 Lottie JSON，保证 Lottie 版和 CSS 版的时长、缓动完全一致
- 位置与调度：客户端：浏览器 / 推理：无 / 交接：Lottie JSON / 存储：samples/lottie/
- 证据：trials/t4_lottie.mjs → t4_out.json：v5.13.0 渲染自制 spinner（48 帧＝800ms，4 帧截图互不相同）与 press（峰值缩放 0.97），页面报错 0 个；默认分支最近提交 2024-11-19
- 图：diagrams/repo-11.svg
- 试跑：`cd trials && npm i lottie-web playwright-core && node t4_lottie.mjs  # 通过条件：spinner.ms=800、distinct_frames=4、page_errors=0`

#### #12 material-components/material-web
- 核心机制：Material Design 3 的 Web Components，组件状态与 token 用 CSS 自定义属性暴露
- 可借用：只借 token 命名结构（如 duration/easing 分层），不复制它的视觉与曲线命名，避免看起来像 Material 的仿品
- 位置与调度：客户端：浏览器 / 推理：无 / 交接：CSS 变量 / 存储：项目内
- 证据：README 可见；未运行
- 图：diagrams/repo-12.svg
- 试跑：`npm i @material/web && 在页面中使用 md-switch  # 通过条件：读取 md-switch 的过渡时长作对照参考`

#### #13 greensock/GSAP
- 核心机制：时间线动画引擎，插件丰富（ScrollTrigger 等）
- 可借用：时间线编排思路可借；但许可证不是 OSI 开源协议，母版交付物不打包 GSAP，只给参数映射
- 位置与调度：客户端：浏览器 / 推理：无 / 交接：代码片段 / 存储：项目内
- 证据：README 已读取：采用 GreenSock 标准免费许可（gsap.com/standard-license）；未运行
- 图：diagrams/repo-13.svg
- 试跑：`npm i gsap && gsap.to(el, { scale: 0.97, duration: 0.12, ease: 'power2.out' })  # 商用前核对 standard-license 条款`

#### #14 microsoft/fluentui
- 核心机制：Fluent UI React/Web Components，含 motion token 与 reduced-motion 处理
- 可借用：对照它的 reduced-motion 处理方式，补齐母版里每个组件的「减弱动效」版本
- 位置与调度：客户端：浏览器 / 推理：无 / 交接：组件代码 / 存储：项目内
- 证据：LICENSE 已读取为 MIT；未运行
- 图：diagrams/repo-14.svg
- 试跑：`npm i @fluentui/react-components  # 通过条件：在系统开启减弱动效时，对照组件动画是否关闭`

#### #15 pmndrs/react-spring
- 核心机制：基于弹簧物理的 React 动画库（tension / friction）
- 可借用：给「物理手感」版本提供弹簧参数表，与时长曲线版本并列交付
- 位置与调度：客户端：浏览器 / 推理：无 / 交接：代码片段 / 存储：项目内
- 证据：README 可见；未运行
- 图：diagrams/repo-15.svg
- 试跑：`npm i @react-spring/web && useSpring({ scale: pressed ? 0.97 : 1, config: { tension: 400, friction: 30 } })  # 通过条件：按下回弹自然无抖动`

#### #16 radix-ui/primitives
- 核心机制：无样式、可访问的 React 基础组件，通过 data-state=open/closed 暴露状态，便于挂动效
- 可借用：母版里每个组件都用 data-state 驱动动效，开发者换任何组件库都能复用同一套 CSS
- 位置与调度：客户端：浏览器 / 推理：无 / 交接：组件代码 / 存储：项目内
- 证据：README 可见；未运行
- 图：diagrams/repo-16.svg
- 试跑：`npm i @radix-ui/react-dialog && 在 [data-state=open] 上挂 200ms enter 动画  # 通过条件：开关弹窗时动画与 token 一致`

#### #17 lottie/lottie-spec
- 核心机制：Lottie 动画格式的社区规范文档与工具（含 JSON Schema）
- 可借用：按规范 Schema 校验自制 Lottie 文件，避免只在某个播放器里能放
- 位置与调度：客户端：文档/校验工具 / 推理：无 / 交接：Schema 校验结果 / 存储：本地
- 证据：README 可见；未运行
- 图：diagrams/repo-17.svg
- 试跑：`git clone https://github.com/lottie/lottie-spec && 按 README 用 JSON Schema 校验 samples/lottie/*.json  # 通过条件：无 schema 错误`

#### #18 emilkowalski/sonner
- 核心机制：React Toast 组件，堆叠、滑动关闭、进出场动效细致
- 可借用：对照它的堆叠与滑动关闭交互，补全 Toast 的状态：入场、堆叠、悬停暂停、离场
- 位置与调度：客户端：浏览器 / 推理：无 / 交接：组件代码 / 存储：项目内
- 证据：README 可见；未运行
- 图：diagrams/repo-18.svg
- 试跑：`npm i sonner && <Toaster /> + toast('已保存')  # 通过条件：悬停时自动关闭计时暂停`

#### #19 formkit/auto-animate
- 核心机制：零配置：给父元素加一行代码，子元素增删移动自动过渡
- 可借用：给不想写动画的开发者一个「最低成本档」：列表增删的默认参数
- 位置与调度：客户端：浏览器 / 推理：无 / 交接：一行代码 / 存储：项目内
- 证据：README 可见；未运行
- 图：diagrams/repo-19.svg
- 试跑：`npm i @formkit/auto-animate && autoAnimate(listEl, { duration: 200 })  # 通过条件：增删项时有过渡`

#### #20 animate-css/animate.css
- 核心机制：现成 CSS 动画类库（bounce、fadeIn 等）
- 可借用：反面参考：效果夸张、许可证附加伦理条款，不能打包进售卖物；母版只做克制的功能性动效
- 位置与调度：客户端：浏览器 / 推理：无 / 交接：CSS 类 / 存储：项目内
- 证据：LICENSE 已读取为 Hippocratic License 2.1；最近提交 2024-03-02
- 图：diagrams/repo-20.svg
- 试跑：`npm i animate.css  # 仅作对照，不纳入交付物`

最值得移植：Style Dictionary 单一来源 + Playwright getAnimations() 回读对账。三分支总图：diagrams/branch-flows.svg。

## 04 第一性原理 7 问
问题：别人凭什么为一套「通用」微动效付钱，而不是去网上找免费的？

| 问题 | 回答 |
|---|---|
| 1 惯例与真相 | 照搬惯例：素材越多越值钱；动效越炫越好；按单个效果卖。只是历史习惯：动效必须用 AE 做、交付必须是 GIF。客观约束：用户只在状态变化时需要反馈，反馈要快到不打断任务。所以可卖的不是效果，而是一套完整的状态和参数。 |
| 2 基础单元与成本 | 基础单元＝一个组件 × 一个状态转移 × 一组参数（时长、缓动、位移）。机器成本几乎为 0（token 编译 123 ms，对账加录视频 5.4 s）。成本在设计判断和授权整理上。溢价来自「拿来即用、不用担心授权、风格统一」。 |
| 3 需求是谁的 | 是没有动效设计师、又要赶上线的小团队和独立开发者。原始问题依然存在。可以删：炫技动效、超过 5 个组件的首包、AE 工程文件。先删，再统一 token，最后再上自动化生成。 |
| 4 规模极大时 | 卖 1 万份时，问题变成「不同框架怎样接」和「更新怎样同步」。从零重做：只维护 token 和生成脚本，各框架版本都是生成出来的。 |
| 5 抄不走的部分 | 单个动效一天就能被抄。留得住的是：token 体系、对账脚本、减弱动效与驾驶场景规则、持续更新、授权清晰带来的信任。 |
| 6 赚钱还是创造价值 | 目标是让小团队的产品反馈清楚、不晃眼。最坏结果：7 天收藏不足 10，损失约 12 小时；母版仍可放进作品集，可以接受。不愿面对的坏消息：国内素材价格带很低（中位 2.99 元），通用组件可能被免费开源库替代。沉没成本：前 7 个方向的投入不影响本方向的止损判断。 |
| 7 砍掉 30% 冗余 | 砍：装饰性动效、超过 5 个组件、Rive 与 AE 版本、长教程。驱动力：把游戏 UI 的动效手感变成可量化、可验证的规范，同时为 HMI 作品集积累「动效约束」案例。危机处理：一旦有人指出某个动效与他人作品相似，立即下架核查，保留原始制作记录作为证据。 |

### 结论与行动

1. 首包只做 5 个组件，所有参数来自一份 token。
2. 把授权说明和依赖许可证清单写成独立文件，和素材一起交付。
3. 上架草稿交本人确认；7 天按成功线和止损线（建议值）判定。


## 05 网站与试验台
微动效试验台：5 个组件、时长/位移/缓动可调、60fps 摄影表、普通/驾驶中/减弱动效三种场景检查，输出 CSS、Lottie 关键帧、Token、规范表，可复制和下载。内嵌 Playwright 录制的母版预览视频。

2026-12-17 改版（详见第 11 节）：视觉改为深色 keynote / bento 风格，页面动效本身只用 motion.tokens.json 里的 5 个时长和 4 条曲线；新增 00 速览、02 四十个状态格、04 全球坐标与时长刻度对比、06 GitHub Top 50；05 的 20 个深测项目改为可点选的堆叠条形图。部署：gh-pages 分支，无自定义 Actions。

## 06 100 倍能力提升分析（未改代码）
对象：母版的生产与发布链路。目标能力：每周能发布的「已对账、已授权」组件数，同时质量不下降。

### 真实运行数据（本机）

| 环节 | 实测/估算 | 来源 |
|---|---|---|
| token 编译为 CSS/JS/JSON | 123 ms，15 个变量 | trials/t1_out.json（实测） |
| 4 个组件对账 + 减弱动效检查 + 录预览视频 | 5.4 s，其中录像等待约 3.6 s | trials/t3_out.json（实测） |
| 由 token 生成 2 个 Lottie 并渲染校验 | 约 1–2 s，0 报错 | trials/t4_out.json（实测） |
| 人工在 Figma 做一个组件的全部状态 | 约 1–2 h | 推断，待计时验证 |
| 人工导出 GIF/视频并检查时长 | 约 20–30 min / 组件 | 推断，待计时验证 |

结论：机器部分已经是秒级。瓶颈在人工做状态、导出预览和核对参数。提升 100 倍要靠删掉和自动化这些人工步骤。

| 方案 | 第一性依据 | 预计收益 | 验证方法 |
|---|---|---|---|
| A token 单一来源，CSS/Lottie/Figma 变量都由脚本生成 | 三种格式本质是同一组数 | 每组件人工换算参数 20 min → 0（≈∞，按整体工时计约 3×） | 改一个 token，三种产物同步变化 |
| B 自动对账 + 自动录预览 | 人工核对时长和导出 GIF 是重复劳动 | 每组件 20–30 min → 约 5 s（按这部分工时约 300×） | 对账结果与人工抽查一致 |
| C 状态模板化：一个组件的 8 个状态用同一个模板生成，人只调差异 | 大多数组件状态结构相同 | Figma 状态制作 1–2 h → 20 min（≈4×） | 计时 5 个组件 |
| D 并行：所有组件同时对账、录像 | 组件之间互不依赖 | 对账总时长与组件数基本无关 | 20 个组件计时 |

按整套工时估算：A、B 把人工换算和导出几乎清零，C 把状态制作压到 1/4；对一个组件从约 2.5 h 降到约 20–25 min（约 6–7×）。要到 100 倍，必须把「做一个组件」变成「改几个 token」。母版做好后，派生新风格只改 token（约 1–2 min/组件），这一步相对首次制作约 100×（推断，需计时验证）。

> 没有改动任何代码；以上方案待本人确认后再实施。


## 07 20 项风险

| # | 风险 | 做法 | 检测信号 |
|---|---|---|---|
| 1 | 信息过载型分析瘫痪 | 不再收集更多动效灵感，只做 5 个组件 | 每天新增浏览灵感时长 >30 min 触发提醒 |
| 2 | 完美主义作品集陷阱 | 首包 v1 只要通过 4 项检查就发 | 发布日写死，到期交本人确认 |
| 3 | 城市选择过度优化 | 素材是线上交付，与城市无关；HMI 投递照常两城并投 | 每周投递数 ≥10 |
| 4 | 薪酬锚定过高 | 先用 29.9 元建议价验证，不跟高价海外包比 | 7 天无成交再调整 |
| 5 | 沉没成本绑定游戏经验 | 不做游戏 IP 风格；只把游戏里练出的手感用在通用组件上 | 素材中官方 IP 元素数 = 0 |
| 6 | 全有或全无 | 收藏和咨询有信号就算阶段成功 | 按周记录收藏、咨询、成交 |
| 7 | 工具跳跃症 | 只用 Figma + CSS + 代码生成 Lottie，不学 AE、Rive | 本月新增工具数 = 0 |
| 8 | 确认偏误 | 明确写出：国内没有组件母版的直接成交证据，素材中位价只有 2.99 元 | 每周记 1 条反面证据 |
| 9 | 并行项目分散 | 本方向限 7 天、每天 ≤1.5 h | 时间日志占比 ≤25% |
| 10 | 外部验证依赖 | 用收藏、咨询、成交判断，不用「做得够不够好看」判断 | 7 天后看数字 |
| 11 | 年龄焦虑放大 | 以 90 天为单位复盘 | 90 天复盘表 |
| 12 | 低估量产与组织经验 | 母版里加入「规范 → 实现 → 对账」流程，这正是车企 HMI 规范落地的语言 | 面试能讲出 token 对账的例子 |
| 13 | FOMO | 新的动画库先进「下周再看」清单 | 清单项当周启动数 |
| 14 | 短期可量化 vs 长期积累 | 每天给 token 体系补 1 条规则或 1 个状态 | 规则条数周增长 |
| 15 | 自我叙事固化 | 标题用问题导向：「为什么你的开关看起来很廉价」 | 标题审查 |
| 16 | 风险规避伪装成准备 | 硬指标：5 个组件 + 预览视频 + 授权文件 = 可交本人发布 | 达标当天提交草稿 |
| 17 | 比较对象错位 | 对标个人素材作者，不对标大厂设计系统 | 对标清单只含个人卖家 |
| 18 | AI 能力高估 | AI 只起草状态表；参数由人调、由脚本对账 | 每个组件都有对账记录 |
| 19 | 目标漂移 | 一句话目标：7 天内收藏 ≥30 且成交 ≥2 | 新增功能先对照这句话 |
| 20 | 负面自我对话循环 | 「还没准备好」→ 立刻做 1 个最小动作：调 1 个参数、录 1 段预览 | 动作日志 |

## 08 思维模型

| # | 模型 | 落点 | 核对 |
|---|---|---|---|
| 1 | 第一性原理 | 可卖的是状态和参数，不是效果 | ✔ 7 问 |
| 2 | 系统思维 | token → 生成 → 对账 → 预览 → 反馈 → token | ✔ 方案 A–D |
| 3 | 概率思维 | 成功线、止损线是概率判断 | ✔ 7 天验证 |
| 4 | 复利思维 | token 体系和规则越用越完整，派生新风格成本越来越低 | ✔ 100 倍分析 |
| 5 | 逆向思维 | 先想买家为什么会退款：授权不清、状态缺、框架接不上 | ✔ 授权文件 |
| 6 | 二阶思维 | 免费送组件引流 → 价格锚被拉低 → 付费包难卖 | ✔ 定价阶梯 |
| 7 | 机会成本 | 每天 1.5 h 上限保护 HMI 主线 | ✔ 风险 9 |
| 8 | 边际思维 | 第 6 个组件的边际价值低于把前 5 个的状态做全 | ✔ 首包 5 个 |
| 9 | 均值回归 | 1.5 万已售的原创底纹是头部样本，不能当成预期 | ✔ 证据口径 |
| 10 | 帕累托 80/20 | 按钮、开关、Toast、加载、弹窗覆盖大部分界面反馈 | ✔ 首包选择 |
| 11 | 奥卡姆剃刀 | 动效显得廉价，先查时长和缓动，再怀疑造型 | ✔ 试验台 |
| 12 | 证实偏差 | 国内没有直接成交证据，必须写出来 | ✔ 已标注 |
| 13 | 认知偏误清单 | 锚定：先展示商用扩展授权 199 元，小包 29.9 元更易被接受（建议值） | ✔ 定价 |
| 14 | 峰终定律 | Toast 的离场和成功态是体验的「终」，必须做干净 | ✔ 状态表 |
| 15 | 福格行为模型 | 触发＝赶上线；能力＝复制 CSS 即用；动机＝不想自己调 | ✔ 受众 |
| 16 | 地图≠疆域 | Figma 原型里的动效不等于浏览器里的实际效果：用对账脚本确认 | ✔ t3 |
| 17 | 能力圈 | 交互与动效在圈内；字体、图标授权不熟，只用明确可商用的来源 | ✔ 红线 |
| 18 | 囚徒困境 | 同行压价到几元；用授权清晰和可验证规范区分，不比价 | ✔ 定价 |
| 19 | 代理问题 | 买家（开发者）与终端用户目标不一致：开发者要快，用户要不晃眼；减弱动效默认开启 | ✔ reduced-motion |
| 20 | 反脆弱 | 每次买家反馈「某框架接不上」，就新增一个生成目标 | ✔ 生成脚本 |

补充：
- 迪士尼动画 12 原则（节选）：缓入缓出、预备动作、跟随动作在微动效里的克制用法
- Doherty 阈值：系统反馈在约 400ms 内出现，用户才会保持专注；按下反馈应远短于此
- Fitts 定律：按钮越小越远越难点；按下动效不能让命中区域变小
- 渐进披露：弹窗、面板的展开动效只交代空间关系，不制造等待
- Poka-Yoke 防呆：减弱动效默认生效；驾驶场景禁止循环动画
- Jobs-to-be-Done：买家雇用母版的任务是「上线前让界面看起来像认真做过」

## 09 五轮迭代
- R1 手机宽度溢出：给试验台的两栏加 min-width:0，代码框只在自己内部滚动。（检查：Playwright 390×844 读 documentElement.scrollWidth → 494 → 390）
- R2 控制台报错与含糊标签：加入空图标声明；加载组件的标签改为「不适用（旋转一圈）」，滑杆禁用。（检查：Playwright 收集 pageerror 和 console.error → 1 条 → 0 条）
- R3 套话扫描：改成直白说法：「状态表」「别人抄不走的部分」；破折号句拆成两句。（检查：对正文和 report.md 跑 25 个禁用词 → 4 处 → 0 处）
- R4 长句拆分：检索说明拆成 3 条列表；交付清单、市场信号两句各拆成两句。其余超长的多为工具或规范的并列清单，保留。（检查：按句号/换行切句统计 >70 字 → 40 → 36）
- R5 对比度与链接核验：红色统一改为 #b00d27；同时 HEAD 请求核验 20 个 commit 链接，核对首屏数字与 t3_out.json 一致（4/4、1ms）。（检查：对比度计算 + 20 个 GitHub commit 链接 HEAD → 红/纸 4.10 → 4.99；红/卡片 5.73；白字红按钮 7.16；20/20 返回 200）

## 10 价值、有效性与数据验证

### 这个网站的价值

- 把方向 08 从「卖动效素材」改写成「卖一套参数统一、自动对账、授权清楚的组件母版」，并给出 7 天验证方法。
- 提供能直接跑的脚本（token 编译、动画对账、Lottie 生成）和一个在线试验台，试验台本身就能当作商品预览页。
- 为 HMI 作品集提供「动效时长约束 + 减弱动效 + 自动对账」的方法案例。

### 有效性怎么验证

| 要验证什么 | 指标 | 数据从哪里来 | 当前状态 |
|---|---|---|---|
| 规范和实现是否一致 | 4 个组件时长与缓动全部一致 | trials/t3_out.json | 已实测 |
| 减弱动效是否生效 | 所有过渡 ≤1ms、spinner 停止 | trials/t3_out.json | 已实测 |
| Lottie 是否可用 | 帧数正确、渲染 0 报错 | trials/t4_out.json | 已实测（lottie-web） |
| Figma 同步是否可行 | Tokens Studio 同步后 CSS 一致 | t2 部分实测；插件本体待本人在 Figma 中验证 | 实测受限 |
| 买家是否愿意付费 | 7 天收藏 / 咨询 / 成交 | 平台后台（本人查看） | 未上架 |
| 买家是否用得上 | 退款率、「接不上框架」类咨询占比 | 售后记录 | 未开始 |

### 必要性怎么判断

- 现有证据是邻近外推：设计素材中位 2.99 元；原创底纹 7.9 元 / ≈1.5万；LUT 38.5 元 / ≈1.2万（第三方榜单累计口径）。国内没有找到组件/动效母版的直接成交证据。
- 反例：闲鱼某王者荣耀 UI 图标素材店全店 6,661 / 228 天，属官方 IP 侵权风险，不可模仿。
- 止损线（建议值）：7 天收藏 <10。成功线（建议值）：收藏 ≥30、咨询 ≥5、成交 ≥2。以上都是建议值，不是已验证的市场数据。

### 原创与授权核查

- 本站所有组件、token、Lottie JSON 都是代码自制；预览视频由 Playwright 录制自制组件页面。
- 改版后不再使用 AI 生成示意图；页面里的图表、状态矩阵与组件全部由 HTML / SVG / CSS 实时渲染；预览视频为 Playwright 录制的自制组件页面；不含任何品牌或游戏 IP。
- 字体使用系统字体，不打包第三方字体文件。
- 依赖许可证：交付物只依赖 MIT / Apache-2.0 的库；GSAP（GreenSock 标准许可）、animate.css（Hippocratic License）、Remotion（公司规模条件）不打包进售卖物。

### 证据口径

- GitHub 数据取自 2026-12-17 04:15–04:20（上海时间）的查询，Stars 会变化。
- HMI 时长上限 300ms 是建议值；2 秒单次视线离开来自 NHTSA 2013 年指南。
- 定价、工时、倍数都是建议值或推断，已在原处标注。

## 11 2026-12-17 改版记录

### 方向

参考苹果发布会幻灯片与 appleslides.com 的深色 bento 风格，把整站包装成一张「微动效标本表」：页面自己的动效只用 motion.tokens.json 的值（80 / 120 / 200 / 320 / 400ms，standard / enter / exit / linear，减弱动效 1ms），并提供「规范视图」按钮，直接在画面上标出各组件的动效参数。

### 新增与调整

- 视觉：纯黑底 + 炭黑卡片（#131316）+ 蓝 / 橙 / 绿三色强调；字体用系统字体；圆角 20–30px；删除 3 张 AI 示意图（约 300KB），保留 Playwright 录制的真实预览视频。
- 可视化：时长阶梯、四条缓动曲线、5×8 状态点阵、token→四产物流向、40 格状态矩阵、t3 对账条形图、7 天验证线、全球时长刻度对比（Carbon / Material 3 / Fluent 2 / Polaris / 本站）、20 深测四维堆叠条形图、Top 50 星标 Top 10 与类别 / 许可分布。
- 数据：新增 samples/top50-repos.json（50 个设计规范 / 组件库 / 动效 / 工具链项目，星标与许可证取自 2026-12-17 GitHub API），site-data.js 由它、ranked-repos.json、motion.tokens.json 与 t1–t4 输出汇总生成。
- 全球坐标：Apple HIG Motion、Material 3、Fluent 2、IBM Carbon、Shopify Polaris、GitHub Primer、WCAG 2.2、NHTSA 2013、W3C Media Queries L5、DTCG 十张卡片，逐项写明数字出处与本站落点。
- 交互：试验台保留原功能并重绘摄影表；20 深测改为点选行看详情；Top 50 支持四类筛选与折叠；状态矩阵在窄屏可横向滑动。

### 复测结果（Playwright，Chromium headless）

- 1440×900 与 390×844 两个宽度：scrollWidth = clientWidth（无横向溢出）。
- pageerror 0 条、console.error 0 条、失败请求 0 条。
- reduced-motion：JSON 可见元素全部显示，试验台不自动播放，手动预览读到 1ms；CSS 过渡时长 1ms。
- 渲染数量：#compTabs 5、#eases 5、状态格 40、20 深测 20 行、Top 50 共 50 条（默认显示 20 条 + 展开）、参考卡片 10、风险 20、模型 20、模型补充 6。
- 对比度（WCAG）：正文 #f5f5f7 / #000 ≈ 19；次要 #a1a1a6 / #000 ≈ 8.2；辅助 #86868b / #000 ≈ 5.8、/ 卡片 ≈ 5.1；纸面次要 #6e6e73 / #f5f5f7 ≈ 4.66；蓝色链接 #2997ff / 卡片 ≈ 6.2。
- 链接：10 个全球参考链接与页脚相对链接均返回 200（NHTSA 对 curl 返回 403，浏览器可访问）。
