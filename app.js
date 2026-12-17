(function(){
'use strict';
var MM=window.MM||{};
var $=function(id){return document.getElementById(id)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var REDUCED=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function esc(v){return String(v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}

/* ============================================================
   1. 缓动曲线 / 时长阶梯 / 状态点阵（速览可视化）
   ============================================================ */
var EASES=[
 {key:'standard',cn:'标准',val:[0.2,0,0,1],use:'开关 · Toast · 弹窗'},
 {key:'enter',cn:'进入',val:[0,0,0.2,1],use:'Toast · 弹窗入场'},
 {key:'exit',cn:'退出',val:[0.4,0,1,1],use:'离场'},
 {key:'linear',cn:'线性',val:[0,0,1,1],use:'加载循环'},
 {'key':'回弹',cn:'回弹',val:[0.34,1.56,0.64,1],use:'只做对照'}
];
function bezStr(b){return 'cubic-bezier('+b.join(', ')+')';}
function bz(p1,p2,t){var u=1-t;return 3*u*u*t*p1+3*u*t*t*p2+t*t*t;}
function solve(b,x){var lo=0,hi=1,t=x;for(var i=0;i<30;i++){t=(lo+hi)/2;var bx=bz(b[0],b[2],t);if(bx<x)lo=t;else hi=t;}return bz(b[1],b[3],t);}
function frames(d){return Math.max(1,Math.round(d/1000*60));}
function curveD(b,x0,y0,x1,y1){
  var pts=[];
  for(var k=0;k<=64;k++){var xx=k/64;var x=x0+(x1-x0)*xx;var y=y0-(y0-y1)*solve(b,xx);pts.push(x.toFixed(1)+' '+y.toFixed(1));}
  return 'M '+pts.join(' L ');
}
function easeCard(e,mini){
  var W=120,H=62,x0=11,y0=54,x1=109,y1=8;
  var dots='';
  for(var i=0;i<=4;i++){var t=i/4;var y=y0-(y0-y1)*solve(e.val,t);dots+='<circle cx="'+(x0+(x1-x0)*t).toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(mini?1.8:2.1)+'" fill="#2997ff"/>';}
  return '<div class="ecard">'
   +'<div class="ec-top"><b>'+e.cn+'</b><span class="ec-val">['+e.val.join(',')+']</span></div>'
   +'<svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'
   +'<rect x="'+x0+'" y="'+y1+'" width="'+(x1-x0)+'" height="'+(y0-y1)+'" rx="5" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="1"/>'
   +'<path d="'+curveD(e.val,x0,y0,x1,y1)+'" fill="none" stroke="#f5f5f7" stroke-width="2" stroke-linecap="round"/>'
   +dots+'</svg>'
   +'<span class="ec-use">'+e.use+'</span></div>';
}
function renderEaseGrids(){
  var four=EASES.slice(0,4);
  var hb=$('heroEases'), bb=$('bentoEases');
  if(hb) hb.innerHTML=four.map(function(e){return easeCard(e,true)}).join('');
  if(bb) bb.innerHTML=four.map(function(e){return easeCard(e,false)}).join('');
}
function renderDurMini(){
  var el=$('durMini'); if(!el) return;
  var rows=[[80,'按下反馈'],[120,'按钮 · 离场'],[200,'开关 · Toast'],[320,'面板展开'],[400,'页面转场']];
  el.innerHTML=rows.map(function(r){
    return '<div class="dm-row"><span class="dm-ms">'+r[0]+'</span><span class="dm-bar"><i style="--w:'+(r[0]/400*100)+'%"></i></span><span class="dm-use">'+r[1]+'</span></div>';
  }).join('');
}
function renderStateDots(){
  var el=$('stateDots'); if(!el) return;
  var cols=['#3a3a44','#2f5d8f','#0a84ff','#64d2ff','#2f2f36','#ff9f0a','#30d158','#ff453a'];
  var h='';
  for(var r=0;r<5;r++) for(var c=0;c<8;c++) h+='<span class="sd" style="--c:'+cols[c]+';opacity:'+(0.55+((r*3+c)%4)*0.12)+'"></span>';
  el.innerHTML=h;
}

/* ============================================================
   2. 状态矩阵（5 组件 × 8 状态）
   ============================================================ */
var MX_COLS=[['default','默认'],['hover','悬停'],['pressed','按下'],['focus','聚焦'],['disabled','禁用'],['loading','加载'],['success','成功'],['error','错误']];
function miniVisual(comp,st){
  var cls=st==='default'?'':st;
  if(comp==='button'){
    var txt=st==='success'?'✓ 已保存':st==='error'?'! 重试':st==='loading'?'<i class="m-spin-mini"></i>保存中':'保存';
    return '<span class="m-btn '+cls+'">'+txt+'</span>';
  }
  if(comp==='toggle'){
    if(st==='loading') return '<span class="m-toggle loading"><i></i><b class="m-spin-mini"></b></span>';
    var on=(st==='success'||st==='error')?' on':'';
    return '<span class="m-toggle '+cls+on+'"><i></i></span>';
  }
  if(comp==='toast'){
    if(st==='loading') return '<span class="m-toast loading"><i></i>保存中…</span>';
    if(st==='success') return '<span class="m-toast"><i>✓</i>已保存</span>';
    if(st==='error') return '<span class="m-toast error"><i>!</i>保存失败</span>';
    return '<span class="m-toast '+cls+'"><i>✓</i>已保存到草稿</span>';
  }
  if(comp==='loading'){
    if(st==='success') return '<span class="m-orb success">✓</span>';
    if(st==='error') return '<span class="m-orb error">!</span>';
    return '<span class="m-orb '+cls+'"></span>';
  }
  if(comp==='modal'){
    var t=st==='loading'?'正在处理…':st==='success'?'✓ 已删除':st==='error'?'! 删除失败':'删除这个组件？';
    return '<span class="m-modal '+cls+'"><b>'+t+'</b><span><i></i><i></i></span></span>';
  }
  return '';
}
function renderMatrix(){
  var el=$('stateMatrix'); if(!el) return;
  var rows=[['button','按钮','Button'],['toggle','开关','Toggle'],['toast','Toast','Toast'],['loading','加载','Loading'],['modal','弹窗','Modal']];
  var h='<div class="mx-head corner" role="columnheader">组件</div>';
  MX_COLS.forEach(function(c){h+='<div class="mx-head" role="columnheader">'+c[1]+'</div>';});
  rows.forEach(function(r){
    h+='<div class="mx-label" role="rowheader"><span style="font:inherit;color:var(--txt)">'+r[1]+'</span><span>'+r[2]+'</span></div>';
    MX_COLS.forEach(function(c){
      h+='<div class="mx-cell" role="cell" title="'+r[1]+' · '+c[1]+'">'+miniVisual(r[0],c[0])+'</div>';
    });
  });
  el.innerHTML=h;
}

/* ============================================================
   3. 全球坐标：时长刻度图 + 参考卡片
   ============================================================ */
var DROWS=[
 {name:'本站 08',color:'#0a84ff',vals:[80,120,200,320,400],ours:true},
 {name:'IBM Carbon',color:'#ff9f0a',vals:[70,110,150,240,400,700]},
 {name:'Material 3',color:'#bf5af2',vals:[50,100,150,200,250,300,350,400,450,500,600,700,800,900,1000]},
 {name:'Fluent 2',color:'#30d158',vals:[50,100,150,200,250,300,400,500]},
 {name:'Shopify Polaris',color:'#64d2ff',vals:[0,50,100,150,200,250,300,350,400,450,500]}
];
function renderDScale(){
  var el=$('dscale'); if(!el) return;
  var W=940,H=296,x0=118,x1=906,y0=40,rh=45;
  function X(v){return x0+(x1-x0)*v/1000;}
  var g='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="本站与四套设计系统的时长 token 对比，0 到 1000 毫秒">';
  g+='<rect x="'+x0+'" y="'+(y0-14)+'" width="'+(X(300)-x0)+'" height="'+(rh*5+8)+'" fill="rgba(41,151,255,.075)" rx="4"/>';
  [0,200,400,600,800,1000].forEach(function(v){
    var x=X(v);
    g+='<line x1="'+x+'" y1="'+(y0-16)+'" x2="'+x+'" y2="'+(y0+rh*5-4)+'" stroke="rgba(255,255,255,'+(v===0?'.16':'.07')+')" stroke-width="1"/>';
    g+='<text x="'+x+'" y="'+(y0+rh*5+16)+'" text-anchor="middle" class="ds-axis">'+v+'ms</text>';
  });
  g+='<line x1="'+X(300)+'" y1="'+(y0-16)+'" x2="'+X(300)+'" y2="'+(y0+rh*5-4)+'" stroke="#ff9f0a" stroke-opacity=".65" stroke-dasharray="3 4" stroke-width="1"/>';
  g+='<text x="'+X(300)+'" y="'+(y0-21)+'" text-anchor="middle" fill="#ff9f0a" style="font:600 9.5px var(--mono)">HMI 300</text>';
  DROWS.forEach(function(r,i){
    var y=y0+i*rh;
    g+='<text x="'+(x0-14)+'" y="'+(y+4)+'" text-anchor="end" class="ds-rowlabel">'+esc(r.name)+'</text>';
    g+='<line x1="'+x0+'" y1="'+y+'" x2="'+x1+'" y2="'+y+'" stroke="rgba(255,255,255,.07)" stroke-width="1"/>';
    r.vals.forEach(function(v){
      var rad=r.ours?5.2:3.1;
      g+='<circle cx="'+X(v).toFixed(1)+'" cy="'+y+'" r="'+rad+'" fill="'+r.color+'" stroke="#131316" stroke-width="'+(r.ours?1.5:1)+'"><title>'+esc(r.name)+' · '+v+'ms</title></circle>';
    });
  });
  g+='</svg>';
  el.innerHTML=g;
}
var REFS=[
 {org:'Apple · Human Interface Guidelines',kind:'设计规范',rule:'动效要有目的、可关闭；反馈要短而准；高频交互尽量不加动效；别让人等动画结束。',use:'HMI 文案「反馈短而准」；减弱动效必须提供',href:'https://developer.apple.com/design/human-interface-guidelines/motion',link:'developer.apple.com/design/human-interface-guidelines/motion'},
 {org:'Material Design 3',kind:'设计规范',rule:'short1–4 = 50 / 100 / 150 / 200ms；medium = 250–400ms；standard = cubic-bezier(0.2, 0, 0, 1)。',use:'standard 曲线与 200ms 基线的直接参考',href:'https://m3.material.io/styles/motion/easing-and-duration/tokens-specs',link:'m3.material.io/styles/motion'},
 {org:'Fluent 2 · Microsoft',kind:'设计规范',rule:'时长 50–500ms，normal = 200ms；curveDecelerateMid = cubic-bezier(0.1, 0.9, 0.2, 1)。',use:'减弱动效分支与 enter 缓动的对照',href:'https://react.fluentui.dev/?path=/docs/theme-motion--docs',link:'react.fluentui.dev · theme-motion'},
 {org:'IBM Carbon',kind:'设计规范',rule:'fast-01 70ms → fast-02 110ms → moderate 150 / 240ms → slow 400 / 700ms；standard = cubic-bezier(0.2, 0, 0.38, 0.9)。',use:'时长阶梯的分级方式；本站采用 80–400ms',href:'https://carbondesignsystem.com/elements/motion/overview/',link:'carbondesignsystem.com/elements/motion'},
 {org:'Shopify Polaris',kind:'设计规范',rule:'时长刻度 0–500ms，每 50ms 一档；缓动只保留 ease / ease-in / ease-out / ease-in-out / linear。',use:'提醒我们只留 5 个时长，避免取值失控',href:'https://polaris.shopify.com/design/motion',link:'polaris.shopify.com/design/motion'},
 {org:'GitHub Primer',kind:'设计规范',rule:'把 duration 与 easing 拆成语义 token（micro / short / medium / long；hover / enter / exit / move）。',use:'语义化命名；对账脚本按语义取期望值',href:'https://primer.style/foundations/motion',link:'primer.style/foundations/motion'},
 {org:'WCAG 2.2',kind:'可访问性',rule:'2.3.3 来自交互的动效可关闭（AAA）；2.2.2 超过 5 秒的移动 / 闪烁内容要能暂停、停止或隐藏（A）。',use:'减弱动效默认分支；循环动画停止',href:'https://www.w3.org/TR/WCAG22/#animation-from-interactions',link:'w3.org/TR/WCAG22'},
 {org:'NHTSA · 2013',kind:'人因指南',rule:'视觉-手动分心指南：单次视线离开道路 ≤2 秒，任务累计 ≤12 秒。',use:'驾驶中单次反馈 300ms 上限（建议值）的来源',href:'https://www.nhtsa.gov/risky-driving/distracted-driving',link:'nhtsa.gov'},
 {org:'W3C · Media Queries L5',kind:'Web 标准',rule:'prefers-reduced-motion 媒体查询让页面读取系统「减弱动效」设置；Web Animations 提供 getAnimations() 读回。',use:'1ms 分支与 t3 对账的底层能力',href:'https://www.w3.org/TR/mediaqueries-5/#prefers-reduced-motion',link:'w3.org/TR/mediaqueries-5'},
 {org:'DTCG · Design Tokens',kind:'格式草案',rule:'给 duration、cubicBezier 等 token 定义跨工具的类型与结构。',use:'motion.tokens.json 的字段格式',href:'https://www.designtokens.org/tr/drafts/format/',link:'designtokens.org'}
];
function renderRefs(){
  var el=$('refs'); if(!el) return;
  el.innerHTML=REFS.map(function(r){
    return '<a class="ref-card" href="'+r.href+'" target="_blank" rel="noopener">'
      +'<div class="ref-top"><span class="ref-org">'+esc(r.org)+'</span><span class="ref-kind">'+esc(r.kind)+'</span></div>'
      +'<p class="ref-rule">'+esc(r.rule)+'</p>'
      +'<p class="ref-use">'+esc(r.use)+'</p>'
      +'<span class="ref-link">'+esc(r.link)+' ↗</span></a>';
  }).join('');
}

/* ============================================================
   4. GitHub 20 深测
   ============================================================ */
function fmtK(n){return n>=1000?(n/1000).toFixed(n>=100000?1:1).replace(/\.0$/,'')+'k':String(n);}
function fmtN(n){return Number(n).toLocaleString('en-US');}
var repos20=(MM.repos20||[]).slice().sort(function(a,b){return a.rank-b.rank;});
var r20Sel=0;
function stClass(s){return s==='实测通过'?'st-pass':s==='实测受限'?'st-lim':'';}
function renderR20(){
  var list=$('r20List'); if(!list) return;
  list.innerHTML=repos20.map(function(r,i){
    var seg='<i class="r20-seg" style="width:'+r.fit+'%;background:var(--blue)"></i>'
      +'<i class="r20-seg" style="width:'+r.collab+'%;background:var(--cyan)"></i>'
      +'<i class="r20-seg" style="width:'+r.track+'%;background:var(--purple)"></i>'
      +'<i class="r20-seg" style="width:'+r.maint+'%;background:var(--gray)"></i>';
    return '<button type="button" class="r20-row'+(i===r20Sel?' is-sel':'')+'" data-i="'+i+'" role="listitem" aria-label="'+esc(r.name)+'，'+r.score+' 分，'+esc(r.status)+'">'
      +'<span class="r20-rank">'+String(r.rank).padStart(2,'0')+'</span>'
      +'<span class="r20-name" title="'+esc(r.name)+'">'+esc(r.name)+'</span>'
      +'<span class="r20-bar" aria-hidden="true">'+seg+'</span>'
      +'<span class="r20-score">'+r.score+'</span>'
      +'<span class="r20-st '+stClass(r.status)+'">'+esc(r.status)+'</span></button>';
  }).join('');
  $$('.r20-row',list).forEach(function(b){b.addEventListener('click',function(){showRepo(+b.dataset.i);});});
  showRepo(r20Sel);
}
function showRepo(i){
  r20Sel=i;
  var r=repos20[i]; if(!r) return;
  $$('#r20List .r20-row').forEach(function(b){b.classList.toggle('is-sel',+b.dataset.i===i);});
  var el=$('r20Detail'); if(!el) return;
  var stc=r.status==='实测通过'?'pass':r.status==='实测受限'?'lim':'';
  var where=r.where.split(' / ').map(function(x){return '<span>'+esc(x)+'</span>';}).join('');
  el.innerHTML='<div class="rd-top"><span class="rd-rank">#'+String(r.rank).padStart(2,'0')+'</span><span class="rd-tag '+stc+'">'+esc(r.status)+'</span></div>'
    +'<h4 class="rd-name"><a href="https://github.com/'+esc(r.name)+'" target="_blank" rel="noopener">'+esc(r.name)+' ↗</a></h4>'
    +'<div class="rd-tags"><span class="rd-tag">★ '+fmtN(r.stars)+'</span><span class="rd-tag">'+esc(r.lic)+'</span><span class="rd-tag">'+esc(r.sha)+' · '+esc(r.date)+'</span></div>'
    +'<div class="rd-block"><h5>核心机制</h5><p>'+esc(r.mech)+'</p></div>'
    +'<div class="rd-block"><h5>可借用</h5><p>'+esc(r.borrow)+'</p></div>'
    +'<div class="rd-block"><h5>位置与调度</h5><div class="rd-ctrl">'+where+'</div></div>'
    +'<div class="rd-block"><h5>证据</h5><p>'+esc(r.ev)+'</p></div>'
    +'<div class="rd-block"><h5>试跑命令</h5><pre class="rd-cmd">'+esc(r.cmd)+'</pre></div>'
    +'<div class="rd-block"><h5>控制点</h5><div class="rd-ctrl">'+(r.ctrl||[]).map(function(c){return '<span>'+esc(c)+'</span>';}).join('')+'</div></div>'
    +'<div class="rd-links"><a class="textlink" href="https://github.com/'+esc(r.name)+'" target="_blank" rel="noopener">仓库 →</a><a class="textlink" href="https://github.com/'+esc(r.name)+'/commit/'+esc(r.sha)+'" target="_blank" rel="noopener">commit '+esc(r.sha)+' →</a></div>';
}

/* ============================================================
   5. GitHub Top 50
   ============================================================ */
var top50=(MM.top50&&MM.top50.repos)||[];
var CAT_COLOR={'设计规范':'var(--blue)','组件库':'var(--cyan)','动效':'var(--purple)','工具链':'var(--green)'};
var t50Cat='全部',t50ShowAll=false;
function licKind(lic){
  if(/非 OSI|Hippocratic|Remotion|GreenSock/.test(lic)) return 'special';
  if(/见仓库|NOASSERTION/.test(lic)) return 'unclear';
  return 'osi';
}
function renderTop50(){
  var top=$('t50Top'), cats=$('t50Cats'), lic=$('t50Lic'), filt=$('t50Filter'), list=$('r50List'), count=$('t50Count');
  if(!list) return;
  var max=Math.max.apply(null,top50.map(function(r){return r.stars}));
  if(top) top.innerHTML=top50.slice(0,10).map(function(r){
    return '<div class="t50bar-row"><span class="t50bar-name" title="'+esc(r.name)+'"><b>'+String(r.rank).padStart(2,'0')+'</b> '+esc(r.name)+'</span>'
      +'<span class="t50bar-track"><i class="t50bar-fill" style="--w:'+(r.stars/max*100).toFixed(1)+'%"></i></span>'
      +'<span class="t50bar-val">'+fmtK(r.stars)+'</span></div>';
  }).join('');
  var byCat={};
  top50.forEach(function(r){byCat[r.cat]=(byCat[r.cat]||0)+1;});
  var catOrder=['设计规范','组件库','动效','工具链'];
  var maxC=Math.max.apply(null,catOrder.map(function(c){return byCat[c]||0;}));
  if(cats) cats.innerHTML=catOrder.map(function(c){
    return '<div class="cat-row"><span>'+c+'</span><span class="cat-track"><i class="cat-fill" style="--w:'+((byCat[c]||0)/maxC*100)+'%;--c:'+CAT_COLOR[c]+'"></i></span><span class="cat-n">'+(byCat[c]||0)+'</span></div>';
  }).join('');
  var lk={osi:0,special:0,unclear:0};
  top50.forEach(function(r){lk[licKind(r.lic)]++;});
  var total=top50.length;
  if(lic) lic.innerHTML='<div class="lic-legend"><span>标准 OSI 许可</span><span>非 OSI / 附加条款</span><span>见仓库原文</span></div>'
    +'<div class="licbar"><span style="width:'+(lk.osi/total*100)+'%;background:var(--green)"></span><span style="width:'+(lk.special/total*100)+'%;background:var(--orange)"></span><span style="width:'+(lk.unclear/total*100)+'%;background:var(--gray)"></span></div>'
    +'<div class="lic-legend"><b class="mono" style="color:var(--green);font-weight:500">'+lk.osi+'</b><b class="mono" style="color:var(--orange);font-weight:500">'+lk.special+'</b><b class="mono" style="color:var(--txt-2);font-weight:500">'+lk.unclear+'</b></div>';
  var cats2=['全部','设计规范','组件库','动效','工具链'];
  if(filt) filt.innerHTML=cats2.map(function(c){
    var n=c==='全部'?top50.length:(byCat[c]||0);
    return '<button type="button" data-cat="'+c+'" aria-pressed="'+(c===t50Cat)+'">'+c+' '+n+'</button>';
  }).join('');
  $$('#t50Filter button').forEach(function(b){b.addEventListener('click',function(){t50Cat=b.dataset.cat;t50ShowAll=false;renderTop50();});});
  var allRows=(t50Cat==='全部'?top50:top50.filter(function(r){return r.cat===t50Cat;}));
  var collapsed=t50Cat==='全部'&&!t50ShowAll&&allRows.length>20;
  var rows=collapsed?allRows.slice(0,20):allRows;
  if(count) count.textContent='显示 '+rows.length+' / '+allRows.length+(t50Cat==='全部'?' · 按星标排序':' · '+t50Cat);
  var mw=$('t50MoreWrap'), mb=$('t50More');
  if(mw) mw.hidden=!collapsed;
  if(mb&&!mb._bound){mb._bound=true;mb.textContent='展开其余 '+(allRows.length-20)+' 个 ↓';mb.addEventListener('click',function(){t50ShowAll=true;renderTop50();var g=$('r50List');if(g)g.scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'start'});});}
  if(mb) mb.textContent='展开其余 '+(allRows.length-20)+' 个 ↓';
  list.innerHTML=rows.map(function(r){
    var badge=r.tested?(r.tested==='实测通过'?'<span class="r50-badge b-pass">实测通过</span>':r.tested==='实测受限'?'<span class="r50-badge b-lim">实测受限</span>':'<span class="r50-badge b-read">已读源码/许可</span>'):'';
    return '<a class="r50" href="'+esc(r.url)+'" target="_blank" rel="noopener">'
      +'<span class="r50-rank">'+String(r.rank).padStart(2,'0')+'</span>'
      +'<div class="r50-main"><div class="r50-name">'+esc(r.name)+'<span class="ext">↗</span></div>'
      +'<div class="r50-note">'+esc(r.note)+'</div>'
      +'<div class="r50-meta"><span class="r50-lic" style="border-color:transparent;color:'+CAT_COLOR[r.cat]+'">'+esc(r.cat)+'</span><span class="r50-lic">'+esc(r.lic)+'</span>'+badge+'</div></div>'
      +'<span class="r50-stars">'+fmtK(r.stars)+'</span></a>';
  }).join('');
  if(t50Cat!=='全部'){var btn=$$('#t50Filter button').filter(function(b){return b.dataset.cat===t50Cat})[0];if(btn)btn.setAttribute('aria-pressed','true');}
}

/* ============================================================
   6. 风险 20 项 / 思维模型 20 个
   ============================================================ */
var RISKS=[
 ['信息过载型分析瘫痪','不再收集更多动效灵感，只做 5 个组件','每天新增浏览灵感时长 >30 min 触发提醒'],
 ['完美主义作品集陷阱','首包 v1 只要通过 4 项检查就发','发布日写死，到期交本人确认'],
 ['城市选择过度优化','素材是线上交付，与城市无关；HMI 投递照常两城并投','每周投递数 ≥10'],
 ['薪酬锚定过高','先用 29.9 元建议价验证，不跟高价海外包比','7 天无成交再调整'],
 ['沉没成本绑定游戏经验','不做游戏 IP 风格；只把游戏里练出的手感用在通用组件上','素材中官方 IP 元素数 = 0'],
 ['全有或全无','收藏和咨询有信号就算阶段成功','按周记录收藏、咨询、成交'],
 ['工具跳跃症','只用 Figma + CSS + 代码生成 Lottie，不学 AE、Rive','本月新增工具数 = 0'],
 ['确认偏误','明确写出：国内没有组件母版的直接成交证据，素材中位价只有 2.99 元','每周记 1 条反面证据'],
 ['并行项目分散','本方向限 7 天、每天 ≤1.5 h','时间日志占比 ≤25%'],
 ['外部验证依赖','用收藏、咨询、成交判断，不用「做得够不够好看」判断','7 天后看数字'],
 ['年龄焦虑放大','以 90 天为单位复盘','90 天复盘表'],
 ['低估量产与组织经验','母版里加入「规范 → 实现 → 对账」流程，这正是车企 HMI 规范落地的语言','面试能讲出 token 对账的例子'],
 ['FOMO','新的动画库先进「下周再看」清单','清单项当周启动数'],
 ['短期可量化 vs 长期积累','每天给 token 体系补 1 条规则或 1 个状态','规则条数周增长'],
 ['自我叙事固化','标题用问题导向：「为什么你的开关看起来很廉价」','标题审查'],
 ['风险规避伪装成准备','硬指标：5 个组件 + 预览视频 + 授权文件 = 可交本人发布','达标当天提交草稿'],
 ['比较对象错位','对标个人素材作者，不对标大厂设计系统','对标清单只含个人卖家'],
 ['AI 能力高估','AI 只起草状态表；参数由人调、由脚本对账','每个组件都有对账记录'],
 ['目标漂移','一句话目标：7 天内收藏 ≥30 且成交 ≥2','新增功能先对照这句话'],
 ['负面自我对话循环','「还没准备好」→ 立刻做 1 个最小动作：调 1 个参数、录 1 段预览','动作日志']
];
var MODELS=[
 ['第一性原理','可卖的是状态和参数，不是效果'],
 ['系统思维','token → 生成 → 对账 → 预览 → 反馈 → token'],
 ['概率思维','成功线、止损线是概率判断'],
 ['复利思维','token 体系和规则越用越完整，派生新风格成本越来越低'],
 ['逆向思维','先想买家为什么会退款：授权不清、状态缺、框架接不上'],
 ['二阶思维','免费送组件引流 → 价格锚被拉低 → 付费包难卖'],
 ['机会成本','每天 1.5 h 上限保护 HMI 主线'],
 ['边际思维','第 6 个组件的边际价值低于把前 5 个的状态做全'],
 ['均值回归','1.5 万已售的原创底纹是头部样本，不能当成预期'],
 ['帕累托 80/20','按钮、开关、Toast、加载、弹窗覆盖大部分界面反馈'],
 ['奥卡姆剃刀','动效显得廉价，先查时长和缓动，再怀疑造型'],
 ['证实偏差','国内没有直接成交证据，必须写出来'],
 ['认知偏误清单','锚定：先展示商用扩展授权 199 元，小包 29.9 元更易被接受（建议值）'],
 ['峰终定律','Toast 的离场和成功态是体验的「终」，必须做干净'],
 ['福格行为模型','触发＝赶上线；能力＝复制 CSS 即用；动机＝不想自己调'],
 ['地图≠疆域','Figma 原型里的动效不等于浏览器里的实际效果：用对账脚本确认'],
 ['能力圈','交互与动效在圈内；字体、图标授权不熟，只用明确可商用的来源'],
 ['囚徒困境','同行压价到几元；用授权清晰和可验证规范区分，不比价'],
 ['代理问题','买家要快，终端用户要不晃眼；减弱动效默认开启'],
 ['反脆弱','每次买家反馈「某框架接不上」，就新增一个生成目标']
];
function renderRisksModels(){
  var rk=$('riskList'); if(rk) rk.innerHTML=RISKS.map(function(r,i){
    return '<div class="risk" role="row"><span class="rk-n">'+String(i+1).padStart(2,'0')+'</span><span class="rk-t">'+esc(r[0])+'</span><span class="rk-a">'+esc(r[1])+'</span><span class="rk-s">'+esc(r[2])+'</span></div>';
  }).join('');
  var md=$('models'); if(md) md.innerHTML=MODELS.map(function(m,i){
    return '<div class="model"><span class="m-n">'+String(i+1).padStart(2,'0')+'</span><span class="m-name">'+esc(m[0])+'</span><span class="m-point">'+esc(m[1])+'</span><span class="m-ok" aria-label="已核对">✓</span></div>';
  }).join('');
}

/* ============================================================
   7. 微动效试验台
   ============================================================ */
var EASE={standard:[0.2,0,0,1],enter:[0,0,0.2,1],exit:[0.4,0,1,1],linear:[0,0,1,1],'回弹':[0.34,1.56,0.64,1]};
var EASE_CN={standard:'标准',enter:'进入',exit:'退出',linear:'线性','回弹':'回弹'};
var COMP={
 button:{cn:'按钮按下',dur:120,ease:'standard',dist:12,prop:'transform: scale',trig:'pointerdown',dl:'缩放',fmt:function(d){return (1-d*0.0025).toFixed(3);}},
 toggle:{cn:'开关',dur:200,ease:'standard',dist:20,prop:'transform: translateX',trig:'click',dl:'位移',fmt:function(d){return d+'px';}},
 toast:{cn:'Toast 进入',dur:200,ease:'enter',dist:16,prop:'transform: translateY + opacity',trig:'事件触发',dl:'位移',fmt:function(d){return d+'px';}},
 loading:{cn:'加载',dur:800,ease:'linear',dist:0,prop:'transform: rotate（循环）',trig:'请求开始',dl:'不适用（旋转一圈）',fmt:function(){return '';}},
 modal:{cn:'弹窗打开',dur:200,ease:'enter',dist:16,prop:'transform: scale + opacity',trig:'click',dl:'缩放',fmt:function(d){return (1-d*0.0025).toFixed(3);}}
};
var state={},cur='button',scene='normal',outTab='css',tgOn=false,raf=null;
function initLab(){
  if(!$('stage')) return;
  Object.keys(COMP).forEach(function(k){var c=COMP[k];state[k]={dur:c.dur,bez:EASE[c.ease].slice(),ease:c.ease,dist:c.dist};});
  var tabs=$('compTabs');
  Object.keys(COMP).forEach(function(k){
    var b=document.createElement('button');b.type='button';b.textContent=COMP[k].cn;b.dataset.c=k;b.setAttribute('role','tab');
    b.addEventListener('click',function(){cur=k;sync();play();});
    tabs.appendChild(b);
  });
  var eb=$('eases');
  Object.keys(EASE).forEach(function(k){
    var b=document.createElement('button');b.type='button';b.textContent=EASE_CN[k];b.dataset.e=k;
    b.addEventListener('click',function(){var s=state[cur];s.ease=k;s.bez=EASE[k].slice();sync();play();});
    eb.appendChild(b);
  });
  $('dur').addEventListener('input',function(){state[cur].dur=+this.value;sync();});
  $('dur').addEventListener('change',play);
  $('dist').addEventListener('input',function(){state[cur].dist=+this.value;if(cur==='toggle')stage();sync();});
  $('dist').addEventListener('change',play);
  ['b1','b2','b3','b4'].forEach(function(id,i){
    $(id).addEventListener('change',function(){
      var v=parseFloat(this.value);if(isNaN(v))return;
      if(i%2===0)v=Math.min(1,Math.max(0,v));
      state[cur].bez[i]=v;state[cur].ease='自定义';sync();play();
    });
  });
  $$('#scene button').forEach(function(b){b.addEventListener('click',function(){scene=b.dataset.s;$$('#scene button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});sync();play();});});
  $$('#outTabs button').forEach(function(b){b.addEventListener('click',function(){outTab=b.dataset.o;$$('#outTabs button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});out();});});
  $('copy').addEventListener('click',function(){
    var t=$('code').textContent,btn=this;
    function done(msg){btn.textContent=msg;setTimeout(function(){btn.textContent='复制';},1500);}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){done('已复制');},function(){selectCode();done('已选中，按 ⌘C');});}
    else{selectCode();done('已选中，按 ⌘C');}
  });
  $('dl').addEventListener('click',function(){
    var F=String.fromCharCode(96,96,96);
    var md='# 微动效规范（试验台导出）\n\n'+specAll()+'\n\n约束：减弱动效下过渡 1ms 或仅透明度；驾驶中反馈 ≤300ms（建议值）、不用循环动画（NHTSA 2013：单次视线离开 ≤2 秒）。\n\n'
      +Object.keys(COMP).map(function(k){return '## '+COMP[k].cn+'\n\n'+F+'css\n'+cssOf(k)+'\n'+F+'\n\n'+F+'json\n'+tokenOf(k)+'\n'+F;}).join('\n\n')+'\n';
    var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([md],{type:'text/markdown;charset=utf-8'}));a.download='micro-motion-spec.md';a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},1000);
  });
  stage();sync();
  if(REDUCED){var ac=$('actual');if(ac)ac.textContent='减弱动效 · 点击组件预览';}
  else setTimeout(play,500);
}
function selectCode(){var r=document.createRange();r.selectNodeContents($('code'));var se=getSelection();se.removeAllRanges();se.addRange(r);}
function eff(){
  var s=state[cur],d=s.dur,b=s.bez;
  if(scene==='reduce')return {dur:1,b:b,reduce:true};
  if(scene==='hmi'&&cur!=='loading'&&d>300)return {dur:300,b:b,clamped:true};
  return {dur:d,b:b};
}
function stage(){
  var st=$('stage'),c=COMP[cur],s=state[cur];
  if(!st)return;
  var sceneLabel=scene==='normal'?'普通':scene==='hmi'?'驾驶中':'减弱动效';
  var h='<span class="stage-tagline">'+c.cn+' · '+sceneLabel+'</span>';
  if(cur==='button')h+='<button class="k-btn" id="pv" type="button">确认</button>';
  if(cur==='toggle')h+='<button class="k-toggle'+(tgOn?' on':'')+'" id="pv" type="button" role="switch" aria-checked="'+(tgOn?'true':'false')+'" style="--travel:'+s.dist+'px" aria-label="示例开关"><i></i></button>';
  if(cur==='toast')h+='<div class="k-toast" id="pv" role="status"><span class="k-ico">✓</span>已保存到草稿</div>';
  if(cur==='loading')h+=(scene==='normal'?'<div class="k-spin" id="pv" role="status" aria-label="加载中"></div>':'<div class="k-progress" id="pv" role="status"><b><i></i></b>加载中 60%</div>');
  if(cur==='modal')h+='<div class="k-modal" id="pv" role="dialog"><strong>删除这个组件？</strong><span>删除后可在 30 天内恢复。</span><div class="k-modal-btns"><b>取消</b><b class="danger">删除</b></div></div>';
  h+='<button class="stage-play" id="play" type="button">播放 ▸</button>';
  st.innerHTML=h;
  st.classList.toggle('is-reduced',scene==='reduce');
  var pv=$('pv');
  if(pv&&(cur==='button'||cur==='toggle'))pv.addEventListener('click',play);
  var pb=$('play');if(pb)pb.addEventListener('click',play);
}
function play(){
  cancelAnimationFrame(raf);
  stage();
  var pv=$('pv');if(!pv)return;
  var s=state[cur],e=eff(),ease=bezStr(e.b),o={duration:e.dur,easing:ease,fill:'forwards'};
  if(e.reduce&&cur!=='loading'&&cur!=='toggle')o.easing='linear';
  var anim=null;
  if(cur==='button'){var sc=1-s.dist*0.0025;anim=pv.animate([{transform:'scale(1)'},{transform:'scale('+sc+')',offset:.5},{transform:'scale(1)'}],Object.assign({},o,{duration:e.dur*2}));}
  if(cur==='toggle'){tgOn=!tgOn;pv.classList.toggle('on',tgOn);pv.setAttribute('aria-checked',tgOn?'true':'false');var k=pv.querySelector('i');var from=tgOn?0:s.dist,to=tgOn?s.dist:0;anim=k.animate([{transform:'translateX('+from+'px)'},{transform:'translateX('+to+'px)'}],o);}
  if(cur==='toast'){anim=pv.animate(e.reduce?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY('+s.dist+'px)'},{opacity:1,transform:'none'}],o);}
  if(cur==='modal'){var m=1-s.dist*0.0025;anim=pv.animate(e.reduce?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'scale('+m+')'},{opacity:1,transform:'none'}],o);}
  if(cur==='loading'&&scene==='normal'){anim=pv.animate([{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:e.dur,easing:ease,iterations:Infinity});}
  var actual=$('actual');
  if(actual){
    if(anim){
      var timing=anim.effect.getTiming();
      var dd=Math.round(Number(timing.duration));if(cur==='button')dd=dd/2;
      actual.textContent='读回 '+dd+'ms · '+(e.reduce?'1ms 分支':e.clamped?'截断到 300ms':easeName(e.b));
      actual.classList.add('ok');
    }else{actual.textContent='静态进度 · 无循环动画';actual.classList.remove('ok');}
  }
  var fm=$('frameMeta');if(fm)fm.textContent='60fps · '+frames(e.dur)+' 帧';
  playhead(e.dur);
}
function easeName(b){
  for(var k in EASE){if(EASE[k].length===b.length&&EASE[k].every(function(v,i){return Math.abs(v-b[i])<0.001;}))return EASE_CN[k]||k;}
  return '自定义';
}
function playhead(d){
  cancelAnimationFrame(raf);
  var ph=document.querySelector('#sheet .ph');if(!ph)return;
  var PL=46,PW=560;
  if(d<=2||REDUCED){ph.setAttribute('transform','translate('+(PL+PW)+',0)');return;}
  var t0=performance.now();
  function f(now){var p=Math.min(1,(now-t0)/d);ph.setAttribute('transform','translate('+(PL+p*PW)+',0)');if(p<1)raf=requestAnimationFrame(f);}
  raf=requestAnimationFrame(f);
}
function sheet(){
  var el=$('sheet');if(!el)return;
  var s=state[cur],e=eff(),n=frames(e.dur),b=e.b;
  var W=640,PL=46,PW=560,H=168,top=20,y2=top+H+48,SH=296;
  var g='<svg viewBox="0 0 '+W+' '+SH+'" role="img" aria-label="60fps 摄影表：'+n+' 帧，'+e.dur+'ms" class="sheet-svg">';
  for(var i=0;i<=n;i++){
    var x=PL+PW*i/n;
    g+='<line x1="'+x.toFixed(1)+'" y1="'+top+'" x2="'+x.toFixed(1)+'" y2="'+(top+H)+'" stroke="#1d1d1f" stroke-opacity="'+(i%6===0?.28:.09)+'" stroke-width="1"/>';
    if(n<=40||i%Math.ceil(n/20)===0)g+='<text x="'+x.toFixed(1)+'" y="'+(top+H+15)+'" font-size="8.5" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" fill="#86868b">'+i+'</text>';
  }
  g+='<line x1="'+PL+'" y1="'+(top+H)+'" x2="'+(PL+PW)+'" y2="'+(top+H)+'" stroke="#1d1d1f" stroke-width="1.5"/>';
  g+='<line x1="'+PL+'" y1="'+top+'" x2="'+PL+'" y2="'+(top+H)+'" stroke="#1d1d1f" stroke-width="1.5"/>';
  g+='<text x="'+(PL-7)+'" y="'+(top+8)+'" font-size="9" text-anchor="end" font-family="ui-monospace,Menlo,monospace" fill="#86868b">100%</text>';
  g+='<text x="'+(PL-7)+'" y="'+(top+H)+'" font-size="9" text-anchor="end" font-family="ui-monospace,Menlo,monospace" fill="#86868b">0</text>';
  g+='<path d="'+curveD(b,PL,top+H,PL+PW,top)+'" fill="none" stroke="#1d1d1f" stroke-width="2.4" stroke-linecap="round"/>';
  for(i=0;i<=n;i++){
    var p=solve(b,i/n),xp=PL+PW*i/n,yp=top+H-H*p;
    g+='<circle cx="'+xp.toFixed(1)+'" cy="'+yp.toFixed(1)+'" r="'+(n>36?1.8:2.4)+'" fill="#0a84ff"/>';
  }
  g+='<text x="4" y="'+(y2+4)+'" font-size="9" font-family="PingFang SC,sans-serif" fill="#86868b">间距</text>';
  g+='<line x1="'+PL+'" y1="'+y2+'" x2="'+(PL+PW)+'" y2="'+y2+'" stroke="#1d1d1f" stroke-opacity=".35" stroke-width="1"/>';
  for(i=0;i<=n;i++){
    var pp=solve(b,i/n),xpp=PL+PW*pp;
    g+='<line x1="'+xpp.toFixed(1)+'" y1="'+(y2-8)+'" x2="'+xpp.toFixed(1)+'" y2="'+(y2+8)+'" stroke="#0a84ff" stroke-width="2"/>';
  }
  g+='<text x="'+(PL+PW)+'" y="'+(SH-9)+'" font-size="10.5" text-anchor="end" fill="#1d1d1f" font-family="PingFang SC,sans-serif">'+e.dur+'ms ＝ '+n+' 帧 @60fps · 蓝刻度越密＝越慢</text>';
  g+='<g class="ph" transform="translate('+PL+',0)"><line x1="0" y1="'+top+'" x2="0" y2="'+(y2+9)+'" stroke="#ff9f0a" stroke-width="1.5" stroke-dasharray="3 3"/></g>';
  g+='</svg>';
  el.innerHTML=g;
}
function warns(){
  var el=$('warn');if(!el)return;
  var s=state[cur],e=eff(),L=[],over=s.bez[1]>1||s.bez[3]>1||s.bez[1]<0||s.bez[3]<0;
  if(cur!=='loading'&&s.dur<80)L.push(['mid','时长 '+s.dur+'ms 低于 80ms，过渡几乎看不出来，可以直接切换状态。']);
  if(cur!=='loading'&&s.dur>500)L.push(['mid','时长 '+s.dur+'ms 超过 500ms，用户会觉得在等界面（建议值）。']);
  if(scene==='hmi'){
    if(cur==='loading')L.push(['bad','驾驶中不要用循环动画：它会持续拉走视线。已换成静态进度条和文字。依据：NHTSA 2013，单次视线离开 ≤2 秒。']);
    else if(e.clamped)L.push(['bad','驾驶中反馈上限 300ms（建议值），当前 '+s.dur+'ms，预览已截断为 300ms。']);
    else L.push(['ok','时长 '+s.dur+'ms，在驾驶中 300ms 上限之内（建议值）。']);
    if(over)L.push(['bad','回弹曲线会延长视觉停留，驾驶中建议改用「标准」或「进入」。']);
  }
  if(scene==='reduce')L.push(['ok','减弱动效：位移和缩放取消，过渡改为 1ms 或仅透明度变化'+(cur==='loading'?'；加载改为静态进度。':'。')]);
  if(scene==='normal'&&!L.length)L.push(['ok','参数在常用范围内。上线前切到「驾驶中」和「减弱动效」再看一遍。']);
  el.innerHTML=L.map(function(x){return '<li class="'+x[0]+'">'+x[1]+'</li>';}).join('');
}
function cssOf(k){
  var s=state[k],c=COMP[k],b=bezStr(s.bez),d=s.dur+'ms';
  var m={button:'.c-btn{transition:transform var(--m-dur) var(--m-ease)}\n.c-btn:active{transform:scale('+c.fmt(s.dist)+')}',
   toggle:'.c-toggle .knob{transition:transform var(--m-dur) var(--m-ease)}\n.c-toggle[aria-checked="true"] .knob{transform:translateX('+(s.dist)+'px)}',
   toast:'.c-toast{transition:opacity var(--m-dur) var(--m-ease),transform var(--m-dur) var(--m-ease)}\n.c-toast[data-state="hidden"]{opacity:0;transform:translateY('+s.dist+'px)}',
   loading:'@keyframes c-spin{to{transform:rotate(360deg)}}\n.c-spinner{animation:c-spin var(--m-dur) var(--m-ease) infinite}',
   modal:'.c-modal{transition:opacity var(--m-dur) var(--m-ease),transform var(--m-dur) var(--m-ease)}\n.c-modal[data-state="closed"]{opacity:0;transform:scale('+c.fmt(s.dist)+')}'}[k];
  var sel={button:'.c-btn',toggle:'.c-toggle .knob',toast:'.c-toast',loading:'.c-spinner',modal:'.c-modal'}[k];
  return '/* '+c.cn+' · 由试验台生成 */\n'+sel+'{--m-dur:'+d+';--m-ease:'+b+'}\n'+m+'\n@media (prefers-reduced-motion:reduce){\n  '+sel+'{--m-dur:1ms'+(k==='loading'?';animation:none':'')+'}\n}\n/* 驾驶中（HMI）：'+(k==='loading'?'不用循环动画，改静态进度':'--m-dur 不超过 300ms（建议值）')+' */';
}
function lottieOf(k){
  var s=state[k],n=frames(s.dur),b=s.bez;
  var sv={button:[[100,100],[100-s.dist*0.25,100-s.dist*0.25]],toggle:[[0,0],[s.dist,0]],toast:[[0,s.dist],[0,0]],loading:[[0],[360]],modal:[[100-s.dist*0.25,100-s.dist*0.25],[100,100]]}[k];
  var prop={button:'s',toggle:'p',toast:'p',loading:'r',modal:'s'}[k];
  var kf=[{t:0,s:sv[0],o:{x:[b[0]],y:[b[1]]},i:{x:[b[2]],y:[b[3]]}},{t:n,s:sv[1]}];
  var obj={v:'5.7.0',fr:60,ip:0,op:n,w:200,h:200,nm:'mm-'+k,layers:[{ty:4,nm:k,ip:0,op:n,st:0,ks:{}}]};
  obj.layers[0].ks[prop]={a:1,k:kf};
  return '// '+COMP[k].cn+'：'+s.dur+'ms → '+n+' 帧 @60fps；o/i 由 cubic-bezier 换算\n'+JSON.stringify(obj,null,2);
}
function tokenOf(k){
  var s=state[k],o={motion:{}};
  o.motion[k]={duration:{'$type':'duration','$value':{value:s.dur,unit:'ms'}},easing:{'$type':'cubicBezier','$value':s.bez},distance:{'$type':'number','$value':s.dist}};
  return JSON.stringify(o,null,2);
}
function specRow(k){
  var s=state[k],c=COMP[k];
  return '| '+c.cn+' | '+c.trig+' | '+c.prop+' | '+s.dur+'ms | '+bezStr(s.bez)+' | '+(k==='loading'?'360°':c.fmt(s.dist))+' | '+frames(s.dur)+' | '+(k==='loading'?'静态进度':'1ms / 仅透明度')+' | '+(k==='loading'?'禁用循环':(s.dur>300?'截断到 300ms':'保持'))+' |';
}
function specAll(){
  return '| 组件 | 触发 | 属性 | 时长 | 缓动 | 位移/缩放 | 帧@60 | 减弱动效 | 驾驶中 |\n|---|---|---|---|---|---|---|---|---|\n'+Object.keys(COMP).map(specRow).join('\n');
}
function out(){var t={css:cssOf(cur),lottie:lottieOf(cur),token:tokenOf(cur),spec:specAll()}[outTab];if($('code'))$('code').textContent=t;}
function sync(){
  var s=state[cur],c=COMP[cur];
  $$('#compTabs button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.c===cur?'true':'false');});
  $$('#eases button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.e===s.ease?'true':'false');});
  $('dur').value=s.dur;
  $('durV').textContent=s.dur+'ms · '+frames(s.dur)+' 帧';
  $('dist').value=s.dist;$('dist').disabled=cur==='loading';
  $('distV').textContent=cur==='loading'?'不适用（旋转一圈）':c.dl+' '+c.fmt(s.dist);
  ['b1','b2','b3','b4'].forEach(function(id,i){$(id).value=s.bez[i];});
  sheet();warns();out();
}

/* ============================================================
   8. Hero 小舞台
   ============================================================ */
function initHero(){
  var tg=$('heroToggle'),btn=$('heroBtn'),toast=$('heroToast'),replay=$('heroReplay'),timer=null;
  if(!tg||!btn||!toast)return;
  function showToast(){
    toast.classList.remove('show');
    if(REDUCED){toast.classList.add('show');}
    else{void toast.offsetWidth;requestAnimationFrame(function(){toast.classList.add('show')});}
    clearTimeout(timer);timer=setTimeout(function(){toast.classList.remove('show');},2200);
  }
  function pulse(){
    if(REDUCED)return;
    btn.animate([{transform:'scale(1)'},{transform:'scale(.97)'},{transform:'scale(1)'}],{duration:240,easing:'cubic-bezier(0.2, 0, 0, 1)'});
  }
  function save(){pulse();showToast();}
  btn.addEventListener('click',save);
  tg.addEventListener('click',function(){var on=tg.getAttribute('aria-checked')==='true';tg.setAttribute('aria-checked',on?'false':'true');});
  if(replay)replay.addEventListener('click',function(){
    var on=tg.getAttribute('aria-checked')==='true';
    if(!on)tg.setAttribute('aria-checked','true');
    save();
  });
}

/* ============================================================
   9. 导航 / 进度 / 章节高亮 / 揭示 / 规范视图
   ============================================================ */
function initChrome(){
  var nav=$('nav'),bar=$('navProgress'),rafId=null;
  function revealCheck(){
    if(REDUCED)return;
    var vh=window.innerHeight;
    $$('.rv:not(.in)').forEach(function(el){
      var r=el.getBoundingClientRect();
      if(r.top<vh*0.95)el.classList.add('in');
    });
  }
  function onScroll(){
    if(rafId)return;rafId=requestAnimationFrame(function(){
      rafId=null;
      var st=window.scrollY||document.documentElement.scrollTop||0;
      if(nav)nav.classList.toggle('scrolled',st>8);
      var max=document.documentElement.scrollHeight-window.innerHeight;
      if(bar)bar.style.width=(max>0?Math.min(100,Math.max(0,(st/max)*100)):0)+'%';
      revealCheck();
    });
  }
  window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);onScroll();

  var ids=['overview','lab','states','verify','global','github','top50','method','risks','rounds'];
  var links={};$$('.rail a').forEach(function(a){links[a.dataset.r]=a;});
  if('IntersectionObserver' in window){
    var spy=new IntersectionObserver(function(ents){
      ents.forEach(function(en){
        if(en.isIntersecting){
          Object.keys(links).forEach(function(k){links[k].classList.toggle('active',k===en.target.id);});
        }
      });
    },{rootMargin:'-42% 0px -52% 0px',threshold:0});
    ids.forEach(function(id){var s=document.getElementById(id);if(s)spy.observe(s);});

    var rvs=$$('.rv');
    if(REDUCED){rvs.forEach(function(el){el.classList.add('in');});}
    else{
      var groups={};
      rvs.forEach(function(el){
        var p=el.parentElement;
        var n=groups[p]||0;groups[p]=n+1;
        el.style.setProperty('--rd',Math.min(n,5)*55+'ms');
      });
      var io=new IntersectionObserver(function(ents,obs){
        ents.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');obs.unobserve(en.target);}});
      },{rootMargin:'0px 0px -8% 0px',threshold:.06});
      rvs.forEach(function(el){io.observe(el);});
    }
  }else{
    $$('.rv').forEach(function(el){el.classList.add('in');});
  }

  var spec=$('specBtn');
  try{if(localStorage.getItem('mm-spec')==='1'){document.body.classList.add('spec');if(spec)spec.setAttribute('aria-pressed','true');}}catch(e){}
  if(spec)spec.addEventListener('click',function(){
    var on=document.body.classList.toggle('spec');
    spec.setAttribute('aria-pressed',on?'true':'false');
    try{localStorage.setItem('mm-spec',on?'1':'0');}catch(e){}
  });
}

/* ============================================================
   10. 启动
   ============================================================ */
function initVideo(){
  var v=$('kitVideo');
  if(v&&window.IMG&&window.IMG.video){v.src=window.IMG.video;}
}
function boot(){
  renderEaseGrids();
  renderDurMini();
  renderStateDots();
  renderMatrix();
  renderDScale();
  renderRefs();
  renderR20();
  renderTop50();
  renderRisksModels();
  initLab();
  initHero();
  initChrome();
  initVideo();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
else boot();
})();
