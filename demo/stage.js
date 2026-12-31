import {rooms} from './tasks.js?v=tasks-1';
import * as T from './vendor/three.module.min.js';

const V=T.Vector3, PI=Math.PI;
const clamp=T.MathUtils.clamp;
const cache=new Map();
function asset(name,frames) {
  if (!cache.has(name)) cache.set(name,load(name,frames).catch(e=>{cache.delete(name); throw e}));
  return cache.get(name);
}
const url=name=>new URL('assets/'+name,import.meta.url).href;
async function bytes(name){
  const response=await fetch(url(name+'.bin'));
  if(!response.ok)throw Error('Cannot load '+name);
  return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
// Lossless frame deltas of Float32 bit patterns, grouped by channel and byte.
function unpackTrack(buffer,count){
  const data=new Uint8Array(buffer), values=new Uint32Array(buffer.byteLength/4);
  const stride=values.length/count;
  if(!Number.isInteger(stride/7))throw Error('Invalid replay length');
  for(let k=0;k<stride;k++){
    let bits=0;
    for(let frame=0,i=k*4*count;frame<count;frame++,i++){
      const delta=data[i]|data[i+count]<<8|data[i+count*2]<<16|data[i+count*3]<<24;
      bits=(bits+delta)>>>0;
      values[frame*stride+k]=bits;
    }
  }
  return new Float32Array(values.buffer);
}
async function load(name,frames) {
  if(name.endsWith('.track'))return unpackTrack(await bytes(name),frames);
  if(name.endsWith('.mesh'))return unpack(await bytes(name));
  const tex=await new T.TextureLoader().loadAsync(url(name));
  tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}
function unpack(buffer){
  const length=new DataView(buffer).getUint32(0,true);
  const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,length)));
  let offset=length+4;
  const read=(C,n)=>{const v=new C(buffer,offset,n); offset+=v.byteLength;return v};
  const group=new T.Group();
  for(const [j,name,n,count,rgb] of meta){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(read(Float32Array,n*3),3));
    geo.setAttribute('normal',new T.BufferAttribute(read(Int16Array,n*3),3,true));
    if(!rgb)geo.setAttribute('uv',new T.BufferAttribute(read(Float32Array,n*2),2));
    if(n>=65536)offset=(offset+3)&~3; geo.setIndex(new T.BufferAttribute(read(n>=65536?Uint32Array:Uint16Array,count),1));
    offset=(offset+3)&~3;
    const color=!rgb?new T.Color(1,1,1):new T.Color(...rgb.map(x=>Math.max(.026,Math.pow(x,1.86))));
    const dark=color.r+color.g+color.b<.65;
    const mat=new T.MeshStandardMaterial({color,metalness:!rgb?.025:dark?.25:.12,roughness:dark?.4:.52,side:T.DoubleSide});
    const mesh=new T.Mesh(geo,mat);
    mesh.name=name;mesh.userData.id=j;
    mesh.castShadow=mesh.receiveShadow=true;
    group.add(mesh);
  }
  return group;
}
export function createStage(canvas,onClick,hover,overlay,reduced){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const world=new T.Scene(), camera=new T.PerspectiveCamera(34,1,.012,30);
  camera.up.set(0,0,1);
  const ambient=new T.HemisphereLight(0xf0f7ff,0xffede0,1.88);
  ambient.position.set(0,0,1);
  const sun=new T.DirectionalLight(0xfff6ea,1.84);
  sun.position.set(-1.6,1.9,3.4);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-.99,right:.99,bottom:-.95,top:1.08,near:1,far:7});
  sun.shadow.mapSize.set(1536,1536);
  sun.shadow.bias=-.00014;sun.shadow.normalBias=.0008;
  const rim=new T.DirectionalLight(0xd6ecff,1.7);rim.position.set(1.5,-2,1);
  world.add(ambient,sun,rim);
  // Inner wall limits in Blender coordinates, ceiling height and wall facing
  // the table. The capture point was (0, 0, 1.32), 54 cm above the tabletop.
  const bounds={
    kitchen:[-3.29,3.70,-7.15,2.98,3.10,PI/2],
    living:[-3.60,3.70,-6.65,3.00,3.60,0],
    tool:[-6.51,6.41,-5.97,2.57,3.58,0],
    factory:[-6.20,4.75,-6.32,2.495,3.60,-PI/2]
  };
  // Reproject each panorama onto flat walls so their lines share the
  // tabletop's vanishing points as the camera moves off the capture point.
  const center=new V(),size=new V(),eye=new V();
  const room=new T.Mesh(new T.BoxGeometry(),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{panorama:{value:null},size:{value:size},center:{value:center},eye:{value:eye}},
    vertexShader:`
      uniform vec3 size, center, eye;
      varying vec3 ray;
      void main(){
        ray=position*size+center;
        vec3 offset=position*size-clamp(eye-center,-.48*size,.48*size);
        gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*offset,1.);
      }`,
    fragmentShader:`
      uniform sampler2D panorama;
      varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
        vec2 uv=vec2(atan(-d.x,-d.y),2.*asin(d.z))/6.28318530718+.5;
        // Keep the longitude seam out of the mip level calculation.
        vec2 dx=fract(dFdx(uv)+.5)-.5,dy=fract(dFdy(uv)+.5)-.5;
        gl_FragColor=textureGrad(panorama,uv,dx,dy);
        #include <colorspace_fragment>
      }`
  }));
  room.frustumCulled=false;room.renderOrder=-1;
  world.add(room);
  function setRoom(name,panorama){
    const [x0,x1,y0,y1,h,yaw]=bounds[name];
    // Extend the projection below the floor so cabinets and shelves standing
    // in front of a wall stay on one plane all the way down to their feet.
    const floor=-1;
    size.set(x1-x0,y1-y0,h-floor);
    center.set((x0+x1)/2,(y0+y1)/2,(h+floor)/2-1.32);
    room.rotation.z=yaw;
    panorama.wrapS=T.RepeatWrapping;
    room.material.uniforms.panorama.value=panorama;
  }
  const table=new T.Mesh(new T.BoxGeometry(1.62,.96,.04),new T.MeshStandardMaterial({roughness:.59}));
  table.position.set(0,.351,-.021);table.receiveShadow=true;world.add(table);
  const legs=new T.Group();world.add(legs);
  for(const x of [-.738,.738])for(const y of [-.054,.756]){
    const leg=new T.Mesh(new T.BoxGeometry(.046,.046,.74),new T.MeshStandardMaterial({color:0x595b60}));
    leg.position.set(x,y,-.41);legs.add(leg);
  }
  const contact=new T.Mesh(new T.PlaneGeometry(.145,.145),new T.ShaderMaterial({
    vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v; void main(){float r=length(v-.5);gl_FragColor=vec4(.09,.06,.03,.46*(1.-smoothstep(.09,.47,r)));}',
    transparent:true,depthWrite:false
  }));world.add(contact);
  const q=new T.Quaternion(),p=new V(),aim=new V();
  let model,props,track,stride,settings,request=0,drag=null,close=false,zoom=1,dirty=true;
  const viewStyle=getComputedStyle(canvas);
  const angled={az:-.37,el:.253}, front={az:0,el:.16};
  let side=1,az=angled.az,el=angled.el;
  // The layout pan and camera orbit share one easing curve. Blend from the
  // current orbit so reversing scroll or dragging never snaps the camera.
  function followLayout(){
    const next=Number(viewStyle.getPropertyValue('--scene-shift')||1);
    if(next===side)return;
    const returning=next>side;
    const target=returning?angled:front;
    const t=returning?(next-side)/(1-side):(side-next)/side;
    az=T.MathUtils.lerp(az,target.az,t);
    el=T.MathUtils.lerp(el,target.el,t);
    side=next;
    dirty=true;
  }
  let highlighted='',hotTimer,fadePending=false;
  function highlight(key,e){
    hover(key,e);
    clearTimeout(hotTimer);
    if(key)hotTimer=setTimeout(()=>highlight(''),1450);
    if(key===highlighted)return;
    highlighted=key;
    for(const [kind,group] of [['robot',model],['task',props]]){
      if(group)for(const mesh of group.children){
        mesh.material.emissive.setHex(kind!==key?0:kind==='robot'?0x0c2354:0x184fa8);
      }
    }
    dirty=true;
  }
  // Preserve the outgoing frame for a brief dissolve. Keep the timeline running.
  function capture(){
    overlay.getAnimations().forEach(a=>a.cancel());
    overlay.width=canvas.width;overlay.height=canvas.height;
    renderer.render(world,camera);
    overlay.getContext('2d',{alpha:false}).drawImage(canvas,0,0);
    fadePending=true;
  }
  function reset(){
    az=T.MathUtils.lerp(front.az,angled.az,side);
    el=T.MathUtils.lerp(front.el,angled.el,side);
    zoom=1;close=false;dirty=true;
  }
  let framingAspect=1;
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    // Cap the pixel budget on high-density screens. Keep the entire robot
    // inside the visible part of a split layout, even on portrait tablets.
    const ratio=Math.min(window.devicePixelRatio||1,1.7,Math.sqrt(4000000/(w*h)));
    renderer.setDrawingBufferSize(w,h,ratio);
    camera.aspect=w/h;
    framingAspect=camera.aspect*(Number(viewStyle.getPropertyValue('--frame-share'))||1);
    camera.updateProjectionMatrix();dirty=true;
  }
  new ResizeObserver(resize).observe(canvas);
  resize();
  function resources(s){
    const {task,clip}=s;
    return Promise.all([
      asset(clip.model+'.mesh'),asset(clip.track+'.track',clip.frames),asset(task.object+'.mesh'),
      asset(rooms[s.room]+'.webp'),asset('plywood.webp'),...task.textures.map(name=>asset(name))
    ]);
  }
  async function select(s){
    const id=++request;
    const [robot,clip,obj,panorama,wood,...textures]=await resources(s);
    if(id!==request)return false;
    highlight('');
    if(!reduced && settings && (settings.clip!==s.clip||settings.room!==s.room))capture();
    if(model!==robot){if(model)world.remove(model);model=robot;world.add(model)}
    if(props!==obj){
      if(props)world.remove(props);
      props=obj;
      let i=0;
      for(const mesh of props.children){
        if(!mesh.geometry.hasAttribute('uv'))continue;
        const texture=textures[i++];
        texture.wrapS=texture.wrapT=T.RepeatWrapping;
        mesh.material.map=texture;
      }
      world.add(props);
      close=false;zoom=1;
    }
    // See the open door from the handle side. Rotate the complete replay,
    // keeping the table parallel to the wall and the stand off its edge.
    const fridge=s.task.object==='fridge';
    model.rotation.z=props.rotation.z=fridge?-2.39:0;
    legs.position.set(fridge?.68:0,fridge?-.36:s.task.object==='tube'?-.071:0,0);
    table.position.set(legs.position.x,.351+legs.position.y,-.021);
    setRoom(rooms[s.room],panorama);
    wood.wrapS=wood.wrapT=T.RepeatWrapping;wood.repeat.set(1.4,1);
    table.material.map=s.room<2?wood:null;table.material.needsUpdate=true;
    table.material.color.set([0xf4e1ca,0xfff7ed,0xadb8c4,0x929ca6][s.room]);
    table.material.metalness=s.room<2?.015:.38;
    sun.color.set([0xfff5e8,0xfff0db,0xf2f7ff,0xf1f5ff][s.room]);
    track=clip;stride=track.length/s.clip.frames;
    settings={...s};dirty=true;
    return true;
  }
  function pose(m,index,f,g,t){
    const a=f*stride+index*7,b=g*stride+index*7;
    m.position.fromArray(track,a).lerp(p.fromArray(track,b),t);
    m.quaternion.fromArray(track,a+3).slerp(q.fromArray(track,b+3),t);
  }
  let previous=-1;
  function render(seconds){
    followLayout();
    if(!track||(!dirty&&seconds===previous))return;
    if(!dirty&&!reduced&&seconds<previous&&previous>settings.end-.3)capture();
    previous=seconds;dirty=false;
    const {task,clip,begin}=settings;
    const last=clip.frames-1;
    const frame=clamp((seconds-begin)*task.hz,0,last),f=Math.floor(frame),g=Math.min(last,f+1),t=frame-f;
    for(const m of model.children)pose(m,m.userData.id,f,g,t);
    for(const m of props.children)pose(m,stride/7-task.parts+m.userData.id,f,g,t);
    const [body,cap]=props.children;
    contact.position.set(body.position.x,body.position.y,-.0007);
    contact.visible=task.object==='bottle'&&body.position.z<.024;
    const [x,y,z,distance]=clip.view;
    const fridge=task.object==='fridge';
    if(close){
      if(fridge)aim.set(.23,.12,.19);
      else if(task.object==='bottle'){
        aim.copy(body.position).lerp(cap.position,.66);
        aim.z=Math.max(.117,aim.z+.026);
      }else{
        aim.copy(body.position);
        if(task.object==='tube')aim.lerp(props.children.at(-1).position,.42);
        aim.z=Math.max(.09,aim.z);
      }
    }else aim.set(task.object==='bottle'?x*side:x,y,z);
    const radius=(close?(fridge?1.05:.675):distance)*zoom*clamp((close?.72:.78)/framingAspect,1,1.42);
    const phi=el+(close?.115:task.object==='bottle'?0:.105);
    const angle=fridge?az+.22*side:az;
    camera.position.set(Math.sin(angle)*Math.cos(phi),Math.cos(angle)*Math.cos(phi),Math.sin(phi)).multiplyScalar(radius).add(aim);
    camera.lookAt(aim);
    eye.copy(camera.position).applyAxisAngle(camera.up,-room.rotation.z);
    eye.z-=.54;
    renderer.render(world,camera);
    if(fadePending){
      fadePending=false;
      overlay.animate([{opacity:1},{opacity:0}],{duration:245,easing:'ease-out'});
    }
  }
  const ray=new T.Raycaster(),mouse=new T.Vector2();
  const v=new V();
  function pick(e){
    if(!track)return '';
    const rect=canvas.getBoundingClientRect();
    mouse.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2);
    // Give small props a forgiving target even when fingers partly cover them.
    const hit=props.children.some(m=>{
      if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();
      const {center,radius}=m.geometry.boundingSphere;
      if(radius>.12)return false;
      v.copy(center).applyMatrix4(m.matrixWorld);
      const dist=camera.position.distanceTo(v);
      v.project(camera);
      return Math.hypot((mouse.x-v.x)*rect.width*.5,(mouse.y-v.y)*rect.height*.5)<Math.max(18,rect.height*Math.min(.078,radius*1.55)/dist);
    });
    if(hit)return 'task';
    ray.setFromCamera(mouse,camera);
    const first=ray.intersectObjects([model,props,table],true)[0]?.object;
    return first?.parent===props?'task':first?.parent===model?'robot':'room';
  }
  const touches=new Map();
  let pinch=null,queued=null,hoverFrame=0;
  function clearHover(){
    queued=null;
    highlight('');
  }
  function pinchDistance(){
    const [a,b]=touches.values();
    return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    clearHover();
    canvas.setPointerCapture(e.pointerId);
    if(e.pointerType==='touch'){
      touches.set(e.pointerId,e);
      if(touches.size>=2){
        drag=null;
        pinch={zoom,distance:Math.max(1,pinchDistance())};
        return;
      }
    }
    if(e.isPrimary)drag={id:e.pointerId,x:e.clientX,y:e.clientY,az,el,move:false,target:pick(e)};
  };
  canvas.onpointermove=e=>{
    if(touches.has(e.pointerId))touches.set(e.pointerId,e);
    if(pinch&&touches.size>1){
      zoom=clamp(pinch.zoom*pinch.distance/Math.max(1,pinchDistance()),.56,1.54);
      dirty=true;
      return;
    }
    if(!drag){
      if(e.pointerType==='mouse'){
        queued=e;
        if(!hoverFrame)hoverFrame=requestAnimationFrame(()=>{
          hoverFrame=0;
          if(queued)highlight(pick(queued),queued);
        });
      }
      return;
    }
    if(e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)<(e.pointerType==='touch'?9:5)&&!drag.move)return;
    drag.move=true;
    az=drag.az+dx*.006;el=clamp(drag.el+dy*.005,.045,1.16);dirty=true;
    canvas.style.cursor='grabbing';
  };
  function stop(e){
    touches.delete(e.pointerId);
    if(touches.size<2)pinch=null;
    if(drag?.id===e.pointerId)drag=null;
    canvas.style.cursor='pointer';
  }
  canvas.onpointerleave=clearHover;
  canvas.onlostpointercapture=canvas.onpointercancel=stop;
  canvas.onpointerup=e=>{
    const target=drag?.id===e.pointerId&&!drag.move&&drag.target;
    stop(e);
    if(target)onClick(target);
  };
  canvas.onwheel=e=>{if(!e.shiftKey)return;e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.001),.56,1.54);dirty=true};
  return {render,select,preload:resources,reset,toggleClose(){close=!close;zoom=1;dirty=true;return close}};
}
