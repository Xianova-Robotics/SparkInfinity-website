"use strict";
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const icons={
 flowchart:'<rect x="2" y="9" width="6" height="6" rx="1.4"/><rect x="16" y="3" width="6" height="6" rx="1.4"/><rect x="16" y="15" width="6" height="6" rx="1.4"/><path d="M8 12h4m4-6h-4v12h4"/>',
 minus:'<path d="M5 12h14"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',
 globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M3 12h18"/>',
 paper:'<path d="M14 2H5a1 1 0 0 0-1 1v18a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V8zM14 2v6h6M8 12h8M8 16h6"/>',
 play:'<path d="M6 4a1.3 1.3 0 0 1 2-1l13 8a1.24 1.24 0 0 1 0 2L8 21a1.3 1.3 0 0 1-2-1Z" fill="currentColor" stroke="none"/>',
 quote:'<path d="M10 5H4a1 1 0 0 0-1 1v7h5q0 4-4 5M21 5h-6a1 1 0 0 0-1 1v7h5q0 4-4 5M10 5v8q0 5-6 7M21 5v8q0 5-6 7"/>',
 robot:'<rect x="4" y="6.5" width="16" height="13" rx="3.5"/><path d="M12 6V2.5M10.5 2.5h3M1.5 11v4m21-4v4M9 11.5V14m6-2.5V14M10 17h4"/>',
 camera:'<path d="M5 6h2l2-3h6l2 3h2q3 0 3 3v8q0 3-3 3H5q-3 0-3-3V9q0-3 3-3Z"/><circle cx="12" cy="13" r="4"/>',
 cube:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',
 chevron:'<path d="m6 9 6 6 6-6"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16H4q-2 0-2-2V4q0-2 2-2h10q2 0 2 2v1"/>'
};
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>'}
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
let zh=false;
try{zh=localStorage.getItem("spark-language")==="zh"}catch{}
const t=(en,cn)=>zh?cn:en;
const state={touch:0,method:0,explore:0,sample:0};
const bodyNames=['Unitree G1','AGIBOT A3 Ultra','PaXini T21','O1','AlphaBot2','Robotera L7'];
const hands=['XHand1','Sharpa Wave','AG2F120S','WUJI','PaXini DexH13','EG2'];
const imagePath=n=>"assets/"+(typeof n==="number"?n+".jpeg":n);
function photo(n,label,cls='',eager=false){
 return '<button type="button" class="photo '+cls+'" aria-label="'+t('Enlarge ','放大查看 ')+label+'"><img src="'+imagePath(n)+'" loading="'+(eager?'eager':'lazy')+'" alt="'+label+'"><i class="zoom">'+icon("zoom")+'</i></button>'
}
const frame=(n,label,cls='',alt=label)=>'<figure>'+photo(n,alt,cls)+'<figcaption>'+label+'</figcaption></figure>';
function scenes(){
 const [k,l,w]=t(['Kitchen','Living room','Workshop'],['厨房','客厅','工坊']);
 return {897:['AlphaBot2','XHand1',k],896:['PaXini T21','Sharpa Wave',k],895:['O1','Sharpa Wave',k],894:['AlphaBot2','Sharpa Wave',l],893:['PaXini T21','Sharpa Wave',l],892:['O1','XHand1',l],891:['AlphaBot2','AG2F120S',w],890:['PaXini T21','Sharpa Wave',w],889:['O1','XHand1',w]}
}
function tabs(selector,key,labels,update){
 const box=$(selector);
 box.innerHTML=labels.map((s,i)=>'<button type="button" aria-pressed="'+(state[key]===i)+'">'+s+'</button>').join('');
 Array.from(box.children).forEach((el,i)=>el.onclick=()=>{
  state[key]=i;
  Array.from(box.children).forEach(btn=>btn.setAttribute('aria-pressed',btn===el));
  update();
 });
 update();
}
const tests=[
 ['bin','XHand1','7.20',3,'0.8','67.8','104.2','53.8'],
 ['milk','Sharpa Wave','3.76',2,'0.0','56.3','131.1','60.8'],
 ['cuc','DexH13','4.09',3,'21.6','76.9','153.9','61.5'],
 ['jug','WUJI','5.72',2,'3.7','24.9','100.1','51.1']
];
function touchLabels(){return t(['Storage bin','Milk carton','Cucumber','Detergent jug'],['收纳盒','椰奶盒','黄瓜','洗衣液壶'])}
function contact(){
 const i=state.touch;
 const [id,hand,sec,count,rec0,rec1,pos0,pos1]=tests[i];
 const title=touchLabels()[i]+' · '+hand;
 const message=i===0?t('Both hands touch the handle with three fingers. With guidance, distances to the target contacts fall from 26–36 mm to 5–19 mm.','两边都有三根手指接触提手。开启触觉引导后，接触点到各自目标的距离从 26–36 mm 缩小到 5–19 mm。'):t('At this instant, '+count+' fingers reach their targets with guidance. The metrics below cover this example across time.','开启触觉引导后，这一帧有 '+count+' 根手指命中目标。下方指标对应这条样本的时序表现。');
 const figs=[t('Guidance off','关闭触觉引导'),t('Guidance on','开启触觉引导')].map((label,j)=>'<figure>'+photo(id+(j+1)+'.jpg',title+' · '+label+' · '+sec+' s')+'<figcaption class="'+(j?'on':'off')+'"><span>'+label+'</span><strong>'+(j?count:0)+' / 3 '+t('matched','命中')+'</strong></figcaption></figure>').join('');
 $('#contact').innerHTML='<div class="compare">'+figs+'<div class="annotation"><span class="eyebrow">'+t('Replay frame','回放关键帧')+' · '+sec+' s</span><h3>'+title+'</h3><p>'+message+'</p><dl><div><dt>'+t('Same-finger recall · shared replay interval','同指召回率 · 共同回放时段')+'</dt><dd>'+rec0+'% → '+rec1+'%</dd></div><div><dt>'+t('Peak position error · optimization','位置误差峰值 · 物理优化')+'</dt><dd>'+pos0+' → '+pos1+' mm</dd></div></dl></div></div><div class="legend"><span><b class="dot"></b>'+t('Within 20 mm','同指命中 ≤ 20 mm')+'</span><span><b class="dot red"></b>'+t('Beyond 20 mm','偏差 > 20 mm')+'</span><span>'+t('No dot means no contact','无标记表示没有接触')+'</span></div>';
}
function metrics(){
 const data=[
 [t('Object tracking success','物体跟踪成功率'),'58.75%','81.25%',t('During physics optimization','第一阶段物理优化执行')],
 [t('Same-finger recall','同指接触召回率'),'21.9%','42.8%',t('20 mm threshold during shared replay','共同回放时段 · 20 mm 阈值')],
 [t('Mean longest pinch gap','最长连续捏持中断均值'),'768 ms','388 ms',t('49.5% shorter in replay','回放中缩短 49.5%')]
 ];
 $('#metrics').innerHTML=data.map(d=>'<div class="stat"><b>'+d[0]+'</b><div><span>'+d[1]+' →</span>'+d[2]+'</div><p>'+d[3]+'</p></div>').join('');
 const bars=[['XHand1',72.50,91.25],['Sharpa Wave',82.50,96.25],['DexH13',38.75,66.25],['WUJI',41.25,71.25]];
 $('#chart').innerHTML='<div class="legend"><span><b class="dot off"></b>'+t('Guidance off','关闭触觉引导')+'</span><span><b class="dot on"></b>'+t('Guidance on','开启触觉引导')+'</span></div>'+bars.map(([name,a,b])=>'<div class="bars"><b>'+name+'</b><div class="track">'+[a,b].map(val=>'<div class="bar" style="width:'+val+'%"><span>'+val.toFixed(2)+'%</span></div>').join('')+'</div></div>').join('');
}
function method(){
 const steps=[
 [t('Stage 1 · Capture','阶段一 · 采集'),t('Locate each fingertip contact','定位每根手指的接触目标'),t('Align RGB-D video and Ex2 glove readings. Fit a MANO hand model and record where each finger touches the tracked object.','同步 RGB-D 画面与 Ex2 手套读数，拟合 MANO 手模。结合物体的 6D 位姿，记录各指在物体表面的接触位置。'),t('Glove measurements, the fitted hand and contact timing','手套测量、拟合后的手模与接触时序'),[['glove0.webp','Ex2'],['glove2.webp','MANO'],['tactile2.jpg',t('Contact timing','接触时序'),'wide']]],
 [t('Stage 1 · Physics','阶段一 · 物理仿真'),t('Validate each grasp','逐个验证末端的抓法'),t('Solve the motion for each hand or gripper in MuJoCo Warp. Keep trajectories that move the object through physical contact and pass tracking checks.','在 MuJoCo Warp 中为每款灵巧手或夹爪求解轨迹。用接触带动物体，保留通过物体跟踪检查的手物轨迹。'),t('From a human grasp to XHand1, Sharpa Wave and AG2F120S','从人手抓取到 XHand1、Sharpa Wave 和 AG2F120S'),[[ 'ep1.webp','MANO'],['ep5.webp','XHand1'],['ep7.webp','Sharpa Wave'],['ep9.webp','AG2F120S']]],
 [t('Stage 2 · BodyFit','阶段二 · BodyFit'),t('Adapt the upper body','重新求解上身动作'),t('Find reachable layouts in the workspace atlas. Keep the verified hand–object motion fixed while fitting the torso and arms, then check collisions before rendering.','从工作空间图谱筛选可达布局。固定已验收的手物轨迹，优化躯干和双臂动作，检查碰撞后再渲染。'),t('Workspace maps identify reachable positions for different robots.','用工作空间图谱筛选不同机器人的可达位置。'),[['atlas2.jpg',t('Workspace atlas','工作空间图谱'),'solo']]]
 ];
 tabs('#steps','method',steps.map(s=>'<small>'+s[0]+'</small><strong>'+s[1]+'</strong><span>'+s[2]+'</span>'),()=>{
 const s=steps[state.method];
 $('#stepView').innerHTML='<div class="step-art">'+s[4].map(img=>photo(...img)).join('')+'</div><p>'+s[3]+'</p>'
 });
}
function examples(){
 const i=state.explore;
 const data=scenes();
 const frames=i===0?[5,7,9].map((n,j)=>frame('ep'+n+'.webp',hands[j],'cutout')):(i===1?[896,895]:[896,893,890]).map(n=>frame(n,data[n][i===1?0:2],'',data[n].join(' · ')));
 const desc=[
 t('XHand1 and Sharpa Wave use articulated fingers. AG2F120S grips the case between two jaws.','XHand1 与 Sharpa Wave 用多根手指配合抓取，AG2F120S 用两片夹爪夹住文具盒。'),
 t('PaXini T21 and O1 both use Sharpa Wave in the kitchen. Compare the shoulder, elbow and wrist poses in these example layouts.','PaXini T21 和 O1 在厨房中都搭载 Sharpa Wave。对比这两个布局示例中的肩、肘、腕姿态。'),
 t('PaXini T21 with Sharpa Wave in three rooms. The layouts and camera positions also vary across these examples.','PaXini T21 搭载 Sharpa Wave 进入三个房间。示例中的布局和相机位置也有变化。')
 ];
 $('#examples').innerHTML='<div class="examples-grid '+(i===1?'dual':'')+'">'+frames.join('')+'</div><p class="caption">'+desc[i]+'</p>';
}
function catalog(){
 $('#catalog').innerHTML='<div class="catalog-grid">'+hands.map((name,i)=>frame('hand'+(i*2+5)+'.webp',name,'cutout')).join('')+'</div><div class="catalog-grid">'+bodyNames.map((name,i)=>frame(311+i,name)).join('')+'</div>'
}
function phases(){return t(['All views','Approach','Grasp','Transfer','Release'],['同步四视角','接近','抓住','搬运','松开'])}
function cameras(){return t(['Head','Third person','Left wrist','Right wrist'],['头部','第三人称','左腕','右腕'])}
function sample(){
 const i=state.sample;
 const names=cameras();
 const files=i===0?[888,887,886,885]:[886-i*2,885-i*2];
 const labels=i===0?names:[names[0],names[2]];
 $('#views').innerHTML='<div class="views-grid">'+files.map((f,j)=>frame(f,labels[j],'',phases()[i]+' · '+labels[j])).join('')+'</div><p class="caption">'+(i===0?t('Four cameras at the same moment. Select a view to enlarge it.','四路相机拍摄的同一时刻。点击任一画面可放大。'):t('The report shows head and left-wrist keyframes for each phase.','论文为每个阶段提供了头部和左腕两个视角的关键帧。'))+'</p>'
}
const translated=$$('[data-zh]').map(el=>[el,el.textContent]);
const figureAlts=$$('[data-alt-zh]').map(img=>[img,img.alt]);
function render(){
 document.documentElement.lang=zh?'zh-CN':'en';
 document.title=t('SparkInfinity — Visuo-Tactile Robot Data Synthesis','SparkInfinity · 跨本体机器人灵巧操作数据合成');
 translated.forEach(([el,english])=>el.textContent=t(english,el.dataset.zh));
 figureAlts.forEach(([img,english])=>img.alt=t(english,img.dataset.altZh));
 $('#language').setAttribute('aria-label',t('切换中文','Switch to English'));
 $('#menu').setAttribute('aria-label',t('Menu','导航'));
 $('.close').setAttribute('aria-label',t('Close','关闭'));
 $('#project-video video').setAttribute('aria-label',t('SparkInfinity · Project video','SparkInfinity · 项目视频'));
 tabs('#touchTabs','touch',touchLabels(),contact);
 metrics();method();
 tabs('#exploreTabs','explore',t(['Hands','Robots','Scenes'],['换末端','换本体','换场景']),examples);
 catalog();
 tabs('#sampleTabs','sample',phases(),sample);
}
render();
$('#language').onclick=()=>{zh=!zh;try{localStorage.setItem('spark-language',zh?'zh':'en')}catch{}render();drawWaves()};
const menu=$('#menu');
function menuOpen(open){
 $('#main-nav').classList.toggle('open',open);
 menu.setAttribute('aria-expanded',String(open));
 menu.querySelector('i').innerHTML=icon(open?'close':'menu')
}
menu.onclick=()=>menuOpen(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menuOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menuOpen(false)});
const links=$$('nav a');
function activeNav(){
 const active=links.filter(link=>$(link.hash).getBoundingClientRect().top<=window.innerHeight*.33).pop()||links[0];
 links.forEach(link=>{link.classList.toggle('current',link===active);if(link===active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')})
}
window.addEventListener('scroll',activeNav,{passive:true});activeNav();

const modal=$('#modal');
let cleanup=null;
function openModal(title,body,style=''){
 modal.className=style;
 $('#modal-title').textContent=title;
 $('#modal-body').innerHTML=body;
 modal.showModal();
 modal.scrollTop=0;
}
modal.onclose=()=>{if(cleanup)cleanup();cleanup=null;$('#modal-body').replaceChildren()};
$('.close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
function showDiagram(figure){
 const src=figure.querySelector('img');
 const title=figure.querySelector('.diagram-name').textContent;
 const page=figure.dataset.page;
 openModal(title,
  '<div class="diagram-window" tabindex="0" role="region" aria-label="'+title+'"><img draggable="false" src="'+src.getAttribute('src')+'" alt="'+src.alt+'"></div>'+
  '<div class="diagram-toolbar"><div class="diagram-tools">'+
  '<button id="smaller" aria-label="'+t('Zoom out','缩小')+'">'+icon('minus')+'</button>'+
  '<output aria-live="polite"></output>'+
  '<button id="larger" aria-label="'+t('Zoom in','放大')+'">'+icon('plus')+'</button>'+
  '<button id="fit">'+t('Fit view','查看全图')+'</button></div>'+
  '<a href="SparkInfinity.pdf#page='+page+'" target="_blank" rel="noopener">'+t('Paper · p. '+page,'论文第 '+page+' 页')+'</a></div>',
  'diagram-dialog');
 const view=$('.diagram-window'), img=view.querySelector('img');
 const ratio=Number(src.getAttribute('height'))/Number(src.getAttribute('width'));
 let zoom=1,base=0,drag=null,moved=false;
 function resize(factor,point){
  const r=view.getBoundingClientRect(), old=img.getBoundingClientRect();
  const x=point?point.clientX-r.left:r.width/2;
  const y=point?point.clientY-r.top:r.height/2;
  const u=old.width?(x+r.left-old.left)/old.width:.5;
  const v=old.height?(y+r.top-old.top)/old.height:.5;
  base=Math.min(r.width,(r.height-2)/ratio);
  zoom=Math.min(8,Math.max(1,factor));
  const width=base*zoom;
  img.style.setProperty('--view-width',width+'px');
  img.style.setProperty('--offset',Math.max(0,(r.height-width*ratio-2)/2)+'px');
  view.dataset.large=String(zoom>1);
  view.scrollLeft=width*u-x;
  view.scrollTop=width*ratio*v-y;
  $('.diagram-tools output').textContent=Math.round(zoom*100)+'%';
  $('#smaller').disabled=zoom<=1;
  $('#larger').disabled=zoom>=8;
 }
 $('#larger').onclick=()=>resize(zoom*1.5);
 $('#smaller').onclick=()=>resize(zoom/1.5);
 $('#fit').onclick=()=>resize(1);
 img.onpointerdown=e=>{
  moved=false;
  if(zoom<=1||e.pointerType!=='mouse'||e.button!==0)return;
  drag={x:e.clientX,y:e.clientY,left:view.scrollLeft,top:view.scrollTop};
  img.setPointerCapture(e.pointerId);
 };
 img.onpointermove=e=>{
  if(!drag)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.abs(dx)+Math.abs(dy)>3)moved=true;
  if(moved){view.scrollLeft=drag.left-dx;view.scrollTop=drag.top-dy}
 };
 img.onlostpointercapture=img.onpointerup=img.onpointercancel=()=>{drag=null};
 img.onclick=e=>{if(!moved)resize(zoom===1?2:1,e)};
 const onResize=()=>resize(zoom);
 window.addEventListener('resize',onResize);
 cleanup=()=>window.removeEventListener('resize',onResize);
 resize(1);
 if(base<620){resize(Math.ceil(900/base));view.scrollLeft=0;view.scrollTop=0}
}
$$('.paper-figure').forEach(figure=>{
 figure.querySelectorAll('button').forEach(trigger=>trigger.onclick=()=>showDiagram(figure));
});
document.addEventListener('click',event=>{
 const img=event.target.closest('.photo')?.querySelector('img');
 if(img)openModal(img.alt,'<img class="full-image" src="'+img.getAttribute('src')+'" alt="'+img.alt+'">');
});
const bib='@techreport{sparkinfinity2026,\n  title = {SparkInfinity：从人类视触觉演示到跨本体机器人灵巧操作数据的大规模合成},\n  author = {{SparkInfinity Technical Report Team}},\n  institution = {Xianova Robotics and PaXini AI},\n  year = {2026}\n}';
$$('.open-cite').forEach(b=>b.onclick=()=>{
 openModal('BibTeX','<pre>'+bib+'</pre><button id="copy" class="pill blue"><i>'+icon('copy')+'</i><span>'+t('Copy citation','复制引用')+'</span></button>','citing');
 const btn=$('#copy span');
 $('#copy').onclick=async()=>{
 let copied=false;
 try{await navigator.clipboard.writeText(bib);copied=true}catch{
 const range=document.createRange();
 range.selectNodeContents($('#modal-body pre'));
 const sel=window.getSelection();
 sel.removeAllRanges();sel.addRange(range);
 try{copied=document.execCommand('copy')}catch{}
 if(copied)sel.removeAllRanges();
 }
 btn.textContent=copied?t('Copied','已复制'):t('Text selected · Copy manually','已选中文字，请手动复制');
 };
});
// Use the browser's native media controls and both WebVTT tracks.
function connectVideo(root){
 const video=root.querySelector('video');
 const error=root.querySelector('.video-error');
 video.onerror=()=>{error.hidden=false};
 if(video.error)video.onerror();
 return video;
}
const heroFilm=$('#project-video');
const preview=connectVideo(heroFilm);

// Suspend only playback we can resume. A manual pause survives scrolling.
let visible=true, resume=true;
function updatePlayback(){
 const active=(visible&&!document.hidden&&!modal.open)||document.fullscreenElement===preview||document.pictureInPictureElement===preview;
 if(!active){
  if(!preview.paused){resume=true;preview.pause()}
 }else if(resume){
  resume=false;
  preview.play().catch(()=>{}); // A browser may require a manual tap.
 }
}
preview.addEventListener('play',()=>{resume=false;updatePlayback()});
if('IntersectionObserver' in window){
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  updatePlayback();
 },{rootMargin:'-60px 0px 0px 0px'}).observe(preview);
}
document.addEventListener('visibilitychange',updatePlayback);
preview.addEventListener('leavepictureinpicture',updatePlayback);
new MutationObserver(updatePlayback).observe(modal,{attributes:true,attributeFilter:['open']});
updatePlayback();

function playProject(start){
 // Keep the reader's place in the article when opening a later chapter.
 const copy=heroFilm.cloneNode(true);
 const video=copy.querySelector('video');
 for(const attr of ['autoplay','loop','muted'])video.removeAttribute(attr);
 video.preload='metadata';
 copy.querySelector('.video-error').hidden=true;
 openModal(t('SparkInfinity · Project video','SparkInfinity · 项目视频'),copy.innerHTML,'film');
 const clip=connectVideo(modal);
 cleanup=()=>{
  clip.onerror=null;
  clip.pause();
  clip.removeAttribute('src');
  clip.load();
 };
 clip.currentTime=start;
 clip.play().catch(()=>{});
}
$$('[data-video-start]').forEach(btn=>btn.onclick=()=>playProject(Number(btn.dataset.videoStart)));
function drawWaves(){
 const c=$('#waves'),ctx=c.getContext('2d'),w=c.clientWidth,h=c.clientHeight,d=Math.min(window.devicePixelRatio||1,2);
 c.width=w*d;c.height=h*d;ctx.scale(d,d);
 const small=w<690;
 for(let side=0;side<2;side++){
 ctx.save();if(side){ctx.translate(w,0);ctx.scale(-1,1)}
 const extent=small?w*.32:Math.min(w*.39,810);
 const step=small?4.6:6.3;
 const mid=small?152:$('.hero-film').offsetTop-66;
 for(let row=0;row<41;row++){
 const b=row/40;
 ctx.beginPath();
 for(let x=0;x<=extent;x+=step){
 const p=x/extent;
 const f=side?1:-1;
 const a=p*5.4+(side?2.55:1.1);
 const y=mid+(small?.51:1)*(Math.sin(a+b*1.8)*65+Math.sin(p*2.5+1.5*b+f)*42+(b-.5)*(188+58*Math.cos(p*5+f))+p*71-48);
 const r=(1.43-.33*Math.sin(a+3*b))*(1-.83*p)*(small?.69:1);
 ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,2*Math.PI)
 }
 const gradient=ctx.createLinearGradient(0,0,extent,0);
 const col=(side?b>.55:b<.52)?'41,131,251':'106,93,250';
 const opacity=(.2+.30*Math.sin(b*Math.PI))*(small?.58:1);
 gradient.addColorStop(0,'rgba('+col+','+opacity+')');gradient.addColorStop(.54,'rgba('+col+','+opacity*.55+')');gradient.addColorStop(1,'rgba('+col+',0)');
 ctx.fillStyle=gradient;ctx.fill()
 }
 ctx.restore()
 }
}
drawWaves();
new ResizeObserver(drawWaves).observe($('.hero'));
document.fonts.ready.then(drawWaves);

