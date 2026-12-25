"use strict";
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const icons={
 flowchart:'<rect x="2" y="9" width="6" height="6" rx="1.4"/><rect x="16" y="3" width="6" height="6" rx="1.4"/><rect x="16" y="15" width="6" height="6" rx="1.4"/><path d="M8 12h4m4-6h-4v12h4"/>',
 minus:'<path d="M5 12h14"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',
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
const state={touch:1,method:0,explore:0,sample:0,task:0,layout:1};
const bodyNames=['Unitree G1','AGIBOT A3 Ultra','PaXini T21','O1','AlphaBot2','RobotEra L7'];
const hands=['XHand1','Sharpa Wave','AG2F120S','WUJI','PaXini DexH13','EG2'];
const imagePath=n=>"assets/"+(typeof n==="number"?n+".jpeg":n);
function photo(n,label,cls='',eager=false){
 return '<button type="button" class="photo '+cls+'" aria-label="'+'Enlarge '+label+'"><img src="'+imagePath(n)+'" loading="'+(eager?'eager':'lazy')+'" alt="'+label+'"><i class="zoom">'+icon("zoom")+'</i></button>'
}
const frame=(n,label,cls='',alt=label)=>'<figure>'+photo(n,alt,cls)+'<figcaption>'+label+'</figcaption></figure>';
function scenes(){
 const [k,l,w]=['Kitchen','Living room','Workshop'];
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
 ['bin','XHand1','7.20','0.8','67.8','104.2','53.8','Offset Rim Contact → Tight Handle Fit','Tactile guidance tightens all three fingers onto the handle rim with a cleaner grasp posture, reducing contact offsets from 26–36 mm to 5–19 mm.',[['x','ok'],['x','ok'],['x','ok']]],
 ['milk','Sharpa Wave','3.76','0.0','56.3','131.1','60.8','Side Drift → Edge-Aligned Pinch','Without guidance, fingers drift across the flat side and slip during lift; tactile guidance aligns the finger pads around the carton edges for a stable pinch.',[['none','x'],['x','ok'],['x','ok']]],
 ['cuc','DexH13','4.09','21.6','76.9','153.9','61.5','Hovering Fingers → Opposing Pinch','Without guidance, three fingers hover off the object with only thumb contact; tactile guidance closes all fingers into a natural opposing pinch.',[['x','ok'],['none','ok'],['none','ok']]],
 ['jug','WUJI','5.72','3.7','24.9','100.1','51.1','Outer-Wall Press → Handle Hook Grasp','Without guidance, fingers press awkwardly against the outer wall; tactile guidance routes the fingertips into the handle opening for a secure hook grasp.',[['x','ok'],['x','ok'],['x','none']]]
];
function touchLabels(){return ['Storage bin','Milk carton','Cucumber','Detergent jug']}
const statusBadge={
 ok:'<span class="cbadge ok" aria-label="Matched within 20 mm"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5 6.6 11.6 12.6 4.8"/></svg></span>',
 x:'<span class="cbadge bad" aria-label="Beyond 20 mm"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5"/></svg></span>',
 none:'<span class="cbadge none" aria-label="No contact"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4.5 8h7"/></svg></span>'
};
function contact(){
 const i=state.touch;
 const [id,hand,sec,rec0,rec1,pos0,pos1,tag,message,fingers]=tests[i];
 const title=touchLabels()[i]+' · '+hand;
 const manoFig='<figure>'+photo('mano-'+id+'.jpg',title+' · MANO reference · '+sec+' s')+'<figcaption class="ref"><span>MANO reference</span></figcaption></figure>';
 const figs=manoFig+['Without guidance','With guidance'].map((label,j)=>'<figure>'+photo(id+(j+1)+'.jpg',title+' · '+label+' · '+sec+' s')+'<figcaption class="'+(j?'on':'off')+'"><span>'+label+'</span></figcaption></figure>').join('');
 const fingerNames=['Thumb','Index','Middle'];
 const rows=fingers.map(([off,on],k)=>'<tr><th>'+fingerNames[k]+'</th><td>'+statusBadge[off]+'</td><td>'+statusBadge[on]+'</td></tr>').join('');
 $('#contact').innerHTML='<div class="compare">'+figs+'<div class="annotation"><span class="eyebrow">Replay frame · '+sec+' s</span><h3>'+title+'</h3><p class="posture-tag">'+tag+'</p><p>'+message+'</p><table class="finger-table" aria-label="Per-finger contact status within 20 mm"><thead><tr><th>Finger</th><th class="off">Off</th><th class="on">On</th></tr></thead><tbody>'+rows+'</tbody></table><dl class="compare-metrics"><div><dt>Recall ≤ 20 mm</dt><dd>'+rec0+'% → '+rec1+'%</dd></div><div><dt>Peak pos. error</dt><dd>'+pos0+' → '+pos1+' mm</dd></div></dl></div></div><div class="legend"><span><b class="dot"></b>Within 20 mm</span><span><b class="dot red"></b>Beyond 20 mm</span><span class="legend-sep"></span><span>'+statusBadge.ok+' ≤ 20 mm</span><span>'+statusBadge.x+' &gt; 20 mm</span><span>'+statusBadge.none+' No contact</span></div>';
}
// Tables 3–4 give the unrounded tracking labels and the recall values.
// The per-hand longest interruptions are the means displayed in Figure 8.
function metrics(){
 const names=['XHand1','Sharpa Wave','DexH13','WUJI'];
 const series=[
  {title:'Object tracking success ↑',unit:'%',max:100,precision:2,
   summary:['58.75%','81.25%'],change:'+22.5 percentage points',
   pairs:[[72.5,91.25],[82.5,96.25],[38.75,66.25],[41.25,71.25]]},
  {title:'Contact Finger F1 ↑',unit:'',max:100,precision:1,
   summary:['59.5','76.3'],change:'+16.8 · active-finger match vs. human',
   pairs:[[60.0,77.2],[71.4,81.8],[51.7,75.1],[54.8,71.0]]},
  {title:'Same-finger recall at 20 mm ↑',unit:'%',max:100,precision:1,
   summary:['21.9%','42.8%'],change:'+20.9 percentage points',
   pairs:[[17.2,42.9],[33.8,51.0],[17.1,40.7],[19.5,36.6]]},
  {title:'Mean longest pinch gap ↓',unit:' ms',max:1000,precision:0,
   summary:['768 ms','388 ms'],change:'49.5% shorter',
   pairs:[[908,457],[638,393],[804,372],[721,330]]}
 ];
 const labels=['Guidance off','Guidance on'];
 const charts=series.map(({title,unit,max,precision,summary,change,pairs})=>{
  const bars=pairs.map((pair,i)=>{
   const columns=pair.map((v,k)=>{
    const value=v.toFixed(precision);
    return `<span style="height:${v/max*100}%" title="${labels[k]} · ${value}${unit}"><b>${value}</b></span>`;
   });
   return `<div class="pair" data-hand="${i}" tabindex="0" aria-label="${names[i]} · ${pair[0]}${unit} → ${pair[1]}${unit}">${columns.join('')}<small>${names[i]}</small></div>`;
  });
  return `<figure><h3>${title}</h3><strong><span>${summary[0]} → </span>${summary[1]}</strong><p>${change}</p>
    <div class="plot"><span class="axis">${max}${unit}</span>${bars.join('')}<span class="axis">0</span></div></figure>`;
 });
 $('#chart').innerHTML=`<div class="legend"><span><b class="dot off"></b>${labels[0]}</span><span><b class="dot on"></b>${labels[1]}</span></div><div class="plots">${charts.join('')}</div>`;
 // Highlight the same robot across all three measures.
 const pairs=$$('.pair');
 function highlight(id){
  pairs.forEach(el=>el.classList.toggle('muted',id!=null && el.dataset.hand!==id));
 }
 pairs.forEach(el=>{
  el.onmouseenter=el.onfocus=()=>highlight(el.dataset.hand);
  el.onmouseleave=el.onblur=()=>highlight();
 });
}
function method(){
 const steps=[
 ['Phase 1 · Capture','Locate each fingertip contact','Align RGB-D video and Ex2 glove readings. Fit a MANO hand model and record where each finger touches the tracked object.','Synchronized glove kinematics, fitted MANO surface, and per-finger contact timing.',[['glove0.webp','Ex2'],['glove2.webp','MANO'],['tactile2.jpg','Contact timing','wide']]],
 ['Phase 1 · Physics','Validate each grasp','Solve the motion for each hand or gripper in MuJoCo Warp. Keep trajectories that move the object through physical contact and pass tracking checks.','Physics-verified retargeting from a human grasp across dexterous hands and parallel grippers.',[[ 'ep1.webp','MANO'],['ep5.webp','XHand1'],['ep7.webp','Sharpa Wave'],['ep9.webp','AG2F120S']]],
 ['Phase 2 · BodyFit','Adapt the upper body','Find reachable layouts in the workspace atlas. Keep the verified hand–object motion fixed while fitting the torso and arms, then check collisions before rendering.','Robot-specific workspace atlases identify reachable object placements before whole-body fitting.',[['atlas2.jpg','Workspace atlas','solo']]],
 ['Phase 2 · Rendering','Render synchronized views','Freeze accepted robot and object trajectories and render synchronized multi-view RGB streams across diverse visual environments.','Synchronized four-camera rendering (head, external view, and both wrists) aligned to the same joint clock.',[888,887,886,885].map((v,i)=>[v,cameras()[i]])]
 ];
 tabs('#steps','method',steps.map(s=>'<small>'+s[0]+'</small><strong>'+s[1]+'</strong><span>'+s[2]+'</span>'),()=>{
 const s=steps[state.method];
 $('#stepView').innerHTML='<div class="step-art">'+s[4].map(img=>photo(...img)).join('')+'</div><p>'+s[3]+'</p>'
 });
}
// Frame 120 in figure5-multiview-synthesis/layouts.csv, shared table coordinates.
const layouts=[[-0.059996, -0.206393, 144.37], [0.113194, -0.202083, 117.609], [-0.075243, -0.20551, 130.259], [-0.010437, -0.214094, 125.954], [-0.04946, -0.21894, 95.035], [-0.314542, -0.243605, 144.37], [0.19322, -0.125415, 137.43], [0.029176, -0.08988, 142.132], [0.08082, -0.23062, 136.706]];
function placements(){
 const records=scenes();
 // Label offsets keep nearby projected centers independently selectable.
 const labels=[[45,24],[85,49],[29,48],[62,38],[47,87],[12,54],[91,16],[62,12],[77,86]];
 const shapes=layouts.map(([x,y],i)=>{
  const [left,top]=labels[i];
  const cx=(x+.40)*145,cy=(-y-.02)*345;
  return `<g><line x1="${left}%" y1="${top}%" x2="${cx}%" y2="${cy}%"/>
    <circle cx="${cx}%" cy="${cy}%" r="3.4"/></g>`;
 });
 const pins=labels.map(([left,top],i)=>`<button aria-label="${i+1} · ${records[897-i].join(' · ')}" style="left:${left}%;top:${top}%">${i+1}</button>`);
 $('#examples').innerHTML=`<div class="placements">
   <div><div class="tabletop"><svg aria-hidden="true">${shapes.join('')}</svg><span></span>${pins.join('')}</div>
   <p class="caption"><strong>Workspace Generalization</strong> — Object positions, orientations, and operating regions vary across reachable space. Select a numbered placement to inspect the pose at t = 4.00 s.</p></div>
   <div id="pose"></div></div>`;
 const buttons=$$('.tabletop button');
 const guides=$$('.tabletop g');
 function select(i){
  state.layout=i;
  buttons.forEach((el,j)=>{
   el.setAttribute('aria-pressed',i===j);
   guides[j].classList.toggle('selected',i===j);
  });
  const [x,y,angle]=layouts[i];
  Object.assign($('.tabletop span').style,{
   left:((x+.40)*145)+'%',top:((-y-.02)*345)+'%',transform:`translate(-50%,-50%) rotate(${-angle}deg)`
  });
  $('#pose').innerHTML=frame(897-i,(i+1)+' · '+records[897-i].join(' · '));
 }
 buttons.forEach((el,i)=>el.onclick=()=>select(i));
 select(state.layout);
}
function examples(){
 const i=state.explore;
 if(i===2)return placements();
 const data=scenes();
 const frames=i===0
  ? hands.map((name,j)=>frame('hand'+(j*2+5)+'.webp',name,'cutout'))
  : (i===1
    ? bodyNames.map((name,j)=>frame(311+j,name))
    : [896,893,890].map(n=>frame(n,data[n][2],'',data[n].join(' · '))));
 const desc=[
 '<strong>End-Effector Generalization</strong> — Different dexterous hands and parallel grippers execute the same grasp and manipulation task.',
 '<strong>Robot Embodiment Generalization</strong> — Different dual-arm and humanoid robots perform the same manipulation by adapting upper-body kinematics.',
 null,
 '<strong>Visual Environment Generalization</strong> — Rooms, backgrounds, furniture, textures, and lighting vary independently while preserving the verified motion.'
 ];
 const cls=i===0?'six-grid':(i===1?'six-grid robots-grid':'');
 $('#examples').innerHTML='<div class="examples-grid '+cls+'">'+frames.join('')+'</div><p class="caption">'+desc[i]+'</p>';
}
function phases(){return ['Playback','All views','Approach','Grasp','Transfer','Release']}
function cameras(){return ['Head','External view','Left wrist','Right wrist']}
function sample(){
 const i=state.sample-1;
 $('#timeline').hidden=i>=0;
 $('#views').hidden=i<0;
 if(i<0)return;
 const names=cameras();
 const files=i===0?[888,887,886,885]:[886-i*2,885-i*2];
 const labels=i===0?names:[names[0],names[2]];
 const keyframe=[120,65,96,120,194][i];
 const caption=i===0?'All four camera streams—head, external view, and both wrists—rendered synchronously from the same physical state.':'Synchronized head and left-wrist keyframes at each manipulation phase.';
 $('#views').innerHTML=`<div class="views-grid">${files.map((f,j)=>frame(f,labels[j],'',phases()[i+1]+' · '+labels[j])).join('')}</div>
   <p class="caption">${caption}</p>
   <button class="video-link" id="jump">${icon('play')}${'Inspect joint angles at'} ${(keyframe/30).toFixed(2)} s</button>`;
 $('#jump').onclick=()=>{
  const player=reels.get($('#streams'));
  player.playing=false;
  player.video.pause();
  $('#sampleTabs button').click();
  player.visible=true;
  player.update();
  player.video.currentTime=keyframe/30;
  $('#timeline').scrollIntoView({block:'center'});
  $('#streams .toggle').focus({preventScroll:true});
 };
}
function render(){
 tabs('#touchTabs','touch',touchLabels(),contact);
 metrics();method();
 tabs('#exploreTabs','explore',['Hands','Robots','Layouts','Scenes'],examples);
 tabs('#sampleTabs','sample',phases(),sample);
 renderMedia();
}
const menu=$('#menu');
function menuOpen(open){
 $('#main-nav').classList.toggle('open',open);
 menu.setAttribute('aria-expanded',String(open));
 menu.querySelector('i').innerHTML=icon(open?'close':'menu')
}
menu.onclick=()=>menuOpen(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!e.composedPath().includes(menu))menuOpen(false)});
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
  '<button id="smaller" aria-label="'+'Zoom out'+'">'+icon('minus')+'</button>'+
  '<output aria-live="polite"></output>'+
  '<button id="larger" aria-label="'+'Zoom in'+'">'+icon('plus')+'</button>'+
  '<button id="fit">'+'Fit view'+'</button></div>'+
  '<a href="SparkInfinity.pdf#page='+page+'" target="_blank" rel="noopener">'+('Paper · p. '+page)+'</a></div>',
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
const bib='@techreport{sparkinfinity2026,\n  title = {SparkInfinity: Large-Scale Synthesis of Cross-Embodiment Robotic Dexterous Manipulation Data from Human Visuo-Tactile Demonstrations},\n  author = {{SparkInfinity Technical Report Team}},\n  institution = {Xianova Robotics and PaXini AI},\n  year = {2026}\n}';
$$('.open-cite').forEach(b=>b.onclick=()=>{
 openModal('BibTeX','<pre>'+bib+'</pre><button id="copy" class="pill blue"><i>'+icon('copy')+'</i><span>'+'Copy citation'+'</span></button>','citing');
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
 btn.textContent=copied?'Copied':'Text selected · Copy manually';
 };
});
// Use the browser's native media controls and the English WebVTT track.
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
 openModal('SparkInfinity · Project video',copy.innerHTML,'film');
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
new ResizeObserver(drawWaves).observe($('.hero'));
document.fonts.ready.then(drawWaves);


// Each comparison uses a single encoded timeline, including when a panel is enlarged.
const autoMotion=matchMedia('(prefers-reduced-motion: no-preference)');
const reels=new Map();
function reel(root,labels,cols,rows=1){
 const clip=root.dataset.clip;
 let player=reels.get(root);
 if(!player){
  root.innerHTML=`<div class="screen"><video playsinline muted loop preload="none"></video><div class="tiles"></div></div>
   <div class="panel-labels"></div><div class="transport"><button class="toggle"></button>
   <input type="range" value="0" min="0" max="1" step="0.001"><output></output></div>`;
  const video=root.querySelector('video');
  const toggle=root.querySelector('.toggle');
  const range=root.querySelector('input');
  const output=root.querySelector('output');
  const sourceVid=root.id==='variations'?$('#source-video'):null;
  player={video,playing:autoMotion.matches,visible:false,clip:null};
  reels.set(root,player);
  const syncSource=(force=false)=>{
   if(!sourceVid)return;
   if(sourceVid.readyState>=1 && (force || Math.abs(sourceVid.currentTime-video.currentTime)>0.3)){
    const cap=sourceVid.duration||video.currentTime;
    sourceVid.currentTime=Math.min(video.currentTime,cap);
   }
  };
  player.update=()=>{
   const active=player.visible && !modal.open && !document.hidden;
   if(active && !video.src){
    video.preload='auto';
    video.src='media/'+player.clip+'.mp4';
   }
   if(active && sourceVid && !sourceVid.src){
    sourceVid.preload='auto';
    sourceVid.src='media/fruit-source.mp4';
   }
   if(active && player.playing){
    video.play().catch(err=>{if(err.name!=='AbortError')player.playing=false});
    if(sourceVid){syncSource();sourceVid.play().catch(()=>{})}
   }else{
    video.pause();
    if(sourceVid)sourceVid.pause();
   }
  };
  const sync=(time=video.currentTime)=>{
   range.value=time/(video.duration||1);
   output.value=time.toFixed(2)+' s';
   if(root.id==='streams')markFrame(Math.min(jointDegrees.length-1,Math.round(time*30)));
   if(sourceVid && !video.paused)syncSource();
  };
  player.label=()=>{
   toggle.innerHTML=video.paused?icon('play'):'<span aria-hidden="true">Ⅱ</span>';
   toggle.setAttribute('aria-label',video.paused?'Play':'Pause');
   range.setAttribute('aria-label','Seek video');
  };
  if(sourceVid)sourceVid.onloadedmetadata=()=>syncSource(true);
  video.onplay=video.onpause=player.label;
  video.ontimeupdate=video.onloadedmetadata=()=>sync();
  if(root.id==='streams' && video.requestVideoFrameCallback){
   function followFrame(now,frame){
    sync(frame.mediaTime);
    video.requestVideoFrameCallback(followFrame);
   }
   video.requestVideoFrameCallback(followFrame);
  }
  toggle.onclick=()=>{player.playing=video.paused;player.update()};
  range.oninput=()=>{
   player.playing=false;
   video.pause();
   if(sourceVid)sourceVid.pause();
   if(video.duration)video.currentTime=range.value*video.duration;
   syncSource(true);
   sync();
  };
  const observer=new IntersectionObserver(([entry])=>{
   player.visible=entry.isIntersecting;
   player.update();
  },{rootMargin:'-60px 0px 0px'});
  observer.observe(root);
 }
 const {video}=player;
 if(player.clip!==clip){
  player.clip=clip;
  player.playing=autoMotion.matches;
  video.poster='media/'+clip+'.jpg';
  video.removeAttribute('src');
  video.load();
  root.querySelector('output').value='0.00 s';
  root.querySelector('input').value=0;
  player.update();
 }
 player.label();
 root.style.setProperty('--cols',cols);
 root.style.setProperty('--rows',rows);
 video.setAttribute('aria-label',labels.join(' / '));
 root.querySelector('.panel-labels').innerHTML=rows===1?labels.map(l=>'<span>'+l+'</span>').join(''):'';
 const tiles=root.querySelector('.tiles');
 tiles.replaceChildren(...labels.map((label,i)=>{
  const button=document.createElement('button');
  button.setAttribute('aria-label','Enlarge '+label);
  button.setAttribute('aria-haspopup','dialog');
  button.innerHTML=icon('zoom');
  button.onclick=()=>zoomClip(video,label,i,cols,rows);
  return button;
 }));
}
function zoomClip(video,label,i,cols,rows){
 const ratio=video.closest('.screen').getBoundingClientRect();
 const aspect=ratio.width/ratio.height*rows/cols;
 const start=video.currentTime;
 openModal(label,`<div class="crop" style="aspect-ratio:${aspect};max-width:${aspect*65}dvh">
  <video autoplay muted loop playsinline src="media/${video.closest('.reel').dataset.clip}.mp4" style="width:${100*cols}%;left:-${100*(i%cols)}%;top:-${100*Math.floor(i/cols)}%"></video>
 </div><button class="video-link zoom-toggle"></button>`,'detail-film');
 const large=$('.crop video');
 large.currentTime=start;
 const btn=$('.zoom-toggle');
 large.onplay=large.onpause=()=>btn.textContent=large.paused?'Play':'Pause';
 large.onpause();
 btn.onclick=()=>large.paused?large.play():large.pause();
 cleanup=()=>{video.currentTime=large.currentTime;large.pause()};
}
function updateReels(){reels.forEach(player=>player.update())}
document.addEventListener('visibilitychange',updateReels);
new MutationObserver(updateReels).observe(modal,{attributes:true,attributeFilter:['open']});
$('#source').onclick=()=>{
 const src=$('#source-video');
 const start=src?src.currentTime:0;
 openModal('Fruit sorting · Human demonstration',
  '<video controls autoplay loop muted playsinline poster="media/fruit-source.jpg" src="media/fruit-source.mp4"></video>','film');
 const large=$('#modal video');
 if(large){
  large.currentTime=start;
  cleanup=()=>{
   const player=reels.get($('#variations'));
   if(src)src.currentTime=large.currentTime;
   if(player)player.video.currentTime=large.currentTime;
   large.pause();
  };
 }
};

function anglePlot(){
 const labels=['Left arm J4','Thumb MCP','Index MCP'];
 const lines=labels.map((name,k)=>{
  const points=jointDegrees.map((frame,i)=>i*4+','+(111-frame[k])).join(' ');
  return `<polyline points="${points}" stroke="var(--trace${k})" />`;
 });
 $('#angles').innerHTML=`<div class="traces">${labels.map((l,i)=>`<span style="--key:var(--trace${i})">${l} <b></b></span>`).join('')}</div>
 <div class="waveform"><svg viewBox="0 0 864 135" preserveAspectRatio="none" aria-hidden="true">
 <path d="M0 11H864 M0 61H864 M0 111H864" stroke="#dce5f4" />${lines.join('')}
 <line y2="135" stroke="#101a33" id="cursor"/></svg>
 <span>100°</span><span>50°</span><span>0°</span></div>`;
 markFrame(Math.round($('#streams video').currentTime*30));
}
function markFrame(i){
 if(!jointDegrees[i]||!$('#cursor'))return;
 $('#cursor').setAttribute('transform','translate('+i*4+' 0)');
 $$('.traces b').forEach((el,k)=>el.textContent=jointDegrees[i][k].toFixed(1)+'°');
}
function renderMedia(){
 const gridLabels=$$('.rooms span').flatMap(room=>$$('.matrix-head div').map(item=>
  [item.firstChild.textContent,item.lastChild.textContent,room.textContent].join(' · ')));
 reel($('#variations'),gridLabels,4,3);
 reel($('#lift'),['Without tactile guidance','With tactile guidance'],2);
 reel($('#streams'),[cameras()[0],cameras()[2],cameras()[3]],3);
 anglePlot();
 tabs('#taskTabs','task',['Unscrew a cap','Open a fridge','Insert a test tube','Sort fruit'],()=>{
  const root=$('#tasks');
  root.dataset.clip=['cap','fridge','tube','fruit'][state.task];
  reel(root,['Human demonstration','Physics simulation','Hardware replay'],3);
 });
}
render();
drawWaves();
