import {harvestFX} from './impact.js'
import {sunlight} from './sunlight.js'
import {park} from './tapgol.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {meadow} from './landscape.js'
import stride from './stride.json'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),panel=document.querySelector('aside'),V=T.Vector3,pi=Math.PI,{sin,cos,random:R}=Math,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,u)=>a+(b-a)*u
const renderer=new T.WebGLRenderer({canvas,context:canvas.getContext('webgl2',{antialias:true}),antialias:true}),scene=new T.Scene,cam=new T.PerspectiveCamera(42,1,.03,60)
let level=1,automatic=true,bench=[],highDpr=1.35
function size(){renderer.setPixelRatio(Math.min(devicePixelRatio,[.85,1.09,highDpr][level]));renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
onresize=size;size()
scene.background=new T.Color(0x8cdafa);scene.fog=new T.Fog(0xfffbe4,6,21)
function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>put(p,new T.Group,...a),sphere=new T.SphereGeometry(1,14,10),cube=new T.BoxGeometry(),rod=new T.CylinderGeometry(1,1,1,9)
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let o=put(p,new T.Mesh(g,new T.MeshLambertMaterial({color:c})),x,y,z);o.scale.set(a,b,d);return o}
const oval=(p,...a)=>mesh(p,sphere,...a)
const lawn=group(scene),seoul=group(scene),field=meadow(lawn),city=park(seoul)
const lighting=sunlight(scene,renderer,lawn,seoul)
let urban=new URLSearchParams(location.search).get('map')!=='meadow',direction=1,route=[]
function showMap(){
 lighting.change(urban);highDpr=urban?1.25:1.39;bench=[];if(level===2)size()
 lawn.visible=!urban;seoul.visible=urban
 let area=urban?seoul:lawn;scene.fog=area.fog;scene.background=area.background
 $('map').textContent=urban?'탑골공원 → 초원':'초원 → 탑골공원'
 $('view').hidden=!urban;$('view').textContent=direction===1?'종로 쪽':'팔각정 쪽'
}
showMap()
const small=new T.SphereGeometry(1,6,4)
function quality(l){level=l;field.quality(l);city.quality(l);size();bench=[]}
quality(navigator.deviceMemory<=3?0:1)
$('quality').onclick=()=>{let i=($('quality').selectedIndex||0)+1;i%=4;$('quality').selectedIndex=i;automatic=!i;quality(i?i-1:1);$('quality').textContent='화질 · '+['자동','절전','균형','고화질'][i]}
const motes=put(scene,new T.InstancedMesh(small,new T.MeshBasicMaterial({color:0xfffec5}),55)),speck=new T.Object3D()
let running=false,pending=0,lastRun=-10,ac,analyser,master,voice,muted=false,clips={},files={},events=[]
for(let i of [8,1,2,5,11])files[i]=fetch(i+'.wav').then(r=>r.arrayBuffer()).catch(()=>null)
function wake(){
 if(!ac)try{
 ac=new AudioContext();master=ac.createGain();master.gain.value=.74;analyser=ac.createAnalyser();master.connect(analyser);analyser.connect(ac.destination)
 for(let i in files)files[i].then(b=>b&&ac.decodeAudioData(b)).then(v=>{clips[i]=v;if(+i===pending)say(+i)}).catch(()=>{})
 }catch{return}
 ac.resume().catch(()=>{})
}
function note(name,f,end,dur,vol){
 if(!master||muted)return
 let a=ac.currentTime,s=ac.createOscillator(),g=ac.createGain()
 s.type=name==='pull'?'triangle':'sine';s.frequency.setValueAtTime(f,a);s.frequency.exponentialRampToValueAtTime(end,a+dur)
 g.gain.setValueAtTime(vol,a);g.gain.exponentialRampToValueAtTime(.0001,a+dur);s.connect(g);g.connect(master);s.start();s.stop(a+dur);log(name)
}
function log(n){events.push([n,Math.round(performance.now()),mode]);if(events.length>50)events.shift()}
function silence(){
 pending=0
 if(voice){voice.stop();voice=null}
}
function say(i){
 silence()
 if(!master||muted)return
 if(!clips[i]){pending=i;return}

 voice=ac.createBufferSource();voice.buffer=clips[i];let gain=ac.createGain();gain.gain.value=i===2?.62:.82;voice.connect(gain);gain.connect(master);const source=voice;source.onended=()=>{if(voice===source)voice=null};voice.start(0,i===1?.49:i===8?.265:0);log('voice'+i)
}
$('sound').onclick=()=>{wake();muted=!muted;if(muted)silence();if(master)master.gain.value=muted?0:.74;$('sound').textContent=muted?'×':'♪';note('on',600,920,.12,.2)}
const hero=group(scene),body=group(hero),root=group(scene),sprout=group(root),leaves=group(sprout)
function shadow(p,r){let m=mesh(p,new T.PlaneGeometry(3*r,2.4*r),0x305631,0,.008,0);m.rotation.x=-pi/2;m.material=new T.MeshBasicMaterial({color:0x35522f,map:field.soft,depthWrite:false,transparent:true,opacity:.56});return m}
const shade=shadow(hero,.31);shadow(root,.22)
let cast=shadow(scene,.325);cast.material.opacity=.56
const earShadows=[shadow(scene,.087),shadow(scene,.087)],weedShadow=shadow(scene,.134)
for(let o of [...earShadows,weedShadow]){o.rotation.order='YXZ';o.rotation.y=-1.04;o.scale.y=1.95;o.material.opacity=.46}
shade.material.opacity=.66
let glint=mesh(root,new T.TorusGeometry(.194,.006,5,42),0xfff388,0,.038,0)
glint.rotation.x=-Math.PI/2;glint.material=new T.MeshBasicMaterial({color:0xfff5a6})
for(let i=0;i<7;i++)oval(root,i%2?0x925038:0xba7848,sin(i*2.4)*.133,.032,cos(i*2.4)*.106,.018,.017,.019)
oval(root,0xad723e,0,.012,0,.165,.054,.135)
mesh(sprout,rod,0xedab5f,0,-.11,0,.028,.24,.028)
for(let i=-1;i<=1;i++)oval(sprout,0xf4c17e,.03*i,-.136,0,.015,.093,.014).rotation.z=i*.37
const blade=sphere.clone(),attr=blade.attributes.position,colors=[]
for(let i=0;i<attr.count;i++){
 const y=attr.getY(i),x=attr.getX(i)
 attr.setX(i,x*(1-.33*y*y+.16*y))
 attr.setZ(i,attr.getZ(i)+.32*y*y)
 colors.push(.55+.43*y,.72+.26*y,.72-.22*y)
}
blade.computeVertexNormals()
blade.setAttribute('color',new T.Float32BufferAttribute(colors,3))
for(let j=-2;j<=2;j++){
 let a=j*.54
 let l=mesh(leaves,blade,[0x14ae8c,0x22c568,0x8ff942,0x27cb76,0x0d9874][j+2],sin(a)*.145,cos(a)*.15,j%2*.045,.055,.174,.034);l.rotation.z=-a;l.material.vertexColors=true
 oval(l,0xeaff92,0,-.10,.97,.069,.77,.078)
}
const fx=harvestFX(scene)
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let perfect=false,overThreshold=false
const delay=.065
function crunch(){
 if(!master||muted)return
 const buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*.115),ac.sampleRate),data=buf.getChannelData(0)
 let v=0
 for(let i=0;i<data.length;i++){
  const f=i/data.length
  v=.58*v+.42*(R()*2-1)
  data[i]=v*(1-f)**3*.59
 }
 let src=ac.createBufferSource();src.buffer=buf;src.connect(master);src.start();log('crack')
}
function impact(){
 note('pop',219,1370,.102,.43);note('earth',162,43,.19,.32);crunch()
 if(perfect)note('snap',1600,880,.122,.12)
}
let mode='loading',paused=false,age=0,t=0,force=0,zoom=0,travel=0,dest=new V(),drag=null,model,rig=[],grip=new V(),yaw=0,from=0,lastStep=0,prev=0,over=0
const hint=s=>$('tip').textContent=s
function state(m,s){mode=m;age=0;hint(s);$('bar').hidden=m!=='pull';log(m)}
function grow(first=false){
 root.visible=true;root.position.copy(first?new V(.34,0,.48):hero.position.clone().add(new V(hero.position.x>0?-.69:.69,0,hero.position.z>0?-.46:.39)))
 if(urban){
 for(let j=0;j<24;j++){
 let angle=(j%12)*Math.PI/6+.52+(hero.position.x>0?1.4:0)
 let v=hero.position.clone().add(new V(.74*Math.cos(angle),0,.74*Math.sin(angle)*direction))
 if(first)v.set(.54,0,4+direction*.62)
 let end=v.clone();end.z-=direction*.325
 if((j>=12||v.z*direction>=hero.position.z*direction)&&city.inside(v)&&city.inside(end)&&city.clear(hero.position,end)){root.position.copy(v);break}
 }
 }else root.position.z=clamp(root.position.z,-3.6,3.65)
 state('free','땅을 눌러 이동 · 화살표의 풀을 톡!')
}
$('map').onclick=()=>{if(!model||paused)return;urban=!urban;direction=1;showMap();reset();wake()}
$('view').onclick=()=>{if(!model||paused||mode==='win')return;direction*=-1;showMap();drag=null;route=[];dest.copy(hero.position);yaw=direction===1?0:pi;grow()}
function reset(){route=[];running=false;lastRun=-10;travel=lastStep=0;silence();fx.clear();hero.rotation.y=direction<0?pi:0;drag=null;force=zoom=yaw=0;hero.position.set(-.24,0,urban?4:-.2);dest.copy(hero.position);grow(true);panel.hidden=true;paused=false}
function pause(){if(!model||paused)return;paused=true;panel.hidden=false;drag=null;if(mode==='pull')ready();if(ac)ac.suspend()}
$('pause').onclick=pause;$('resume').onclick=()=>{wake();paused=false;panel.hidden=true};$('reset').onclick=()=>{wake();reset()}
document.onvisibilitychange=()=>{if(document.hidden)pause()}
const ray=new T.Raycaster(),plane=new T.Plane(new V(0,1,0),0)
function approach(){
 let end=root.position.clone();end.z-=direction*.325
 route=urban?city.path(hero.position,end):[end]
 if(!route.length){hint('가까이 이동해 주세요');return}
 dest.copy(route.shift());state('walk','우사기가 달려가요')
}
function ground(e){ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);let v=ray.ray.intersectPlane(plane,new V());route=[]
 if(urban){
 if(!v){dest.copy(hero.position);return}
 v.x=clamp(v.x,-5.8,5.8);v.z=clamp(v.z,-6.45,6.45)
 let delta=v.clone().sub(hero.position);dest.copy(hero.position)
 for(let i=1;i<=40;i++){let next=hero.position.clone().addScaledVector(delta,i/40);if(!city.clear(hero.position,next))break;dest.copy(next)}
 }else if(v)dest.set(clamp(v.x,-3.45,3.45),0,clamp(v.z,-3.95,3.6))}
function project(v){let p=v.clone().project(cam);return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2]}
function ready(){if(pending!==8&&voice?.buffer!==clips[8])silence();force=0;state('ready','잎을 잡고 위로 쭉 ↑ 펼쳐지면 놓기')}
function target(){return project(root.position.clone().add(new V(0,.18,0)))}
canvas.onpointerdown=e=>{
 if(!model||paused||drag||mode==='win')return
 wake();canvas.setPointerCapture(e.pointerId)
 const [x,y]=target(),hit=Math.hypot(x-e.clientX,y-e.clientY)<Math.max(53,innerHeight*(mode==='ready'?.138:.081))
 drag={id:e.pointerId,y:e.clientY}
 if(!hit&&mode==='free'&&Math.hypot(e.clientX-parseFloat($('pin').style.left),e.clientY-parseFloat($('pin').style.top)+12)<38){approach();return}
 if(hit&&mode==='ready'){over=0;overThreshold=false;state('pull','위로 당겨요!');say(2);note('grip',340,160,.12,.16)}
 else if(hit){approach();note('select',460,890,.13,.18)}
 else{ground(e);state('free','화살표의 풀을 톡!');note('move',320,530,.08,.13)}
}
canvas.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 if(mode==='free')ground(e)
 if(mode!=='pull')return
 const old=force;force=clamp((drag.y-e.clientY)/clamp(innerHeight*.1,64,96),0,1.2)
 if(old<=1.1&&force>1.1)over=t
 if(Math.floor(force*8)>Math.floor(old*8))note('pull',166+force*412,224+force*735,.065,.055+.052*force)
 if(force>=.8&&!overThreshold){overThreshold=true;note('taut',690,1160,.066,.1)}
}
canvas.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 if(mode==='pull'){
 canvas.onpointermove(e)
 if(force>=.6){
 perfect=force>=.8&&(force<=1.1||t-over<=.12)
 state('win',perfect?'쏙! 뿌리까지 한 번에!':'뽑았다!')
 silence()
 fx.burst(root.position,perfect,level)
 // Request the pulse in the gesture handler while user activation is live.
 if(!reduce.matches&&navigator.vibrate)navigator.vibrate([0,65,perfect?21:13])
 }else{ready();say(11);hint('조금 더 위로 당겨 봐!')}
 }
 drag=null
}
canvas.onpointercancel=()=>{drag=null;if(mode==='pull')ready()}
let pout,smile,tongue,expression=0,peaks={},samples=[],clock=0
function smooth(x){let u=clamp(x);return u*u*(3-2*u)}
function frame(now){
 requestAnimationFrame(frame)
 const raw=(now-prev)/1000,dt=Math.min(.06,raw);prev=now;if(paused)return
 samples.push(raw);if(samples.length>100)samples.shift()
 t+=dt;let past=age;age+=dt
 if(hero.position.distanceTo(dest)<.009&&route.length){hero.position.copy(dest);dest.copy(route.shift())}
 let delta=dest.clone().sub(hero.position),moving=delta.length()>.009
 if(moving&&!running&&t-lastRun>1.15&&pending!==8&&(!voice||voice.buffer!==clips[8])){
  lastRun=t;log('run');say(8)
 }
 running=moving
 if(moving){
 yaw=Math.atan2(delta.x,delta.z)
 let dist=Math.min(delta.length(),dt*2.35)
 hero.position.addScaledVector(delta.normalize(),dist);travel+=dist*2.3
 if(Math.floor(travel*2)!==lastStep){lastStep=Math.floor(travel*2);note('foot',165+R()*40,48,.09,.126)}
 }else if(mode==='walk'){ready();if(pending!==8&&voice?.buffer!==clips[8])say(5)}
 if(!moving&&urban&&mode==='free')yaw=direction<0?pi:0
 if(mode!=='free'&&!moving)yaw=direction<0?pi:0
 hero.rotation.y+=Math.atan2(sin(yaw-hero.rotation.y),cos(yaw-hero.rotation.y))*(1-Math.exp(-dt*19))
 let win=mode==='win',pull=mode==='pull',close=pull||mode==='ready'||win
 if(win){
 if(past<delay&&age>=delay)impact()
 if(past<.4&&age>=.4)note('land',130,34,.21,.37)
 if(past<1.39&&age>=1.39){say(1);hint('야하!')}
 if(age>3.5){grow();win=false;force=0}
 }
 zoom=mix(zoom,+close,1-Math.exp(-dt*7))
 let release=win?age-delay:-1,hold=pull||win&&release<0
 const kick=win&&release>=0?Math.sin(Math.PI*clamp(release/.215)):0
 let fall=win?smooth(release/.335)*smooth((1.39-age)/.45):0,proud=win?clamp((age-1.24)*4)*clamp((3.15-age)*4):0
 expression=win?smooth(release/.18)*smooth((1.4-age)/.29):0
 pout.visible=expression>.55
 for(let o of [smile,tongue]){
  o.visible=expression<.99
  o.scale.y=1-.98*expression
  o.position.y=.32*expression
  o.position.z=-.065*expression
 }
 const stretch=hold?force*(1.39-.43*force):0
 const effort=hold?force:0,grab=pull||win,load=effort**2
 const tremor=reduce.matches?0:load*sin(t*54)
 const gripY=.119+stretch*.126+tremor*.004
 let cycle=travel%1*10,k=stride[22+Math.floor(cycle)].map((a,j)=>mix(a,stride[23+Math.floor(cycle)][j],cycle%1))
 body.position.y=-.005-.024*load+.083*kick+(moving?.063*Math.abs(k[0]):.005*sin(t*4))+fall*.246+proud*.022
 body.rotation.x=-fall*1.49+(hold?.31-stretch*.29-load*.19+.014*tremor:0)-kick*.19
 shade.position.z=-.58*fall;shade.scale.y=1+fall*.85
 body.position.z=-fall*.15-.068*load-.067*kick
 body.rotation.z=proud*.025*sin(t*10)
 for(let {s,paw,foot,ear,eye,arm,white,rim,pupil,shine} of rig){
 ear.rotation.y=s*.06*sin(t*3.5)+s*effort*.11;ear.rotation.x=(moving?k[2]*.6:sin(5*t+s)*.115+.08*sin(t*2.6+s))-load*.38+.033*tremor+fall*.48+.36*kick+proud*sin(t*14)*.22
 ear.rotation.z=-s*(.065+.055*sin(4*t)+effort*.12)
 foot.rotation.x=moving?k[s===1?1:0]:-fall*.57
 eye.scale.x=.99-.29*expression
 eye.scale.y=effort>.22?.12:!win&&t%3.4<.11?.06:.985-.34*expression
 pupil.visible=expression<.55
 rim.visible=!pupil.visible
 white.visible=rim.visible
 white.scale.set(.051*expression,.051*expression,.014)
 for(let o of shine)o.visible=expression<.55
 eye.rotation.z=effort>.22?s*.32:0
 const hand=grab?new V(s*(.041+.13*fall)+proud*.382,win?.3-.08*fall+.118*proud:gripY,win?.335-.1*proud:.32):new V(.208*s,.224+.015*cos(t*4),.07+(moving?s*k[3]*.14:0))
 if(win&&s<0)hand.x=-.045-.13*fall-proud*.162
 if(hold)hand.copy(body.worldToLocal(root.position.clone().add(new V(direction*s*.042,gripY,.012*direction))))
 if(!hold){hand.y+=kick*.04;hand.x+=s*kick*.089}
 paw.position.copy(hand)
 let sh=new V(.126*s,.233,.04),dir=hand.clone().sub(sh)
 arm.position.lerpVectors(sh,hand,.5);arm.scale.y=dir.length()*.54;arm.quaternion.setFromUnitVectors(new V(0,1,0),dir.normalize())
 }
 if(win&&!hold){
 let p=rig[1].paw.getWorldPosition(new V())
 sprout.position.copy(p.sub(root.position));sprout.rotation.z=-proud*.24*direction
 }else{
 sprout.position.set(0,.054+.132*stretch+.004*tremor,0);sprout.rotation.z=sin(t*3)*.064+.03*tremor
 }
 leaves.scale.set(.67-proud*.325-fall*.22-kick*.195,.63+effort*.14,.68);leaves.rotation.x=effort*.66+fall*1.1+kick*.49
 fx.draw(release,direction)
 let focus=hero.position.clone()
 if(!close)focus.addScaledVector(root.position.clone().sub(focus).clampLength(0,.88),.5)
 let aspect=Math.max(1,.57/cam.aspect)+proud*.16,height=mix(urban?1.04:1.12,1.14,zoom)*aspect,back=mix(urban?3.52:2.66,1.85,zoom)*aspect
 const overhead=win?smooth(release/.51)*smooth((1.48-age)/.56):0
 const baseY=urban?mix(.885,.45,zoom):.45
 const pitch=mix(Math.atan2(height-baseY,back),1.42,overhead)
 const radius=mix(Math.hypot(height-baseY,back),1.93*aspect,overhead)*(reduce.matches?1:1-.042*load+.04*kick)
 const shake=reduce.matches||release<0?0:Math.exp(-13*release)*.016
 const aimY=mix(baseY,.29,overhead),aimZ=focus.z+direction*mix(.025,-.54,overhead)
 cam.position.set(focus.x+direction*(proud*.2-zoom*.33*(1-overhead)),aimY+radius*sin(pitch),aimZ+direction*radius*cos(pitch))
 cam.lookAt(focus.x+direction*proud*.095,aimY,aimZ)
 cam.position.x+=shake*sin(86*release)
 cam.position.y+=shake*cos(75*release)
 cam.updateMatrixWorld()
 let [x,y]=target()
 $('pin').hidden=close
 $('pin').style.left=clamp(x,23,innerWidth-23)+'px';$('pin').style.top=clamp(y-innerHeight*.08+sin(t*5)*5,110,innerHeight-96)+'px'
 if(pull){$('bar').value=force*100;hint(force>=.8&&force<=1.1?'지금 놓기!':force>=.6?'손을 떼면 쏙!':'조금 더 쭉 ↑')}
 for(let i=0;i<55;i++){
  speck.position.set(sin(i*11+t*.15)*4,.25+.9*(1+sin(i*3+t*.54)),4*cos(i*9+t*.09))
  speck.scale.setScalar(.004*(1+sin(i+t*2)));speck.updateMatrix();motes.setMatrixAt(i,speck.matrix)
 }
 motes.instanceMatrix.needsUpdate=true
 if(urban)city.update(cam,t,hero.position);else field.update(cam,t,renderer.shadowMap.needsUpdate)
 glint.visible=!win;glint.scale.setScalar(1+.045*sin(t*5)-.16*effort);glint.material.color.setHex(force>=.8&&pull?0xffca2e:0xfff5a6)
 const shadowHeight=body.position.y+.43*(1-fall)
 cast.position.set(hero.position.x+.86*shadowHeight,.012,hero.position.z-.48*shadowHeight-.58*fall*direction)
 earShadows.forEach((o,i)=>{
  o.position.set(cast.position.x+.32+.1*i,.011,cast.position.z-.25+.145*i)
  o.scale.x=.81+.1*sin(t*4+i);o.visible=fall<.25
 })
 weedShadow.visible=!win
 weedShadow.position.set(root.position.x+.126+.1*effort,.011,root.position.z-.079-.05*effort)
 if((automatic||level===2)&&raw<.2&&raw>0){
  bench.push(raw)
  if(bench.length===32){
   let fps=32/bench.reduce((a,b)=>a+b)
   if(level===2){
    const next=clamp(highDpr*(fps<30?.88:fps>51?1.08:1),1.04,1.8)
    if(next!==highDpr){highDpr=next;size()}
   }else if(fps<34&&level>0)quality(level-1)
   else if(fps>55&&level<1)quality(level+1)
   bench=[]
  }
 }
 lighting.tick(t)
 renderer.render(scene,cam)
 if(analyser){let buf=new Float32Array(256);analyser.getFloatTimeDomainData(buf);let max=buf.reduce((a,v)=>Math.max(a,Math.abs(v)),0);peaks[mode]=Math.max(peaks[mode]||0,max)}
}
new GLTFLoader().load('usagi.glb?v=3',g=>{
 model=g.scene;body.add(model);model.scale.setScalar(.358)
 let nodes={};model.traverse(o=>{nodes[o.userData.name||o.name]=o;if(o.isMesh){o.material.side=T.FrontSide}})
 const head=nodes.Nod,ink=head.children.filter(o=>o.isMesh&&o.material.name.startsWith('Cocoa'))
 model.traverse(o=>{
 if(!o.isMesh)return
 let m=o.material
 if(m.name.startsWith('Glass'))m.emissive.setHex(0x16091a)
 if(m.name.startsWith('Milk'))m.emissive.setHex(0xffffff)
 if(m.name.startsWith('Powder')||m.name.startsWith('Vanilla')){
   m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float velvet=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
      outgoingLight+=vec3(.085,.052,.035)+vec3(.49,.29,.12)*velvet+vec3(.056,.034,.025)*max(0.,-normal.y);
      #include <opaque_fragment>`)
   }
 }
 })
 pout=mesh(head,new T.TubeGeometry(new T.QuadraticBezierCurve3(new V(.01,.305,.705),new V(.069,.258,.678),new V(.01,.219,.665)),8,.012,6),0x28191e,0,0,0)
 smile=group(head);tongue=group(head)
 for(let o of [...ink,nodes.Tongue]){
  if(['Smile','Chin','Round end.024','Round end.025','Tongue'].includes(o.userData.name||o.name)){
   (o===nodes.Tongue?tongue:smile).add(o)
   if(o!==nodes.Tongue)ink.splice(ink.indexOf(o),1)
  }
 }
 if(ink.length){
  let parts=ink.map(o=>{o.updateMatrix();let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);for(let key of Object.keys(g.attributes))if(!['position','normal'].includes(key))g.deleteAttribute(key);head.remove(o);return g})
  head.add(new T.Mesh(mergeGeometries(parts),ink[0].material));parts.forEach(g=>g.dispose())
 }
 for(let s of [-1,1]){
 let node=n=>nodes[n+(s===1?'.001':'')]
 let paw=node('Paw');body.add(paw);paw.scale.set(.048,.049,.05)
 const eye=node('Blink'),rim=oval(eye,0x2e1e21,0,0,.032,.096,.096,.017),white=oval(eye,0xfffdf4,0,0,.05)
 white.material=new T.MeshBasicMaterial({color:0xfffcf2})
 rig.push({s,paw,eye,white,rim,pupil:node('Eye'),shine:[node('Catchlight'),node('Spark')],ear:node('Ear pivot'),foot:node('Foot pivot'),arm:oval(body,0xffe5ac,0,0,0,.038,.1,.038)})
 }
 const loadMs=Math.round(performance.now());reset();clearTimeout(timeout);requestAnimationFrame(frame)
 window.inspectMeadow=()=>({dpr:renderer.getPixelRatio(),urban,direction,hidden:city.hidden(),safe:!urban||city.inside(hero.position),level,automatic,loadMs,age,expression,paused,triangles:renderer.info.render.triangles,peaks,mode,force,target:target(),pos:hero.position.toArray(),sound:ac?.state,gain:master?.gain.value,clips:Object.keys(clips),events,fps:Math.round(samples.length/samples.reduce((a,b)=>a+b,0)),calls:renderer.info.render.calls})
},undefined,fail)
