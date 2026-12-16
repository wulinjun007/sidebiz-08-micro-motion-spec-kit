(function(){
var IMG=window.IMG||{};
document.querySelectorAll('img[data-img]').forEach(function(im){var k=im.getAttribute('data-img');if(IMG[k])im.src=IMG[k];});
var v=document.getElementById('kitVideo');if(v&&IMG.video){v.src=IMG.video;}
var EASE={standard:[0.2,0,0,1],enter:[0,0,0.2,1],exit:[0.4,0,1,1],linear:[0,0,1,1],'回弹':[0.34,1.56,0.64,1]};
var EASE_CN={standard:'标准',enter:'进入',exit:'退出',linear:'线性','回弹':'回弹'};
var COMP={
 button:{cn:'按钮按下',dur:120,ease:'standard',dist:12,prop:'transform: scale',trig:'pointerdown',dl:'缩放',fmt:function(d){return (1-d*0.0025).toFixed(3);}},
 toggle:{cn:'开关',dur:200,ease:'standard',dist:20,prop:'transform: translateX',trig:'click',dl:'位移',fmt:function(d){return d+'px';}},
 toast:{cn:'Toast 进入',dur:200,ease:'enter',dist:16,prop:'transform: translateY + opacity',trig:'事件触发',dl:'位移',fmt:function(d){return d+'px';}},
 loading:{cn:'加载',dur:800,ease:'linear',dist:0,prop:'transform: rotate（循环）',trig:'请求开始',dl:'不适用（旋转一圈）',fmt:function(){return '';}},
 modal:{cn:'弹窗打开',dur:200,ease:'enter',dist:16,prop:'transform: scale + opacity',trig:'click',dl:'缩放',fmt:function(d){return (1-d*0.0025).toFixed(3);}}};
var state={},cur='button',scene='normal',outTab='css';
Object.keys(COMP).forEach(function(k){var c=COMP[k];state[k]={dur:c.dur,bez:EASE[c.ease].slice(),ease:c.ease,dist:c.dist};});
var $=function(id){return document.getElementById(id);};
var tabs=$('compTabs');Object.keys(COMP).forEach(function(k){var b=document.createElement('button');b.textContent=COMP[k].cn;b.dataset.c=k;b.onclick=function(){cur=k;sync();play();};tabs.appendChild(b);});
var eb=$('eases');Object.keys(EASE).forEach(function(k){var b=document.createElement('button');b.textContent=EASE_CN[k];b.dataset.e=k;b.onclick=function(){var s=state[cur];s.ease=k;s.bez=EASE[k].slice();sync();play();};eb.appendChild(b);});
function bezStr(b){return 'cubic-bezier('+b.join(', ')+')';}
function bz(p1,p2,t){var u=1-t;return 3*u*u*t*p1+3*u*t*t*p2+t*t*t;}
function solve(b,x){var lo=0,hi=1,t=x;for(var i=0;i<30;i++){t=(lo+hi)/2;var bx=bz(b[0],b[2],t);if(bx<x)lo=t;else hi=t;}return bz(b[1],b[3],t);}
function eff(){var s=state[cur],d=s.dur,b=s.bez,c=COMP[cur];
 if(scene==='reduce')return {dur:1,b:b,reduce:true};
 if(scene==='hmi'&&cur!=='loading'&&d>300)return {dur:300,b:b,clamped:true};
 return {dur:d,b:b};}
function frames(d){return Math.max(1,Math.round(d/1000*60));}
function stage(){var st=$('stage'),c=COMP[cur],s=state[cur];var h='<span class="tag">'+c.cn+' · '+(scene==='normal'?'普通':scene==='hmi'?'驾驶中':'减弱动效')+'</span>';
 if(cur==='button')h+='<button class="p-btn" id="pv">确认</button>';
 if(cur==='toggle')h+='<button class="p-tg" id="pv" aria-label="示例开关"><i></i></button>';
 if(cur==='toast')h+='<div class="p-toast" id="pv">已保存到草稿</div>';
 if(cur==='loading')h+=(scene==='normal'?'<div class="p-spin" id="pv"></div>':'<div style="text-align:center;font-size:13px"><div class="p-bar" id="pv"><b></b></div><div style="margin-top:6px">加载中 60%</div></div>');
 if(cur==='modal')h+='<div class="p-modal" id="pv"><b>删除这个组件？</b><br>删除后可在 30 天内恢复。</div>';
 st.innerHTML=h;var pv=$('pv');if(cur==='button'||cur==='toggle')pv.onclick=function(){play();};}
var on=false,anim=null,raf=null;
function play(){stage();var pv=$('pv'),s=state[cur],e=eff(),ease=bezStr(e.b),o={duration:e.dur,easing:ease,fill:'forwards'};
 if(e.reduce&&cur!=='loading'&&cur!=='toggle'){o.easing='linear';}
 if(cur==='button'){var sc=1-s.dist*0.0025;anim=pv.animate([{transform:'scale(1)'},{transform:'scale('+sc+')',offset:.5},{transform:'scale(1)'}],Object.assign({},o,{duration:e.dur*2}));}
 if(cur==='toggle'){on=!on;var k=pv.querySelector('i');pv.classList.toggle('on',on);var a=on?0:s.dist+8,bb=on?s.dist+8:0;anim=k.animate([{transform:'translateX('+a+'px)'},{transform:'translateX('+bb+'px)'}],o);}
 if(cur==='toast'){anim=pv.animate(e.reduce?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY('+s.dist+'px)'},{opacity:1,transform:'none'}],o);}
 if(cur==='modal'){var m=1-s.dist*0.0025;anim=pv.animate(e.reduce?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'scale('+m+')'},{opacity:1,transform:'none'}],o);}
 if(cur==='loading'){if(scene==='normal')anim=pv.animate([{transform:'rotate(0)'},{transform:'rotate(360deg)'}],{duration:e.dur,easing:ease,iterations:Infinity});else anim=null;}
 playhead(e.dur);}
function playhead(d){cancelAnimationFrame(raf);var ph=document.querySelector('#sheet .ph');if(!ph)return;var t0=performance.now(),W=SW;
 function f(now){var p=Math.min(1,(now-t0)/d);ph.setAttribute('transform','translate('+(PL+p*W)+',0)');if(p<1)raf=requestAnimationFrame(f);}raf=requestAnimationFrame(f);}
var PL=44,SW=520;
function sheet(){var s=state[cur],e=eff(),n=frames(e.dur),W=SW,H=150,top=16,b=e.b;
 var g='<svg viewBox="0 0 '+(PL+W+16)+' 250" role="img" aria-label="60fps 摄影表：'+n+' 帧"><rect x="0" y="0" width="100%" height="250" fill="#f7ecd0"/>';
 for(var i=0;i<=n;i++){var x=PL+W*i/n;g+='<line x1="'+x+'" y1="'+top+'" x2="'+x+'" y2="'+(top+H)+'" stroke="#111" stroke-opacity="'+(i%6===0?.45:.13)+'"/>';
  if(n<=40||i%Math.ceil(n/20)===0)g+='<text x="'+x+'" y="'+(top+H+14)+'" font-size="9" text-anchor="middle" font-family="monospace" fill="#4a4031">'+i+'</text>';}
 g+='<line x1="'+PL+'" y1="'+(top+H)+'" x2="'+(PL+W)+'" y2="'+(top+H)+'" stroke="#111" stroke-width="2"/><line x1="'+PL+'" y1="'+top+'" x2="'+PL+'" y2="'+(top+H)+'" stroke="#111" stroke-width="2"/>';
 g+='<text x="'+(PL-6)+'" y="'+(top+8)+'" font-size="10" text-anchor="end" font-family="monospace">100%</text><text x="'+(PL-6)+'" y="'+(top+H)+'" font-size="10" text-anchor="end" font-family="monospace">0</text>';
 var pts=[];for(var k=0;k<=80;k++){var xx=k/80;pts.push((PL+W*xx).toFixed(1)+','+(top+H-H*solve(b,xx)).toFixed(1));}
 g+='<polyline points="'+pts.join(' ')+'" fill="none" stroke="#111" stroke-width="2.5"/>';
 var y2=top+H+44;g+='<text x="4" y="'+(y2+4)+'" font-size="10" font-family="monospace">间距</text><line x1="'+PL+'" y1="'+y2+'" x2="'+(PL+W)+'" y2="'+y2+'" stroke="#111" stroke-width="1.5"/>';
 for(i=0;i<=n;i++){var p=solve(b,i/n),xp=PL+W*p;g+='<line x1="'+xp.toFixed(1)+'" y1="'+(y2-9)+'" x2="'+xp.toFixed(1)+'" y2="'+(y2+9)+'" stroke="#b00d27" stroke-width="2"/>';
  g+='<circle cx="'+(PL+W*i/n).toFixed(1)+'" cy="'+(top+H-H*p).toFixed(1)+'" r="2.6" fill="#b00d27"/>';}
 g+='<text x="'+(PL+W)+'" y="'+(y2+28)+'" font-size="13" text-anchor="end" fill="#b00d27" font-family="Kaiti SC,STKaiti,KaiTi,serif">'+e.dur+'ms ＝ '+n+' 帧 @60fps · 红刻度越密＝越慢</text>';
 g+='<g class="ph" transform="translate('+PL+',0)"><line x1="0" y1="'+top+'" x2="0" y2="'+(y2+10)+'" stroke="#b00d27" stroke-width="1.5" stroke-dasharray="3 3"/></g></svg>';
 $('sheet').innerHTML=g;}
function warns(){var s=state[cur],e=eff(),L=[],over=s.bez[1]>1||s.bez[3]>1||s.bez[1]<0||s.bez[3]<0;
 if(cur!=='loading'&&s.dur<80)L.push(['mid','时长 '+s.dur+'ms 低于 80ms，过渡几乎看不出来，可以直接切换状态。']);
 if(cur!=='loading'&&s.dur>500)L.push(['mid','时长 '+s.dur+'ms 超过 500ms，用户会觉得在等界面（建议值）。']);
 if(scene==='hmi'){if(cur==='loading')L.push(['bad','驾驶中不要用循环动画：它会持续拉走视线。已换成静态进度条和文字。依据：NHTSA 2013，单次视线离开 ≤2 秒。']);
  else if(e.clamped)L.push(['bad','驾驶中反馈上限 300ms（建议值），当前 '+s.dur+'ms，预览已截断为 300ms。']);
  else L.push(['ok','时长 '+s.dur+'ms，在驾驶中 300ms 上限之内（建议值）。']);
  if(over)L.push(['bad','回弹曲线会延长视觉停留，驾驶中建议改用「标准」或「进入」。']);}
 if(scene==='reduce'){L.push(['ok','减弱动效：位移和缩放取消，过渡改为 1ms 或仅透明度变化'+(cur==='loading'?'；加载改为静态进度。':'。')]);}
 if(scene==='normal'&&!L.length)L.push(['ok','参数在常用范围内。上线前切到「驾驶中」和「减弱动效」再看一遍。']);
 $('warn').innerHTML=L.map(function(x){return '<li class="'+x[0]+'">'+x[1]+'</li>';}).join('');}
function cssOf(k){var s=state[k],c=COMP[k],b=bezStr(s.bez),d=s.dur+'ms';
 var m={button:'.c-btn{transition:transform var(--m-dur) var(--m-ease)}\n.c-btn:active{transform:scale('+c.fmt(s.dist)+')}',
 toggle:'.c-toggle .knob{transition:transform var(--m-dur) var(--m-ease)}\n.c-toggle[aria-checked="true"] .knob{transform:translateX('+(s.dist+8)+'px)}',
 toast:'.c-toast{transition:transform var(--m-dur) var(--m-ease),opacity var(--m-dur) var(--m-ease)}\n.c-toast[data-state="hidden"]{opacity:0;transform:translateY('+s.dist+'px)}',
 loading:'@keyframes c-spin{to{transform:rotate(360deg)}}\n.c-spinner{animation:c-spin var(--m-dur) var(--m-ease) infinite}',
 modal:'.c-modal{transition:transform var(--m-dur) var(--m-ease),opacity var(--m-dur) var(--m-ease)}\n.c-modal[data-state="closed"]{opacity:0;transform:scale('+c.fmt(s.dist)+')}'}[k];
 var sel={button:'.c-btn',toggle:'.c-toggle .knob',toast:'.c-toast',loading:'.c-spinner',modal:'.c-modal'}[k];
 return '/* '+c.cn+' · 由试验台生成 */\n'+sel+'{--m-dur:'+d+';--m-ease:'+b+'}\n'+m+'\n@media (prefers-reduced-motion:reduce){\n  '+sel+'{--m-dur:1ms'+(k==='loading'?';animation:none':'')+'}\n}\n/* 驾驶中（HMI）：'+(k==='loading'?'不用循环动画，改静态进度':'--m-dur 不超过 300ms（建议值）')+' */';}
function lottieOf(k){var s=state[k],n=frames(s.dur),b=s.bez,kf;
 var sv={button:[[100,100],[100-s.dist*0.25,100-s.dist*0.25]],toggle:[[0,0],[s.dist+8,0]],toast:[[0,s.dist],[0,0]],loading:[[0],[360]],modal:[[100-s.dist*0.25,100-s.dist*0.25],[100,100]]}[k];
 var prop={button:'s',toggle:'p',toast:'p',loading:'r',modal:'s'}[k];
 kf=[{t:0,s:sv[0],o:{x:[b[0]],y:[b[1]]},i:{x:[b[2]],y:[b[3]]}},{t:n,s:sv[1]}];
 var obj={v:'5.7.0',fr:60,ip:0,op:n,w:200,h:200,nm:'mm-'+k,layers:[{ty:4,nm:k,ip:0,op:n,st:0,ks:{}}]};
 obj.layers[0].ks[prop]={a:1,k:kf};
 return '// '+COMP[k].cn+'：'+s.dur+'ms → '+n+' 帧 @60fps；o/i 由 cubic-bezier 换算\n'+JSON.stringify(obj,null,2);}
function tokenOf(k){var s=state[k],o={motion:{}};o.motion[k]={duration:{'$type':'duration','$value':{value:s.dur,unit:'ms'}},easing:{'$type':'cubicBezier','$value':s.bez},distance:{'$type':'number','$value':s.dist}};return JSON.stringify(o,null,2);}
function specRow(k){var s=state[k],c=COMP[k];return '| '+c.cn+' | '+c.trig+' | '+c.prop+' | '+s.dur+'ms | '+bezStr(s.bez)+' | '+(k==='loading'?'360°':c.fmt(s.dist))+' | '+frames(s.dur)+' | '+(k==='loading'?'静态进度':'1ms / 仅透明度')+' | '+(k==='loading'?'禁用循环':(s.dur>300?'截断到 300ms':'保持'))+' |';}
function specAll(){return '| 组件 | 触发 | 属性 | 时长 | 缓动 | 位移/缩放 | 帧@60 | 减弱动效 | 驾驶中 |\n|---|---|---|---|---|---|---|---|---|\n'+Object.keys(COMP).map(specRow).join('\n');}
function out(){var t={css:cssOf(cur),lottie:lottieOf(cur),token:tokenOf(cur),spec:specAll()}[outTab];$('code').textContent=t;}
function sync(){var s=state[cur],c=COMP[cur];
 tabs.querySelectorAll('button').forEach(function(b){b.className=b.dataset.c===cur?'on':'';});
 eb.querySelectorAll('button').forEach(function(b){b.className=b.dataset.e===s.ease?'on':'';});
 $('dur').value=s.dur;$('durV').textContent=s.dur+'ms · '+frames(s.dur)+'帧';$('dist').value=s.dist;$('dist').disabled=cur==='loading';
 $('distV').textContent=c.dl+' '+c.fmt(s.dist);['b1','b2','b3','b4'].forEach(function(id,i){$(id).value=s.bez[i];});
 sheet();warns();out();}
$('dur').oninput=function(){state[cur].dur=+this.value;sync();};$('dur').onchange=play;
$('dist').oninput=function(){state[cur].dist=+this.value;sync();};$('dist').onchange=play;
['b1','b2','b3','b4'].forEach(function(id,i){$(id).onchange=function(){var v=parseFloat(this.value);if(isNaN(v))return;if(i%2===0)v=Math.min(1,Math.max(0,v));state[cur].bez[i]=v;state[cur].ease='自定义';sync();play();};});
$('scene').querySelectorAll('button').forEach(function(b){b.onclick=function(){scene=b.dataset.s;$('scene').querySelectorAll('button').forEach(function(x){x.className=x===b?'on':'';});sync();play();};});
$('outTabs').querySelectorAll('button').forEach(function(b){b.onclick=function(){outTab=b.dataset.o;$('outTabs').querySelectorAll('button').forEach(function(x){x.className=x===b?'on':'';});out();};});
$('play').onclick=play;
$('copy').onclick=function(){var t=$('code').textContent,btn=this;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){btn.textContent='已复制';},function(){var r=document.createRange();r.selectNodeContents($('code'));var se=getSelection();se.removeAllRanges();se.addRange(r);btn.textContent='已选中，按 Ctrl+C';}).then(function(){setTimeout(function(){btn.textContent='复制';},1500);});};
$('dl').onclick=function(){var F=String.fromCharCode(96,96,96);var md='# 微动效规范（试验台导出）\n\n'+specAll()+'\n\n约束：减弱动效下过渡 1ms 或仅透明度；驾驶中反馈 ≤300ms（建议值）、不用循环动画（NHTSA 2013：单次视线离开 ≤2 秒）。\n\n'+Object.keys(COMP).map(function(k){return '## '+COMP[k].cn+'\n\n'+F+'css\n'+cssOf(k)+'\n'+F+'\n\n'+F+'json\n'+tokenOf(k)+'\n'+F;}).join('\n\n')+'\n';
 var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([md],{type:'text/markdown;charset=utf-8'}));a.download='micro-motion-spec.md';a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},1000);};
sync();setTimeout(play,400);
var PATHS={n:['in','parse','gen','val','gate','out'],t:['in','parse','gen','local','val','gate','out'],r:['in','parse','gen','val','gate','regen','val','gate','out']};
var NOTE={n:'正常执行：读组件清单和动效意图 → 起草状态表 → 远程模型给出时长和缓动初稿 → 写入 token 后用 Playwright 对账、检查减弱动效 → 设计师复核 → 输出 CSS、Lottie 和 Figma 变量。',
 t:'模型超时：远程模型没响应时切到本地模型继续起草；token 编译和对账是脚本，不依赖模型，结果不受影响。',
 r:'人工退回：设计师觉得开关太慢，只重做开关这一个组件，其余组件保留（退回机制同方向 06 的 LangGraph interrupt 实测）。'};
var svg=document.querySelector('.branch-svg'),bc='n',timer=null;
function lit(b,upto){var p=PATHS[b],n=upto==null?p.length:upto;
 svg.querySelectorAll('.e').forEach(function(e){e.setAttribute('class',e.getAttribute('class').replace(/ lit-\w/g,''));});
 svg.querySelectorAll('.nd').forEach(function(g){g.setAttribute('class','nd');});
 for(var i=0;i<n;i++){var g=svg.querySelector('.nd[data-n="'+p[i]+'"]');if(g)g.setAttribute('class','nd lit'+((p[i]==='local'||p[i]==='regen')?' warn':'')+(i===n-1&&upto!=null?' cur':''));
  if(i>0){var e=svg.querySelector('.e[data-a="'+p[i-1]+'"][data-b="'+p[i]+'"]');if(e)e.setAttribute('class',e.getAttribute('class')+' lit-'+b);}}
 $('branchNote').textContent=NOTE[b];}
document.querySelectorAll('#branch .tabs button[data-b]').forEach(function(btn){btn.onclick=function(){clearInterval(timer);bc=btn.getAttribute('data-b');document.querySelectorAll('#branch .tabs button[data-b]').forEach(function(x){x.className=x===btn?'on':'';});lit(bc);};});
$('stepBtn').onclick=function(){clearInterval(timer);var k=1;lit(bc,k);timer=setInterval(function(){k++;if(k>PATHS[bc].length){clearInterval(timer);lit(bc);return;}lit(bc,k);},700);};
lit('n');
})();
