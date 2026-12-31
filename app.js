"use strict";
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const icons={
 expand:'<path d="M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 up:'<path d="M5 19 19 5M6 5h13v13"/>',
 cam:'<rect x="2" y="6" width="14" height="12" rx="3"/><path d="m16 10 6-3v10l-6-3"/>',
 arrow:'<path d="M2 12h19m-8-8 8 8-8 8"/>',
 adjust:'<path d="M3 6h5m6 0h7M3 17h11m6 0h1"/><circle cx="11" cy="6" r="3"/><circle cx="17" cy="17" r="3"/>',
 lock:'<rect x="4" y="10" rx="2" width="16" height="12"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 15v2"/>',
 cursor:'<path d="m3 3 7 18 3-8 8-3Z"/><path d="m14 14 6 6"/>',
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
const state={touch:0,explore:0,task:0,layout:1};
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
 ['milk','Sharpa Wave','3.76','0.0','56.3','131.1','60.8','Side Drift → Edge-Aligned Pinch','Without guidance, fingers drift across the flat side and slip during lift; tactile guidance aligns the finger pads around the carton edges for a stable pinch.',[['none','x'],['x','ok'],['x','ok']]],
 ['bin','XHand1','7.20','0.8','67.8','104.2','53.8','Offset Rim Contact → Tight Handle Fit','Tactile guidance tightens all three fingers onto the handle rim with a cleaner grasp posture, reducing contact offsets from 26–36 mm to 5–19 mm.',[['x','ok'],['x','ok'],['x','ok']]],
 ['cuc','DexH13','4.09','21.6','76.9','153.9','61.5','Hovering Fingers → Opposing Pinch','Without guidance, three fingers hover off the object with only thumb contact; tactile guidance closes all fingers into a natural opposing pinch.',[['x','ok'],['none','ok'],['none','ok']]],
 ['jug','WUJI','5.72','3.7','24.9','100.1','51.1','Outer-Wall Press → Handle Hook Grasp','Without guidance, fingers press awkwardly against the outer wall; tactile guidance routes the fingertips into the handle opening for a secure hook grasp.',[['x','ok'],['x','ok'],['x','none']]]
];
function touchLabels(){return ['Milk carton','Storage bin','Cucumber','Detergent jug']}
const statusBadge={
 ok:'<span class="cbadge ok" aria-label="Matched within 20 mm"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5 6.6 11.6 12.6 4.8"/></svg></span>',
 x:'<span class="cbadge bad" aria-label="Beyond 20 mm"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5"/></svg></span>',
 none:'<span class="cbadge none" aria-label="No contact"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4.5 8h7"/></svg></span>'
};
function contactDetails(){
 const i=state.touch;
 const [id,hand,sec,rec0,rec1,pos0,pos1,tag,message,fingers]=tests[i];
 const title=touchLabels()[i]+' · '+hand;
 const manoFig='<figure>'+photo('mano-'+id+'.jpg',title+' · MANO reference · '+sec+' s')+'<figcaption class="ref"><span>MANO reference</span></figcaption></figure>';
 const figs=manoFig+['Without guidance','With guidance'].map((label,j)=>'<figure>'+photo(id+(j+1)+'.jpg',title+' · '+label+' · '+sec+' s')+'<figcaption class="'+(j?'on':'off')+'"><span>'+label+'</span></figcaption></figure>').join('');
 const fingerNames=['Thumb','Index','Middle'];
 const rows=fingers.map(([off,on],k)=>'<tr><th>'+fingerNames[k]+'</th><td>'+statusBadge[off]+'</td><td>'+statusBadge[on]+'</td></tr>').join('');
 return '<div class="compare">'+figs+'<div class="annotation"><span class="eyebrow">Replay frame · '+sec+' s</span><h3>'+title+'</h3><p class="posture-tag">'+tag+'</p><p>'+message+'</p><table class="finger-table" aria-label="Per-finger contact status within 20 mm"><thead><tr><th>Finger</th><th class="off">Off</th><th class="on">On</th></tr></thead><tbody>'+rows+'</tbody></table><dl class="compare-metrics"><div><dt>Recall ≤ 20 mm</dt><dd>'+rec0+'% → '+rec1+'%</dd></div><div><dt>Peak pos. error</dt><dd>'+pos0+' → '+pos1+' mm</dd></div></dl></div></div><div class="legend"><span><b class="dot"></b>Within 20 mm</span><span><b class="dot red"></b>Beyond 20 mm</span><span class="legend-sep"></span><span>'+statusBadge.ok+' ≤ 20 mm</span><span>'+statusBadge.x+' &gt; 20 mm</span><span>'+statusBadge.none+' No contact</span></div>';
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
 // Highlight the same robot across all four measures.
 const pairs=$$('.pair');
 function highlight(id){
  pairs.forEach(el=>el.classList.toggle('muted',id!=null && el.dataset.hand!==id));
 }
 pairs.forEach(el=>{
  el.onmouseenter=el.onfocus=()=>highlight(el.dataset.hand);
  el.onmouseleave=el.onblur=()=>highlight();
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
 '<strong>End-Effector Generalization</strong> — Examples of dexterous hands and parallel grippers supported by the retargeting pipeline.',
 '<strong>Robot Embodiment Generalization</strong> — Each robot adapts its upper-body motion to the verified grasp.',
 null,
 '<strong>Visual Environment Generalization</strong> — The same hand and robot are shown across different rooms and layouts.'
 ];
 const cls=i===0?'six-grid':(i===1?'six-grid robots-grid':'');
 $('#examples').innerHTML='<div class="examples-grid '+cls+'">'+frames.join('')+'</div><p class="caption">'+desc[i]+'</p>';
}
function cameras(){return ['Head','External view','Left wrist','Right wrist']}
const cases={
 milk:'With touch, the index and middle fingers reach the carton’s edges within 20 mm of their target locations. The thumb still falls outside that range.',
 bin:'Without guidance, the fingers miss their targets by 26–36 mm. With touch, all three fingertips settle along the handle rim, just 5–19 mm from their targets.',
 cuc:'With guidance off, only the thumb touches the cucumber. With touch, the fingers close around it and all three target fingers come within 20 mm of their reference locations.',
 jug:'The fingertips initially press against the outside wall. With touch, the thumb and index finger match their targets at the handle. The middle finger makes no contact.'
};
function contact(){
 const [id,hand,sec]=tests[state.touch];
 const fingers=tests[state.touch].at(-1);
 const title=touchLabels()[state.touch];
 const cards=['Guidance off','Guidance on'].map((label,j)=>{
  const count=fingers.filter(pair=>pair[j]==='ok').length;
  return `<button class="pic" aria-haspopup="dialog" aria-label="Enlarge ${title}, ${label}, ${count} of 3 fingers matched">
   <span class="stamp"><s></s>${label}</span><img src="assets/${id}${j+1}.jpg" width="468" height="378" alt="${title} · ${label}">
   <span class="matched"><strong>${count} / 3</strong> target fingers matched</span></button>`;
 });
 $('#contact').innerHTML=`<div class="tactile"><div class="duo">${cards.join('')}
  <div class="keys"><span><s class="mint"></s>Within 20 mm</span><span><s class="red"></s>Beyond 20 mm</span>
  <button aria-haspopup="dialog">${icon('expand')} Enlarge</button></div>
  </div><div class="case"><div class="time">${hand} <em> / </em> ${sec} s</div>
  <h3>Where the fingers land</h3><p>${cases[id]}</p><div class="inline">
  ${id==='milk'?`<button class="link" id="lift">Watch the lift ${icon('play')}</button><small>0.5× speed</small>`:
  `<button class="link" id="inspect">See contact details ${icon('up')}</button>`}</div></div></div>`;
 const details=()=>openModal(title+' · Finger contacts',contactDetails(),'contact-modal');
 $$('#contact .duo button,#inspect').forEach(btn=>btn.onclick=details);
 if($('#lift'))$('#lift').onclick=()=>{
  openModal('Milk carton · Sharpa Wave · 0.5× speed',
   '<video muted autoplay loop controls playsinline src="media/grasp.mp4"></video><div class="lift-labels"><b>Guidance off</b><b>Guidance on</b></div>','lift-modal');
 };
}

function fourViews(){
 const names=cameras();
 openModal('Pick and place · Frame 120 · 4.00 s',
  '<div class="views-grid">'+[888,887,886,885].map((n,i)=>frame(n,names[i])).join('')+'</div><button class="video-link" id="jump">Inspect joint angles at 4.00 s</button>','views-modal');
 $('#jump').onclick=()=>{modal.close();seekFrame(120);$('#streams').scrollIntoView({block:'center'})};
}
function seekFrame(i){
 const player=reels.get($('#streams'));
 player.seek(Math.max(0,Math.min(i,jointDegrees.length-1))/30);
}
const keyframes=[65,96,120,194];
function sample(){
 const labels=['Approach','Grasp','Transfer','Release'];
 $('.phase').innerHTML=keyframes.map((n,i)=>
  `<button style="left:${n/(jointDegrees.length-1)*100}%" title="Frame ${n} · ${(n/30).toFixed(2)} s">${labels[i]}</button>`).join('');
 $$('.phase button').forEach((btn,i)=>btn.onclick=()=>seekFrame(keyframes[i]));
 const plot=$('.waveform');
 function seek(e){
  const box=plot.getBoundingClientRect();
  seekFrame(Math.round((e.clientX-box.left)/box.width*(jointDegrees.length-1)));
 }
 plot.onpointerdown=e=>{if(e.button===0){plot.setPointerCapture(e.pointerId);seek(e)}};
 plot.onpointermove=e=>{if(plot.hasPointerCapture(e.pointerId))seek(e)};
}
function render(){
 tabs('#touchTabs','touch',touchLabels(),contact);
 metrics();
 tabs('#exploreTabs','explore',['Hands','Robots','Layouts','Scenes'],examples);
 renderMedia();
 sample();
 $$('.story button[aria-controls]').forEach(btn=>{
  const pane=document.getElementById(btn.getAttribute('aria-controls'));
  btn.onclick=()=>{
   pane.hidden=!pane.hidden;
   btn.setAttribute('aria-expanded',String(!pane.hidden));
   if(!pane.hidden && pane.getBoundingClientRect().top>innerHeight*.68)btn.scrollIntoView({block:'start'});
  };
 });
 $('[data-view="four"]').onclick=fourViews;
 $$('.paper-figure').forEach(figure=>{
  figure.querySelectorAll('button').forEach(btn=>btn.onclick=()=>showDiagram(figure));
 });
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
// Keep the original header order while following the sections in reading order.
const links=$$('main section').map(section=>$('nav a[href="#'+section.id+'"]')).filter(Boolean);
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
document.addEventListener('click',event=>{
 const img=event.target.closest('.photo')?.querySelector('img');
 if(img&&modal.open){
  const body=$('#modal-body');
  const detail=document.createElement('button');
  detail.className='image-detail';
  detail.innerHTML='<img class="full-image" src="'+img.getAttribute('src')+'" alt="'+img.alt+'">Return to comparison';
  const content=Array.from(body.childNodes);
  body.replaceChildren(detail);
  detail.focus();
  detail.onclick=()=>{body.replaceChildren(...content);img.closest('button').focus()};
  return;
 }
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
let visible=!('IntersectionObserver' in window), resume=matchMedia('(prefers-reduced-motion: no-preference)').matches;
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
 if(!w||!h)return;
 const extent=Math.min(w*.39,810);
 for(let row=0;row<41;row++){
  const b=row/40;
  ctx.beginPath();
  for(let x=0;x<=extent;x+=6.3){
   const p=x/extent,a=p*5.4+1.1;
   const y=h-80+Math.sin(a+b*1.8)*65+Math.sin(p*2.5+1.5*b-1)*42+(b-.5)*(188+58*Math.cos(p*5-1))+p*71;
   const r=(1.43-.33*Math.sin(a+3*b))*(1-.83*p);
   ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,2*Math.PI)
  }
  const gradient=ctx.createLinearGradient(0,0,extent,0);
  const col=b<.52?'41,131,251':'106,93,250';
  const opacity=.2+.30*Math.sin(b*Math.PI);
  gradient.addColorStop(0,'rgba('+col+','+opacity+')');gradient.addColorStop(.54,'rgba('+col+','+opacity*.55+')');gradient.addColorStop(1,'rgba('+col+',0)');
  ctx.fillStyle=gradient;ctx.fill()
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
   <input type="range" value="0" min="0" max="1" step="0.001"><output aria-live="off"></output><button class="expand-film" aria-label="Enlarge all views">${icon("expand")}</button></div>`;
  const video=root.querySelector('video');
  const toggle=root.querySelector('.toggle');
  const range=root.querySelector('input');
  const output=root.querySelector('output');
  const sourceVid=root.id==='variations'?$('#source-video'):null;
  const isSample=root.id==='streams';
  player={video,output,range,playing:autoMotion.matches,visible:false,clip:null};
  reels.set(root,player);
  root.querySelector('.expand-film').onclick=()=>{
   const title=sourceVid?'Fruit sorting · All twelve views':video.getAttribute('aria-label');
   zoomClip(video,title,0,1,1);
  };
  if(sourceVid)$('#matrix-controls').append(root.querySelector('.transport'));
  const syncSource=(force=false)=>{
   if(!sourceVid)return;
   if(sourceVid.readyState>=1 && (force || Math.abs(sourceVid.currentTime-video.currentTime)>0.08)){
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
   const last=jointDegrees.length-1;
   const frame=Math.min(last,Math.floor(time*30+0.0001));
   range.value=isSample?frame/last:time/(video.duration||1);
   range.style.setProperty('--fill',range.value*100+'%');
   output.value=time.toFixed(2)+' / '+(video.duration||0).toFixed(2)+' s';
   if(isSample)markFrame(frame);
   if(sourceVid && !video.paused)syncSource();
  };
  player.label=()=>{
   toggle.innerHTML=video.paused?icon('play'):'<span aria-hidden="true">Ⅱ</span>';
   toggle.setAttribute('aria-label',video.paused?'Play':'Pause');
   range.setAttribute('aria-label','Seek video');
  };
  if(sourceVid)sourceVid.onloadedmetadata=()=>syncSource(true);
  video.onplay=video.onpause=player.label;
  video.onloadedmetadata=video.onseeked=()=>sync();
  if(!video.requestVideoFrameCallback)video.ontimeupdate=()=>sync();
  if(video.requestVideoFrameCallback){
   function followFrame(now,frame){
    sync(frame.mediaTime);
    video.requestVideoFrameCallback(followFrame);
   }
   video.requestVideoFrameCallback(followFrame);
  }
  toggle.onclick=()=>{player.playing=video.paused;player.update()};
  player.seek=time=>{
   player.playing=false;
   video.pause();
   if(sourceVid)sourceVid.pause();
   video.currentTime=time;
   syncSource(true);
   sync();
  };
  if(isSample)range.step='any';
  range.oninput=()=>{
   const fraction=Number(range.value);
   if(isSample)seekFrame(Math.round(fraction*(jointDegrees.length-1)));
   else if(video.duration)player.seek(fraction*video.duration);
  };
  range.onkeydown=e=>{
   if(!isSample||!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();
   seekFrame(Math.round(range.value*(jointDegrees.length-1))+(e.key==='ArrowLeft'?-1:1));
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
  player.output.value='0.00 s';
  player.range.style.setProperty('--fill','0%');
  player.range.value=0;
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
 const player=reels.get(video.closest('.reel'));
 openModal(label,`<div class="crop" style="aspect-ratio:${aspect};max-width:${aspect*65}dvh">
  <video muted loop playsinline src="media/${video.closest('.reel').dataset.clip}.mp4" style="width:${100*cols}%;left:-${100*(i%cols)}%;top:-${100*Math.floor(i/cols)}%"></video>
 </div><button class="video-link zoom-toggle"></button>`,'detail-film');
 const large=$('.crop video');
 large.currentTime=start;
 if(player.playing)large.play().catch(()=>{});
 const btn=$('.zoom-toggle');
 large.onplay=large.onpause=()=>btn.textContent=large.paused?'Play':'Pause';
 large.onpause();
 btn.onclick=()=>large.paused?large.play():large.pause();
 cleanup=()=>{
  if(large.readyState){
   video.currentTime=large.currentTime;
   if(video.closest('#variations'))$('#source-video').currentTime=large.currentTime;
  }
  large.pause();
 };
}
function updateReels(){reels.forEach(player=>player.update())}
document.addEventListener('visibilitychange',updateReels);
new MutationObserver(updateReels).observe(modal,{attributes:true,attributeFilter:['open']});
$('#source').onclick=()=>{
 const src=$('#source-video');
 const start=src?src.currentTime:0;
 openModal('Fruit sorting · Human demonstration',
  '<video controls loop muted playsinline poster="media/fruit-source.jpg" src="media/fruit-source.mp4"></video>','film');
 const large=$('#modal video');
 if(large){
  large.currentTime=start;
  if(reels.get($('#variations')).playing)large.play().catch(()=>{});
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
 const phase=keyframes.reduce((selected,n,j)=>i>=n?j:selected,-1);
 $$('.phase button').forEach((btn,j)=>btn.classList.toggle('selected',phase===j));
 $('#streams input').setAttribute('aria-valuetext','Frame '+i+', '+(i/30).toFixed(2)+' seconds');
 $('#cursor').setAttribute('transform','translate('+i*4+' 0)');
 $$('.traces b').forEach((el,k)=>el.textContent=jointDegrees[i][k].toFixed(1)+'°');
}
function renderMedia(){
 const gridLabels=$$('.row b').flatMap(room=>$$('.col b').map(item=>
  [item.querySelector("span").textContent,item.querySelector("small").textContent,room.textContent].join(' · ')));
 reel($('#variations'),gridLabels,4,3);
 const stages=['Human demonstration','Physics simulation','Open-loop hardware replay'];
 reel($('#capclip'),stages,3);
 reel($('#streams'),[cameras()[0],cameras()[2],cameras()[3]],3);
 anglePlot();
 reel($('#fridge-replay'),['Simulation','Physical robot'],2);
 reel($('#blocks-replay'),['Kinematic replay','Physical robot'],2);
 tabs('#taskTabs','task',['Insert a test tube','Open a fridge','Pour dish soap'],()=>{
  const root=$('#tasks');
  root.dataset.clip=['tube-glove','fridge','pour'][state.task];
  reel(root,stages,3);
 });
}
// Native anchors handle the visible film and diagrams. Reveal nested content for deep links.
function revealTarget(){
 const id=location.hash.slice(1);
 if(id==='full-abstract'){
  const details=$('#full-abstract');
  details.open=true;
  details.scrollIntoView({block:'start'});
  return;
 }
 if(!['by-hand','evaluation','schema','setups'].includes(id))return;
 const target=document.getElementById(id);
 const pane=id==='evaluation'?$('#by-hand'):target;
 pane.hidden=false;
 $('.story button[aria-controls="'+pane.id+'"]').setAttribute('aria-expanded','true');
 if(id==='evaluation')target.open=true;
 target.scrollIntoView({block:'start'});
}
render();
drawWaves();
window.addEventListener('hashchange',revealTarget);
revealTarget();
