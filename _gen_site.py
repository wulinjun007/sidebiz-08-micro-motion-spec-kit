# -*- coding: utf-8 -*-
import json, html, base64, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
from _content import REPOS
from _sections import S, RISKS, MODELS, EXTRA
E = html.escape
BT = chr(96)
C = dict(paper="#e9d6a8", paper2="#dcc58f", ink="#111111", green="#111111", green2="#3a3326", red="#b00d27", muted="#4a4031", rule="#a8925f", ok="#1f5130", yellow="#b00d27")

repos = []
for i, r in enumerate(REPOS):
    name, sha, date, stars, lic, fit, collab, track, maint, status, mech, borrow, where, ev, cmd, ctrl = r
    repos.append(dict(name=name, sha=sha, date=date, stars=stars, lic=lic, fit=fit, collab=collab, track=track, maint=maint,
                      score=fit+collab+track+maint, status=status, mech=mech, borrow=borrow, where=where, ev=ev, cmd=cmd, ctrl=ctrl))
repos.sort(key=lambda x: (-x["score"], -x["stars"]))
for i, r in enumerate(repos, 1): r["rank"] = i
(ROOT/"samples"/"ranked-repos.json").write_text(json.dumps(repos, ensure_ascii=False, indent=1), encoding="utf-8")

def wrap(t, n):
    import re
    toks = re.findall(r'[A-Za-z0-9_.\-/+:()]+ ?|.', t)
    out, cur, w = [], "", 0.0
    for tk in toks:
        tw = sum(0.56 if ord(c) < 128 else 1 for c in tk)
        if w + tw > n and cur:
            out.append(cur.rstrip()); cur, w = "", 0.0
        cur += tk; w += tw
    if cur: out.append(cur.rstrip())
    return out

def repo_svg(r):
    lanes = [x.split("：", 1)[-1] for x in r["where"].split(" / ")]
    heads = ["客户端", "推理", "交接", "存储"]
    st_col = C["ok"] if r["status"] == "实测通过" else (C["red"] if r["status"] == "实测受限" else C["muted"])
    g = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 300" role="img" aria-label="{E(r["name"])} 结构图" font-family="PingFang SC,Noto Sans SC,Microsoft YaHei,sans-serif">',
         f'<rect width="720" height="300" fill="{C["paper"]}"/>',
         f'<rect x="0" y="0" width="720" height="44" fill="{C["green"]}"/>',
         f'<text x="18" y="28" fill="#e9d6a8" font-size="15" font-weight="600">#{r["rank"]:02d}  {E(r["name"])}</text>',
         f'<text x="702" y="28" fill="#d9c49a" font-size="12" text-anchor="end" font-family="IBM Plex Mono,ui-monospace,monospace">{r["sha"]} · {r["date"]}</text>']
    for k in range(4):
        x = 18 + k * 176
        g.append(f'<rect x="{x}" y="62" width="156" height="104" fill="#f3e5c4" stroke="{C["rule"]}"/>')
        g.append(f'<text x="{x+10}" y="82" fill="{C["green"]}" font-size="12" font-weight="700">{heads[k]}</text>')
        for j, ln in enumerate(wrap(lanes[k] if k < len(lanes) else "—", 11)[:4]):
            g.append(f'<text x="{x+10}" y="{102+j*17}" fill="{C["ink"]}" font-size="12">{E(ln)}</text>')
        if k < 3:
            g.append(f'<path d="M{x+158} 114 l14 0 m-5 -5 l5 5 l-5 5" stroke="{C["ink"]}" fill="none" stroke-width="1.4"/>')
    cx = 18
    for c in r["ctrl"]:
        w = 14 + len(c) * 7.2
        g.append(f'<rect x="{cx}" y="182" width="{w:.0f}" height="22" fill="none" stroke="{C["green2"]}"/>')
        g.append(f'<text x="{cx+7}" y="197" fill="{C["green2"]}" font-size="12" font-family="IBM Plex Mono,ui-monospace,monospace">{E(c)}</text>')
        cx += w + 8
    bars = [("适配", r["fit"], 40), ("协同", r["collab"], 30), ("追踪", r["track"], 20), ("维护", r["maint"], 10)]
    bx = 18
    for lab, v, mx in bars:
        g.append(f'<text x="{bx}" y="232" fill="{C["muted"]}" font-size="11">{lab} {v}/{mx}</text>')
        g.append(f'<rect x="{bx}" y="240" width="120" height="8" fill="{C["paper2"]}"/><rect x="{bx}" y="240" width="{120*v/mx:.0f}" height="8" fill="{C["green"]}"/>')
        bx += 140
    g.append(f'<text x="590" y="250" fill="{C["ink"]}" font-size="26" font-weight="700" font-family="IBM Plex Mono,ui-monospace,monospace">{r["score"]}</text>')
    g.append(f'<rect x="560" y="262" width="142" height="26" fill="none" stroke="{st_col}" stroke-width="2" transform="rotate(-3 631 275)"/>')
    g.append(f'<text x="631" y="280" fill="{st_col}" font-size="13" font-weight="700" text-anchor="middle" transform="rotate(-3 631 275)">{E(r["status"])}</text>')
    g.append(f'<text x="18" y="282" fill="{C["muted"]}" font-size="11">★{r["stars"]} · {E(r["lic"])}</text>')
    g.append('</svg>')
    return "\n".join(g)

for r in repos:
    (ROOT/"diagrams"/f"repo-{r['rank']:02d}.svg").write_text(repo_svg(r), encoding="utf-8")

NODES = {"in":(20,150,"组件清单|动效意图"),"parse":(170,150,"draft|起草状态表"),"gen":(320,150,"remote LLM|生成参数"),
         "val":(500,150,"verify|token 对账"),"gate":(660,150,"interrupt|设计师复核"),"out":(820,150,"母版包|CSS·Lottie·Figma"),
         "local":(320,40,"fallback|本地模型"),"regen":(500,270,"只重做被退回|组件 toggle")}
EDGES = [("in","parse","n t r"),("parse","gen","n t r"),("gen","val","n r"),("val","gate","n t r"),("gate","out","n t r"),
         ("gen","local","t"),("local","val","t"),("gate","regen","r"),("regen","val","r")]
def branch_svg(inline=False):
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 340" role="img" aria-label="正常执行/模型超时/人工退回 三分支总图" class="branch-svg" font-family="PingFang SC,Noto Sans SC,sans-serif">',
         f'<rect width="960" height="340" fill="{C["paper"]}"/>']
    for a, b, cls in EDGES:
        x1, y1, _ = NODES[a]; x2, y2, _ = NODES[b]
        o.append(f'<line class="e {cls}" data-a="{a}" data-b="{b}" x1="{x1+120 if x2>x1 else x1+60}" y1="{y1+20 if x2>x1 else (y1 if y2<y1 else y1+40)}" x2="{x2 if x2>x1 else x2+60}" y2="{y2+20 if x2>x1 else (y2+40 if y2<y1 else y2)}" stroke="{C["rule"]}" stroke-width="2.5"/>')
    for k, (x, y, t) in NODES.items():
        o.append(f'<g class="nd" data-n="{k}"><rect x="{x}" y="{y}" width="120" height="40" fill="#f3e5c4" stroke="{C["ink"]}"/>')
        for j, ln in enumerate((t.split("|") if "|" in t else wrap(t, 9))[:2]):
            o.append(f'<text x="{x+60}" y="{y+17+j*15}" text-anchor="middle" font-size="12" fill="{C["ink"]}">{E(ln)}</text>')
        o.append('</g>')
    o.append(f'<text x="20" y="325" font-size="12" fill="{C["muted"]}">黑＝正常执行 · 红＝模型超时 · 虚线＝人工退回 ｜ 依据：Style Dictionary / Playwright / lottie-web 实测；退回重做机制参照方向 06 LangGraph 实测</text></svg>')
    return "\n".join(o)
(ROOT/"diagrams"/"branch-flows.svg").write_text(branch_svg(), encoding="utf-8")

def score_chart():
    h = 26 * len(repos) + 30
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 {h}" role="img" aria-label="20 个项目加权得分" font-family="PingFang SC,Noto Sans SC,sans-serif">']
    cols = ["#111111", "#5a4d35", "#a8925f", "#b00d27"]
    for i, r in enumerate(repos):
        y = 10 + i * 26
        o.append(f'<text x="250" y="{y+14}" text-anchor="end" font-size="12" fill="{C["ink"]}" font-family="IBM Plex Mono,ui-monospace,monospace">{r["rank"]:02d} {E(r["name"])}</text>')
        x = 260
        for v, col in zip([r["fit"], r["collab"], r["track"], r["maint"]], cols):
            w = v * 5.6
            o.append(f'<rect x="{x:.1f}" y="{y+2}" width="{w:.1f}" height="16" fill="{col}"/>'); x += w
        o.append(f'<text x="{x+8:.1f}" y="{y+15}" font-size="12" fill="{C["ink"]}" font-weight="700">{r["score"]}</text>')
        sc = C["red"] if r["status"]=="实测受限" else (C["green"] if r["status"]=="实测通过" else C["muted"])
        o.append(f'<text x="890" y="{y+15}" text-anchor="end" font-size="11" fill="{sc}">{E(r["status"])}</text>')
    y = 10 + len(repos) * 26
    for j, (lab, col) in enumerate(zip(["业务适配", "本地远程协同", "运行追踪恢复", "维护许可"], cols)):
        o.append(f'<rect x="{260+j*120}" y="{y+4}" width="10" height="10" fill="{col}"/><text x="{274+j*120}" y="{y+13}" font-size="11" fill="{C["muted"]}">{lab}</text>')
    o.append('</svg>')
    return "\n".join(o)

def render_blocks(blocks, md=False):
    out = []
    for b in blocks:
        t = b[0]
        if t == "h3": out.append(f"### {b[1]}" if md else f"<h3>{E(b[1])}</h3>")
        elif t == "p": out.append(b[1] if md else f"<p>{E(b[1])}</p>")
        elif t == "note": out.append(f"> {b[1]}" if md else f'<p class="note">{E(b[1])}</p>')
        elif t in ("ul", "ol"):
            if md: out.append("\n".join((f"{i+1}. " if t == "ol" else "- ") + x for i, x in enumerate(b[1])))
            else: out.append(f"<{t}>" + "".join(f"<li>{E(x)}</li>" for x in b[1]) + f"</{t}>")
        elif t == "table":
            hd, rows = b[1], b[2]
            if md:
                out.append("| " + " | ".join(hd) + " |\n|" + "---|" * len(hd) + "\n" + "\n".join("| " + " | ".join(str(c).replace("|", "/") for c in r) + " |" for r in rows))
            else:
                out.append('<div class="tw"><table class="ledger"><thead><tr><th class="n">#</th>' + "".join(f"<th>{E(h)}</th>" for h in hd) + "</tr></thead><tbody>" +
                           "".join(f'<tr><td class="n">{i+1:02d}</td>' + "".join(f"<td>{E(str(c))}</td>" for c in r) + "</tr>" for i, r in enumerate(rows)) + "</tbody></table></div>")
        md and out.append("")
    return "\n".join(out)



(ROOT/"data.js").write_text("window.D8=" + json.dumps(dict(tokens=json.loads((ROOT/"samples"/"tokens"/"motion.tokens.json").read_text(encoding="utf-8"))), ensure_ascii=False) + ";", encoding="utf-8")
for key, fn, mime in [("hero", "hero-dopesheet.jpg", "image/jpeg"), ("ease", "easing-sketch-sm.jpg", "image/jpeg"), ("hmi", "cockpit-motion-sm.jpg", "image/jpeg"), ("video", "kit-preview.webm", "video/webm")]:
    b = base64.b64encode((ROOT/"assets"/fn).read_bytes()).decode()
    (ROOT/f"assets-data-{key}.js").write_text("window.IMG=window.IMG||{};window.IMG['" + key + "']='data:" + mime + ";base64," + b + "';", encoding="utf-8")

UNIFIED = dict(
  task="输入：一份组件清单（按钮、开关、Toast、加载、弹窗）和一句动效意图（例如「克制、快、适合工具类产品」）。处理：本地脚本负责编译和校验，远程模型起草状态表和参数初稿，本地模型兜底，设计师复核。输出：motion.tokens.json、CSS 变量、Lottie JSON、预览视频、规范表和授权清单。",
  deliver=["motion.tokens.json（唯一来源）与 CSS / JS / JSON 产物","每个组件的状态表与过渡参数","由 token 生成的 Lottie JSON 与预览视频","依赖许可证清单与授权说明"],
  passc=["Playwright 读回的实际时长、缓动与 token 完全一致","减弱动效（reduced-motion）下所有过渡 ≤1ms、循环动画停止","Lottie 帧数＝时长×帧率，渲染 0 报错","远程模型超时 → 本地模型继续起草；设计师退回某个组件 → 只重做该组件"])

rounds_path = ROOT/"iterations"/"rounds.json"
ROUNDS = json.loads(rounds_path.read_text(encoding="utf-8")) if rounds_path.exists() else []

VERIFY = [
 ("h3","这个网站的价值"),
 ("ul",["把方向 08 从「卖动效素材」改写成「卖一套参数统一、自动对账、授权清楚的组件母版」，并给出 7 天验证方法。",
        "提供能直接跑的脚本（token 编译、动画对账、Lottie 生成）和一个在线试验台，试验台本身就能当作商品预览页。",
        "为 HMI 作品集提供「动效时长约束 + 减弱动效 + 自动对账」的方法案例。"]),
 ("h3","有效性怎么验证"),
 ("table",["要验证什么","指标","数据从哪里来","当前状态"],[
  ["规范和实现是否一致","4 个组件时长与缓动全部一致","trials/t3_out.json","已实测"],
  ["减弱动效是否生效","所有过渡 ≤1ms、spinner 停止","trials/t3_out.json","已实测"],
  ["Lottie 是否可用","帧数正确、渲染 0 报错","trials/t4_out.json","已实测（lottie-web）"],
  ["Figma 同步是否可行","Tokens Studio 同步后 CSS 一致","t2 部分实测；插件本体待本人在 Figma 中验证","实测受限"],
  ["买家是否愿意付费","7 天收藏 / 咨询 / 成交","平台后台（本人查看）","未上架"],
  ["买家是否用得上","退款率、「接不上框架」类咨询占比","售后记录","未开始"]]),
 ("h3","必要性怎么判断"),
 ("ul",["现有证据是邻近外推：设计素材中位 2.99 元；原创底纹 7.9 元 / ≈1.5万；LUT 38.5 元 / ≈1.2万（第三方榜单累计口径）。国内没有找到组件/动效母版的直接成交证据。",
        "反例：闲鱼某王者荣耀 UI 图标素材店全店 6,661 / 228 天，属官方 IP 侵权风险，不可模仿。",
        "止损线（建议值）：7 天收藏 <10。成功线（建议值）：收藏 ≥30、咨询 ≥5、成交 ≥2。以上都是建议值，不是已验证的市场数据。"]),
 ("h3","原创与授权核查"),
 ("ul",["本站所有组件、token、Lottie JSON 都是代码自制；预览视频由 Playwright 录制自制组件页面。",
        "照片是 AI 生成的示意图，已在图注中标明；不含任何品牌或游戏 IP。",
        "字体使用系统字体，不打包第三方字体文件。",
        "依赖许可证：交付物只依赖 MIT / Apache-2.0 的库；GSAP（GreenSock 标准许可）、animate.css（Hippocratic License）、Remotion（公司规模条件）不打包进售卖物。"]),
 ("h3","证据口径"),
 ("ul",["GitHub 数据取自 2026-12-17 04:15–04:20（上海时间）的查询，Stars 会变化。",
        "HMI 时长上限 300ms 是建议值；2 秒单次视线离开来自 NHTSA 2013 年指南。",
        "定价、工时、倍数都是建议值或推断，已在原处标注。"])
]

def H(s):
    return f'<header class="sh"><span class="no">{s["no"]}</span><div><h2>{E(s["title"])}</h2><p class="lead">{E(s["lead"])}</p></div></header>'
def stcls(s): return {"实测通过": "ok", "实测受限": "lim"}.get(s, "doc")

def page():
    sec = {s["id"]: s for s in S}
    gh = sec["github"]
    lw_rank = [r["rank"] for r in repos if r["name"] == "airbnb/lottie-web"][0]
    rows = "".join(f'<tr class="{"hot" if r["rank"]<=3 else ""}"><td class="n">{r["rank"]:02d}</td><td><a href="#r{r["rank"]:02d}">{E(r["name"])}</a><br><span class="small">★{r["stars"]} · {E(r["lic"])}</span></td><td class="mono">{r["sha"]}<br><span class="small">{r["date"]}</span></td><td class="mono b">{r["score"]}</td><td><span class="st st-{stcls(r["status"])}">{E(r["status"])}</span></td><td>{E(r["mech"])}</td></tr>' for r in repos)
    cards = "".join(f'<article class="card" id="r{r["rank"]:02d}"><object data="diagrams/repo-{r["rank"]:02d}.svg" type="image/svg+xml" aria-label="{E(r["name"])} 结构图"></object><dl><dt>仓库</dt><dd><a href="https://github.com/{r["name"]}">github.com/{E(r["name"])}</a> · <a href="https://github.com/{r["name"]}/commit/{r["sha"]}">commit {r["sha"]}</a></dd><dt>核心机制</dt><dd>{E(r["mech"])}</dd><dt>可借用</dt><dd>{E(r["borrow"])}</dd><dt>位置与调度</dt><dd>{E(r["where"])}</dd><dt>证据</dt><dd>{E(r["ev"])}</dd><dt>试跑指令</dt><dd><code>{E(r["cmd"])}</code></dd></dl></article>' for r in repos)
    gh_html = H(gh) + f'''
<div class="unified"><h3>统一样题</h3><p>{E(UNIFIED["task"])}</p>
<div class="two"><div><h4>交付物</h4><ul>{"".join(f"<li>{E(x)}</li>" for x in UNIFIED["deliver"])}</ul></div>
<div><h4>通过标准</h4><ol>{"".join(f"<li>{E(x)}</li>" for x in UNIFIED["passc"])}</ol></div></div>
<ul class="small"><li>查询词：lottie mcp、motion design tokens、rive mcp、css animation easing、lottie generator 等；再用 repo: 精确核验。</li><li>候选 23 个，排除 3 个：shadcn-ui/ui、storybookjs/storybook（与动效规范关系弱），theatre-js/theatre（最近提交 2024-04-11）。实纳 20 个。</li><li>评分：业务适配 40 + 本地与远程协同 30 + 运行追踪与恢复 20 + 维护与许可 10。非 OSI 或附加条件许可证在最后一项扣分。</li></ul></div>
<h3>加权得分</h3><div class="chart">{score_chart()}</div>
<h3>排名总表</h3>
<div class="tw"><table class="ledger dense"><thead><tr><th class="n">#</th><th>项目</th><th>commit</th><th>得分</th><th>状态</th><th>核心机制</th></tr></thead><tbody>{rows}</tbody></table></div>
<h3>三分支总图</h3>
<div class="branch" id="branch"><div class="tabs" role="tablist">
<button class="on" data-b="n" role="tab">正常执行</button><button data-b="t" role="tab">模型超时</button><button data-b="r" role="tab">人工退回</button>
<button class="step" id="stepBtn">逐步播放 ▸</button></div>
<div class="svgwrap">{branch_svg(True)}</div>
<p id="branchNote" class="note"></p></div>
<h3>Top 3 试跑结果</h3>
<div class="tw"><table class="ledger"><thead><tr><th class="n">#</th><th>项目</th><th>做了什么</th><th>结果</th></tr></thead><tbody>
<tr><td class="n">01</td><td>playwright-core 1.66.0 + 本机 Chrome</td><td>对 4 个组件读回 getAnimations()；模拟 reduced-motion；录制预览视频</td><td><span class="st st-ok">实测通过</span> 时长与缓动 4/4 一致；减弱动效下全部 1ms、spinner 停止；视频 200 KB；用时 5.4 s</td></tr>
<tr><td class="n">02</td><td>style-dictionary 5.8.1</td><td>把 DTCG 格式的 motion.tokens.json 编译成 CSS / JS / JSON</td><td><span class="st st-ok">实测通过</span> 123 ms 生成 15 个 CSS 变量</td></tr>
<tr><td class="n">03</td><td>Tokens Studio（sd-transforms 2.0.3）</td><td>模拟插件导出格式，用官方转换包生成 CSS</td><td><span class="st st-lim">实测受限</span> 插件需 Figma 桌面端未运行；转换包实测：时长和引用计算正确，但对象写法的缓动输出成 [object Object]，交付时应改用数组写法</td></tr>
<tr><td class="n">+</td><td>lottie-web 5.13.0（#{lw_rank:02d}）</td><td>由 token 生成 spinner 与 press 两个 Lottie，并在 Chrome 中渲染</td><td><span class="st st-ok">实测通过</span> 48 帧＝800ms，4 帧截图互不相同；按下峰值缩放 0.97；报错 0 个</td></tr>
</tbody></table></div>
<p class="note">最值得移植的一项机制：<b>Style Dictionary 单一来源 + Playwright getAnimations() 回读对账</b>。规范表上写的数，就是页面上实际跑的数；任何一处被手改，对账就会失败。</p>
<h3>逐项图解与试跑指令</h3><div class="cards">{cards}</div>
'''
    risks_html = H(dict(no="07", title="20 项风险：方向 08 × HMI 主线", lead="每一项给出在本方向上的具体做法和可检测信号。")) + '<div class="tw"><table class="ledger dense"><thead><tr><th class="n">#</th><th>风险</th><th>本方向做法</th><th>检测信号</th></tr></thead><tbody>' + "".join(f'<tr><td class="n">{i+1:02d}</td><td class="b">{E(a)}</td><td>{E(b)}</td><td>{E(c)}</td></tr>' for i, (a, b, c) in enumerate(RISKS)) + "</tbody></table></div>"
    models_html = H(dict(no="08", title="20 个思维模型核对", lead="逐项对照网站内容；原清单缺少动效与交互专用的模型，补充 6 个。")) + '<div class="tw"><table class="ledger dense"><thead><tr><th class="n">#</th><th>模型</th><th>在方向 08 的落点</th><th>核对</th></tr></thead><tbody>' + "".join(f'<tr><td class="n">{i+1:02d}</td><td class="b">{E(a)}</td><td>{E(b)}</td><td class="mono">{E(c)}</td></tr>' for i, (a, b, c) in enumerate(MODELS)) + '</tbody></table></div><h3>补充模型</h3><div class="tw"><table class="ledger"><thead><tr><th class="n">+</th><th>模型</th><th>怎么用</th></tr></thead><tbody>' + "".join(f'<tr><td class="n">+{i+1}</td><td class="b">{E(a)}</td><td>{E(b)}</td></tr>' for i, (a, b) in enumerate(EXTRA)) + "</tbody></table></div>"
    rounds_html = H(dict(no="09", title="去 AI 味：5 轮迭代记录", lead="每轮写发现、改动和检查结果。检查由脚本或截图完成，原始记录见 iterations/ROUND_LOG.md。")) + '<ol class="rounds">' + "".join(f'<li><b>R{x["r"]} · {E(x["title"])}</b><p>发现：{E(x["found"])}</p><p>改动：{E(x["change"])}</p><p class="mono small">检查：{E(x["check"])} → {E(x["result"])}</p></li>' for x in ROUNDS) + "</ol>"
    tool_html = '''<header class="sh"><span class="no">05</span><div><h2>微动效试验台</h2><p class="lead">选组件，调时长、缓动和位移，左侧实时预览，下方的摄影表按 60fps 画出每一帧的位置。切到「驾驶中」或「减弱动效」会按约束检查并给出替代方案。CSS、Lottie 关键帧和规范表都可以复制或下载。</p></div></header>
<div class="lab"><div class="tabs" id="compTabs"></div>
<div class="lab-grid"><div class="stage-col"><div class="stage" id="stage"></div>
<div class="ctrl"><label>时长 <b id="durV" class="mono"></b><input type="range" id="dur" min="40" max="800" step="10"></label>
<label>位移 / 缩放 <b id="distV" class="mono"></b><input type="range" id="dist" min="0" max="40" step="1"></label>
<div class="eases" id="eases"></div>
<div class="bez"><span class="lbl">cubic-bezier</span><input id="b1" type="number" step="0.05" min="0" max="1"><input id="b2" type="number" step="0.05" min="-1" max="2"><input id="b3" type="number" step="0.05" min="0" max="1"><input id="b4" type="number" step="0.05" min="-1" max="2"></div>
<div class="scene" id="scene"><button data-s="normal" class="on">普通</button><button data-s="hmi">驾驶中（HMI）</button><button data-s="reduce">减弱动效</button></div>
<button id="play" class="btn">播放 ▸</button></div></div>
<div class="out-col"><div class="sheet" id="sheet"></div><ul class="warn" id="warn"></ul>
<div class="outs"><div class="tabs" id="outTabs"><button data-o="css" class="on">CSS</button><button data-o="lottie">Lottie 关键帧</button><button data-o="token">Token</button><button data-o="spec">规范表</button></div>
<pre id="code" class="code" tabindex="0"></pre><div class="btns"><button id="copy" class="btn ghost">复制</button><button id="dl" class="btn">下载规范（Markdown）</button></div></div></div></div>
<figure class="video"><video id="kitVideo" muted loop playsinline controls width="640" height="360" aria-label="组件母版预览视频"></video><figcaption>母版 v0.1 预览：Playwright 录制的自制组件页面（按钮、开关、Toast、弹窗），非 AI 生成</figcaption></figure></div>'''
    toc = "".join(f'<a href="#{a}">{b}</a>' for a, b in [("tool","05 试验台"),("brief","01 需求"),("salary","02 年薪"),("github","03 GitHub"),("principles","04 七问"),("scale","06 百倍"),("risks","07 风险"),("models","08 模型"),("rounds","09 迭代"),("verify","10 验证")])
    body = [f'''<section id="top" class="hero"><div class="hero-txt"><p class="kicker">SIDEBIZ · 08 · MICRO-MOTION SPEC KIT</p>
<h1>一个开关，<br>该动 <span class="red">200ms</span> 还是 <span class="red">400ms</span>？</h1>
<p>小团队的界面看起来廉价，多半不是图标的问题，而是动效时长、缓动和状态各做各的。这里研究的是：怎样把微动效做成一套<b>原创、可商用、参数统一、能自动对账</b>的组件母版，再用 7 天验证有没有人买。</p>
<ul class="facts"><li><b>4/4</b><span>组件实际时长<br>与规范一致</span></li><li><b>20</b><span>个 GitHub 项目<br>许可证逐个核查</span></li><li><b>1ms</b><span>减弱动效下<br>全部过渡时长</span></li></ul>
<nav class="toc">{toc}</nav></div>
<figure class="hero-img"><img data-img="hero" alt="牛皮纸动画摄影表，黑色网格与时间轴刻度，红铅笔批注" width="1280" height="720"><figcaption>示意图（AI 生成）</figcaption></figure></section>''']
    body.append(f'<section id="tool">{tool_html}</section>')
    body.append(f'<section id="brief">{H(sec["brief"])}{render_blocks(sec["brief"]["blocks"])}<figure class="inline-img"><img data-img="ease" alt="牛皮纸网格上手绘的缓动曲线，红铅笔标出中间帧间距" width="640" height="480"><figcaption>缓动曲线上的红色刻度＝每一帧的位置；刻度越密，动作越慢（示意图，AI 生成）</figcaption></figure></section>')
    body.append(f'<section id="salary">{H(sec["salary"])}{render_blocks(sec["salary"]["blocks"])}</section>')
    body.append(f'<section id="github">{gh_html}</section>')
    body.append(f'<section id="principles">{H(sec["principles"])}{render_blocks(sec["principles"]["blocks"])}</section>')
    body.append(f'<section id="scale">{H(sec["scale"])}{render_blocks(sec["scale"]["blocks"])}<figure class="inline-img"><img data-img="hmi" alt="黄昏车内中控屏上的开关，旁边夹着动效时序表" width="640" height="480"><figcaption>驾驶场景：反馈要短、不能循环吸引视线（示意图，AI 生成）</figcaption></figure></section>')
    body.append(f'<section id="risks">{risks_html}</section>')
    body.append(f'<section id="models">{models_html}</section>')
    body.append(f'<section id="rounds">{rounds_html}</section>')
    body.append(f'<section id="verify" class="verify">{H(dict(no="10", title="价值、有效性与数据验证", lead="本页是全站唯一的验证说明页。"))}{render_blocks(VERIFY)}<p class="small">长文：<a href="report.md">report.md</a> · 数据：<a href="samples/ranked-repos.json">ranked-repos.json</a> · 试跑输出：<a href="trials/t1_out.json">t1</a> / <a href="trials/t2_out.json">t2</a> / <a href="trials/t3_out.json">t3</a> / <a href="trials/t4_out.json">t4</a> · token：<a href="samples/tokens/motion.tokens.json">motion.tokens.json</a> · 母版预览：<a href="samples/kit/">kit</a> · Lottie：<a href="samples/lottie/spinner.json">spinner.json</a> · 迭代：<a href="iterations/ROUND_LOG.md">ROUND_LOG.md</a></p></section>')
    return f'''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>08 · 原创可商用微动效与组件母版</title>
<meta name="description" content="原创可商用的通用界面微动效与组件母版：微动效试验台、20 个 GitHub 项目许可证核查、Style Dictionary / Playwright / lottie-web 实测、7 天验证方案。">
<link rel="icon" href="data:,"><link rel="stylesheet" href="styles.css"></head><body>
{"".join(body)}
<footer><span>方向 08 · 2026-12-17 · 证据口径见 #verify</span><a href="#top">回到顶部 ↑</a></footer>
<script src="data.js"></script><script src="assets-data-hero.js"></script><script src="assets-data-ease.js"></script><script src="assets-data-hmi.js"></script><script src="assets-data-video.js"></script><script src="app.js"></script></body></html>'''
(ROOT/"index.html").write_text(page(), encoding="utf-8")

md = ["# 方向 08｜原创可商用「通用界面微动效 / 交互规范与组件母版」— 完整报告", "", "在线：https://wulinjun007.github.io/sidebiz-08-micro-motion-spec-kit/", ""]
for s in S:
    md.append(f"## {s['no']} {s['title']}"); md.append(s["lead"]); md.append("")
    if s["id"] == "github":
        md.append("### 统一样题"); md.append(UNIFIED["task"]); md.append(""); md.append("**交付物**"); md += [f"- {x}" for x in UNIFIED["deliver"]]
        md.append(""); md.append("**通过标准**"); md += [f"{i+1}. {x}" for i, x in enumerate(UNIFIED["passc"])]
        md.append("\n候选 23 个，排除 shadcn-ui/ui、storybookjs/storybook、theatre-js/theatre。实纳 20 个。\n")
        md.append("| # | 项目 | commit | 日期 | ★ | 许可 | 适配/协同/追踪/维护 | 总分 | 状态 |\n|---|---|---|---|---|---|---|---|---|")
        md += [f"| {r['rank']} | [{r['name']}](https://github.com/{r['name']}) | {r['sha']} | {r['date']} | {r['stars']} | {r['lic']} | {r['fit']}/{r['collab']}/{r['track']}/{r['maint']} | {r['score']} | {r['status']} |" for r in repos]
        md.append("\n### Top 3 试跑\n- playwright：实测通过（t3：4/4 一致，减弱动效通过，录制 200 KB 视频）\n- style-dictionary：实测通过（t1：15 个 CSS 变量）\n- tokens-studio：实测受限（插件需 Figma 桌面；sd-transforms 对象缓动输出 [object Object]）\n- 附：lottie-web 实测通过（t4）\n")
        for r in repos:
            md += ["", f"#### #{r['rank']:02d} {r['name']}", f"- 核心机制：{r['mech']}", f"- 可借用：{r['borrow']}", f"- 位置与调度：{r['where']}", f"- 证据：{r['ev']}", f"- 图：diagrams/repo-{r['rank']:02d}.svg", f"- 试跑：{BT}{r['cmd']}{BT}"]
        md.append("\n最值得移植：Style Dictionary 单一来源 + Playwright getAnimations() 回读对账。三分支总图：diagrams/branch-flows.svg。\n")
    else:
        md.append(render_blocks(s["blocks"], md=True)); md.append("")
    if s["id"] == "principles":
        md.append("## 05 网站与试验台"); md.append("微动效试验台：5 个组件、时长/位移/缓动可调、60fps 摄影表、普通/驾驶中/减弱动效三种场景检查，输出 CSS、Lottie 关键帧、Token、规范表，可复制和下载。内嵌 Playwright 录制的母版预览视频。视觉：牛皮纸动画摄影表 + 纯黑线框 + 红铅笔批注 + 时间轴刻度。部署：gh-pages 分支，无自定义 Actions。\n")
md.append("## 07 20 项风险\n\n| # | 风险 | 做法 | 检测信号 |\n|---|---|---|---|"); md += [f"| {i+1} | {a} | {b} | {c} |" for i, (a, b, c) in enumerate(RISKS)]
md.append("\n## 08 思维模型\n\n| # | 模型 | 落点 | 核对 |\n|---|---|---|---|"); md += [f"| {i+1} | {a} | {b} | {c} |" for i, (a, b, c) in enumerate(MODELS)]
md.append("\n补充："); md += [f"- {a}：{b}" for a, b in EXTRA]
md.append("\n## 09 五轮迭代"); md += [f"- R{x['r']} {x['title']}：{x['change']}（检查：{x['check']} → {x['result']}）" for x in ROUNDS]
md.append("\n## 10 价值、有效性与数据验证\n"); md.append(render_blocks(VERIFY, md=True))
(ROOT/"report.md").write_text("\n".join(md), encoding="utf-8")
print("built", len(repos), (ROOT/"index.html").stat().st_size, (ROOT/"report.md").stat().st_size)
