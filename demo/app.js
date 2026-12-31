import {rooms,tasks} from './tasks.js?v=tasks-1';
const main=document.querySelector('.showcase'), canvas=main.querySelector('#scene');
const modal=document.querySelector('#modal');
const setting=main.querySelector('#setting'), hint=main.querySelector('#hint');
const guide=main.querySelector('#guide span');
const roomNames=['Kitchen','Living room','Workshop','Factory'];
const prompts={room:'Change background',robot:'Change robot',task:'Switch task'};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const instruction=matchMedia('(pointer: coarse)').matches
  ?'Tap the object to switch tasks, or tap the robot or background':guide.textContent;
let desired={robots:tasks.map(()=>0),room:0,task:0}, shown=null;
let stage, previous=0, clock=0, version=0, playing=!reduced;
let visible=false, frame=0, started=false;

const hero=main.closest('.hero');
const overview=hero.parentElement;
const desktop=matchMedia('(min-width:881px) and (min-height:580px) and (prefers-reduced-motion:no-preference)');
const steps=['robot','room','task'];
const directions=['Scroll to switch robots','Scroll to change the background','Scroll to switch tasks','Scroll to watch the project video'];
let span=0,step=0,target=0,requested=0,loading=false;
let readyAt=0,warmAt=0;

// Scroll offsets are relative to the visitor's choices. Reversing the tour
// removes only the automatic changes, including after a click mid-tour.
function variation(index){
  const changes=steps.slice(0,index);
  const taskIndex=(desired.task+Number(changes.includes('task')))%tasks.length;
  const task=tasks[taskIndex];
  const robot=(desired.robots[taskIndex]+Number(changes.includes('robot')))%task.variants.length;
  const room=(desired.room+Number(changes.includes('room')))%rooms.length;
  const clip=task.variants[robot];
  const begin=clip.offset||0;
  return {taskIndex,task,clip,room,begin,end:begin+(clip.frames-1)/task.hz};
}
function showGuide(){
  const expanded=hero.classList.contains('expanded');
  const action=!expanded?'Scroll to explore':step===0&&shown?.task.object==='fridge'?'Scroll to switch hands':directions[step];
  guide.textContent=span?action+' · Click the object, robot or background':instruction;
}
function followScroll(){
  const y=window.scrollY;
  const expanded=hero.classList.contains('expanded');
  if(y>32||y<8)hero.classList.toggle('expanded',y>32);
  hint.classList.remove('visible');
  if(!span)return;
  if(expanded!==hero.classList.contains('expanded')){
    if(!expanded){
      readyAt=performance.now()+750; // Let the pan to the front view finish.
      warmAt=performance.now()+150;
    }
    if(!loading)showGuide();
  }
  // Native scroll distance, not wheel event count, controls the sequence.
  // A small deadband avoids flickering at trackpad direction changes.
  const interval=span/(steps.length+1);
  while(target<steps.length && y>=(target+1)*interval)target++;
  while(target>0 && y<target*interval-32)target--;
  if(y<8 && requested!==0)change(null,0);
  else if(requested!==step && (requested-step)*(target-step)<=0){
    // Supersede an in-flight selection when the visitor reverses before
    // its assets arrive. The stage ignores the earlier request's result.
    change(null,step);
  }
}
function measureTour(){
  span=desktop.matches && overview.classList.contains('scene-tour')
    ?overview.offsetHeight-hero.offsetHeight:0;
  if(!span){
    target=0;
    if(requested!==0)change(null,0);
  }
  followScroll();
  if(!loading)showGuide();
}
function advanceTour(stamp){
  if(!span||loading||(!warmAt && step===target)||window.scrollY>span+innerHeight*.25)return;
  if(warmAt && stamp>=warmAt){
    warmAt=0;
    if(step===0 && window.scrollY>32 && !navigator.connection?.saveData){
      stage.preload(variation(1)).catch(()=>{}); // A failed preload is retried by select.
    }
  }
  if(target!==step && stamp>=readyAt)change(null,step+Math.sign(target-step));
}
if(window.DecompressionStream && window.WebGL2RenderingContext)overview.classList.add('scene-tour');
new ResizeObserver(measureTour).observe(overview);
desktop.addEventListener('change',measureTour);
window.addEventListener('scroll',followScroll,{passive:true});
measureTour();

function hover(key,e){
  hint.classList.toggle('visible',Boolean(key));
  if(!key)return;
  hint.textContent=key==='task'&&shown?'Next: '+tasks[(shown.taskIndex+1)%tasks.length].title:
    key==='robot'&&shown?.task.object==='fridge'?'Change hand':prompts[key];
  const rect=main.getBoundingClientRect();
  const x=Math.min(rect.width-hint.offsetWidth-12,e.clientX-rect.left+18);
  hint.style.transform='translate('+x+'px,'+Math.max(12,e.clientY-rect.top-32)+'px)';
}
function align(t,from,to){
  if(!from||from.task!==to.task||t<to.begin||t>=to.end)return to.task.start;
  if(!to.clip.release||t<=11.4||t>=24.7||from.clip===to.clip)return t;
  const anchor=t<from.clip.release?11.4:24.7;
  return anchor+(t-anchor)*(to.clip.release-anchor)/(from.clip.release-anchor);
}
async function change(key,index=step){
  const prior={...desired,robots:[...desired.robots]};
  if(key){
    if(key==='robot'){
      const {taskIndex,task}=variation(index);
      desired.robots[taskIndex]=(desired.robots[taskIndex]+1)%task.variants.length;
    }else desired[key]=(desired[key]+1)%(key==='room'?rooms.length:tasks.length);
    hover('');
  }
  const id=++version, next=variation(index);
  requested=index;
  loading=true;
  const timer=setTimeout(()=>{
    if(id!==version)return;
    main.classList.add('loading');
    guide.textContent='Loading 3D scene…';
  },300);
  try{
    if(!await stage.select(next)||id!==version)return;
    clock=align(clock,shown,next);
    if(shown)readyAt=performance.now()+(key?850:480);
    step=index;
    shown=next;
    setting.textContent=[shown.task.title,shown.clip.label,roomNames[shown.room]].join(' · ');
    stage.render(clock);
    showGuide();
    if(!key&&step===2&&target>=step&&!navigator.connection?.saveData){
      stage.preload(variation(3)).catch(()=>{});
    }
    if(key)main.classList.add('interacted');
    main.classList.add('ready');
    update();
  }catch(error){
    if(id!==version)return;
    console.warn('3D scene unavailable',error);
    if(shown){
      desired=prior;
      requested=target=step;
      guide.textContent='Variation unavailable. Select an object to try again.';
    }else{
      overview.classList.remove('scene-tour');
      canvas.removeAttribute('tabindex');
    }
  }finally{
    clearTimeout(timer);
    if(id===version){
      loading=false;
      main.classList.remove('loading');
    }
  }
}
function loop(stamp){
  advanceTour(stamp);
  if(playing&&previous){
    clock+=Math.min((stamp-previous)/1000,.25);
    if(clock>=shown.end)clock=shown.begin+(clock-shown.end);
  }
  stage.render(clock);
  previous=stamp;
  frame=requestAnimationFrame(loop);
}
async function start(){
  started=true;
  try{
    if(!window.DecompressionStream||!window.WebGL2RenderingContext)throw Error('WebGL 2 or gzip decoding unavailable');
    const {createStage}=await import('./stage.js?v=tasks-1');
    stage=createStage(canvas,change,hover,main.querySelector('#transition'),reduced);
    await change();
  }catch(error){
    overview.classList.remove('scene-tour');
    console.warn('Showing static preview',error);
    canvas.removeAttribute('tabindex');
  }
}
function update(){
  cancelAnimationFrame(frame);
  previous=0;
  if(!visible||document.hidden||modal.open)return;
  if(!started)start();
  else if(shown)frame=requestAnimationFrame(loop);
}
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  update();
},{rootMargin:'-60px 0px 0px'}).observe(canvas);
new MutationObserver(update).observe(modal,{attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',update);

canvas.addEventListener('keydown',e=>{
  if(!shown||e.metaKey||e.ctrlKey||e.altKey)return;
  const key={KeyB:'room',KeyR:'robot',KeyP:'task'}[e.code];
  if(key&&!e.repeat)change(key);
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)playing=!playing}
  if(e.code==='KeyC'&&!e.repeat)stage.toggleClose();
  if(e.code==='Escape')stage.reset();
  if(e.code==='Home'){e.preventDefault();clock=shown.begin}
  if(e.code==='ArrowRight'||e.code==='ArrowLeft'){
    e.preventDefault();
    playing=false;
    clock=Math.max(shown.begin,Math.min(shown.end,clock+(e.code==='ArrowRight'?1:-1)*.2));
  }
});
