const main=document.querySelector('.showcase'), canvas=main.querySelector('#scene');
const modal=document.querySelector('#modal');
const setting=main.querySelector('#setting'), hint=main.querySelector('#hint');
const guide=main.querySelector('#guide span');
const labels=['RobotEra L7','PaXini T21','O1','AlphaBot2'];
const hands=['XHand1','DexH13','Sharpa Wave','WUJI 2.3'];
const roomNames=['Kitchen','Living room','Workshop','Factory'];
const placement=['Left · IK preview','','Right · IK preview'];
const prompts={room:'Change background',robot:'Change robot',position:'Move bottle'};
const release=[20.50,20.46,20.15,20.46];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const instruction=matchMedia('(pointer: coarse)').matches
  ?'Tap the robot, bottle or background to change it':guide.textContent;
let desired={robot:0,room:0,position:1}, shown=null;
let options, stage, previous=0, clock=15.6, version=0, playing=!reduced;
let visible=false, frame=0, started=false;

// Separate thresholds keep small scroll reversals from toggling the intro.
const hero=main.closest('.hero');
function followScroll(){
  const y=window.scrollY;
  if(y>32||y<8)hero.classList.toggle('expanded',y>32);
  hint.classList.remove('visible');
}
window.addEventListener('scroll',followScroll,{passive:true});
followScroll();

function hover(key,e){
  hint.classList.toggle('visible',Boolean(key));
  if(!key)return;
  hint.textContent=prompts[key];
  const rect=main.getBoundingClientRect();
  const x=Math.min(rect.width-hint.offsetWidth-12,e.clientX-rect.left+18);
  hint.style.transform='translate('+x+'px,'+Math.max(12,e.clientY-rect.top-32)+'px)';
}
function align(t,from,to){
  if(t<=11.4||t>=24.7||from===to)return t;
  const anchor=t<release[from]?11.4:24.7;
  return anchor+(t-anchor)*(release[to]-anchor)/(release[from]-anchor);
}
async function change(key){
  if(key){
    desired[key]=(desired[key]+1)%options[key].length;
    hover('');
  }
  const id=++version, next={...desired};
  const timer=setTimeout(()=>{
    main.classList.add('loading');
    guide.textContent='Loading 3D scene…';
  },300);
  try{
    if(!await stage.select(next)||id!==version)return;
    if(shown)clock=align(clock,shown.robot,next.robot);
    shown=next;
    setting.textContent=[labels[shown.robot],hands[shown.robot],roomNames[shown.room],placement[shown.position]].filter(Boolean).join(' · ');
    stage.render(clock);
    guide.textContent=instruction;
    if(key)main.classList.add('interacted');
    main.classList.add('ready');
    update();
  }catch(error){
    if(id!==version)return;
    console.warn('3D scene unavailable',error);
    if(shown){
      desired={...shown};
      guide.textContent='Variation unavailable. Select an object to try again.';
    }else{
      canvas.removeAttribute('tabindex');
    }
  }finally{
    clearTimeout(timer);
    if(id===version)main.classList.remove('loading');
  }
}
function loop(stamp){
  if(playing&&previous)clock=(clock+Math.min((stamp-previous)/1000,.25))%30.6;
  stage.render(clock);
  previous=stamp;
  frame=requestAnimationFrame(loop);
}
async function start(){
  started=true;
  try{
    if(!window.DecompressionStream||!window.WebGL2RenderingContext)throw Error('WebGL 2 or gzip decoding unavailable');
    const {createStage,rooms,robots,positions}=await import('./stage.js?v=ep144-2');
    options={robot:robots,room:rooms,position:positions};
    stage=createStage(canvas,change,hover,main.querySelector('#transition'),reduced);
    await change();
  }catch(error){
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
  const key={KeyB:'room',KeyR:'robot',KeyP:'position'}[e.code];
  if(key&&!e.repeat)change(key);
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)playing=!playing}
  if(e.code==='KeyC'&&!e.repeat)stage.toggleClose();
  if(e.code==='Escape')stage.reset();
  if(e.code==='Home'){e.preventDefault();clock=0}
  if(e.code==='ArrowRight'||e.code==='ArrowLeft'){
    e.preventDefault();
    playing=false;
    clock=Math.max(0,Math.min(30.6,clock+(e.code==='ArrowRight'?1:-1)*.2));
  }
});
