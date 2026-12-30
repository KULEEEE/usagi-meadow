import {job,begin,left,score,settle,freezeTime,thaw,updateClock} from './shift.js'
import {harvestFX} from './impact.js'
import {sunlight} from './sunlight.js'
import {loadSeoul} from './seoul.js'
import {garden} from './garden.js'
import {bag,store,grant} from './shift.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import stride from './stride.json'
async function boot(){
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),panel=document.querySelector('aside'),V=T.Vector3,pi=Math.PI,{sin,cos,random:R}=Math,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,u)=>a+(b-a)*u
const renderer=new T.WebGLRenderer({canvas,context:canvas.getContext('webgl2',{antialias:false}),antialias:false}),scene=new T.Scene,cam=new T.PerspectiveCamera(42,1,.03,60)
let level=1,automatic=true,bench=[],profile=0,scale=1,stable=0
const desktop=matchMedia('(pointer:fine)').matches
function size(){
 const budget=[desktop?2360000:1050000,1250000,4200000][profile]
 const ratio=Math.min(devicePixelRatio*[1,1,1.22][profile],[1.15,1.45,2][profile],Math.sqrt(budget/(innerWidth*innerHeight)))*scale
 renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight)
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
}
onresize=size;size()
scene.background=new T.Color(0x8cdafa);scene.fog=new T.Fog(0xfffbe4,6,21)
function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>put(p,new T.Group,...a),sphere=new T.SphereGeometry(1,14,10),cube=new T.BoxGeometry(),rod=new T.CylinderGeometry(1,1,1,9)
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let o=put(p,new T.Mesh(g,new T.MeshLambertMaterial({color:c})),x,y,z);o.scale.set(a,b,d);return o}
const oval=(p,...a)=>mesh(p,sphere,...a)
const seoul=group(scene),city=await loadSeoul(seoul)
seoul.fog=new T.FogExp2(0xfff1d9,.048)
seoul.background=new T.Color(0x94dafa)
const field=garden(city)
let activePlant=null,orbit=0,distance=1,angle=0,street=false
const keys=new Set()
onkeydown=e=>keys.add(e.code)
onkeyup=e=>keys.delete(e.code)
onblur=()=>keys.clear()
function loadRoad(){
 if(!city.loaded&&!city.loading)city.street().then(()=>{if(city.loaded)renderer.shadowMap.needsUpdate=true}).catch(()=>hint('거리 로드 실패 · 다시 시도해 주세요'))
}
const lighting=sunlight(scene,renderer,seoul)
scene.fog=seoul.fog
scene.background=seoul.background
let direction=1,route=[]
const small=new T.SphereGeometry(1,6,4)
function quality(l){
 level=l;city.quality(l);size();bench=[]
}
function setProfile(i){
 profile=i;automatic=i===0;stable=0;scale=1
 lighting.ultra(i===2)
 quality(i===2?2:i===1?1:navigator.deviceMemory<=3?0:1)
 $('quality').textContent='화질 · '+['자동','모바일 고화질','PC 울트라'][i]
}
setProfile(0)
$('quality').onclick=()=>setProfile((profile+1)%3)
$('perf').onclick=()=>{$('stats').hidden=!$('stats').hidden;$('perf').textContent='FPS 표시 · '+($('stats').hidden?'끔':'켬')}
function budgetFrame(raw){
 if(raw<=0||raw>.5)return
 bench.push(raw)
 if(bench.length<(bench[0]>.04?16:36))return
 const fps=bench.length/bench.reduce((a,b)=>a+b)
 bench=[]
 if(!$('stats').hidden)$('stats').textContent=Math.round(fps)+' FPS · '+canvas.width+'×'+canvas.height
 const pc=profile===2||automatic&&desktop
 const low=pc?54:32,high=pc?58:49
 const floor=[.55,.61,.72][profile]
 let next=scale,q=level
 if(fps<low){
  stable=0
  next=Math.max(floor,scale*(fps<low*.75?.8:.91))
  if(automatic&&scale<=.8)q=0
 }else if(fps>high&&++stable>=3){
  stable=0
  if(scale<1)next=Math.min(1,scale+.07)
  else if(automatic&&q<2)q++
 }else if(fps<=high)stable=0
 if(next!==scale||q!==level){scale=next;quality(q)}
}
const motes=put(scene,new T.InstancedMesh(small,new T.MeshBasicMaterial({color:0xfffec5}),55)),speck=new T.Object3D()
let running=false,pending=0,lastRun=-10,ac,analyser,master,voice,muted=false,clips={},files={},events=[]
for(let i of [8,1,2,5,11])files[i]=fetch(window.assets?.[i+'.wav']||i+'.wav').then(r=>r.arrayBuffer()).catch(()=>null)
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
function shadow(p,r){let m=mesh(p,new T.PlaneGeometry(3*r,2.4*r),0x305631,0,.008,0);m.rotation.x=-pi/2;m.material=new T.MeshBasicMaterial({color:0x35522f,map:lighting.contact,depthWrite:false,transparent:true,opacity:.56});return m}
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
const follow=new V(),leafPosition=new V(),cameraSpace=new V(),cameraRight=new V(),seed=oval(leaves,0xffc529,0,.36,0,.073,.108,.073)
seed.material=new T.MeshStandardMaterial({color:0xffad00,emissive:0x854600,roughness:.27,metalness:.32})
let heavy=false,gold=false,held=0,reward='',holdStart=null
function grow(first=false){
 activePlant=null
 if(!job.active){
  root.visible=false
  state('free','풀을 톡 · 빈 곳을 끌어 둘러보기')
  return
 }
 heavy=job.active&&job.n%3===2
 gold=job.active&&(job.n===3||job.n===7||job.n===11)
 seed.visible=gold
 leaves.children.slice(0,5).forEach((o,i)=>o.material.color.setHex((heavy?[0x6148ad,0x8164db,0xefadff,0xbc68ed,0x953db3]:[0x14ae8c,0x22c568,0x8ff942,0x27cb76,0x0d9874])[i]))
 $('pin').textContent=gold?'✦ 황금 씨앗 +3':heavy?'굵은 풀 · 2장':job.active?'새싹 · 1장':'잡초'
 $('pin').style.background=gold?'#995100':heavy?'#663595':'#184c39'

 root.visible=true;root.position.set(.54,0,4+direction*.62)
 if(!first)
 for(let j=0;j<24;j++){
 let angle=(j%12)*Math.PI/6+.52+(hero.position.x>0?1.4:0)
 let v=hero.position.clone().add(new V(.74*Math.cos(angle),0,.74*Math.sin(angle)*direction))
 let end=v.clone();end.z-=direction*.325
 if((j>=12||v.z*direction>=hero.position.z*direction)&&city.inside(v)&&city.inside(end)&&city.clear(hero.position,end)){root.position.copy(v);break}
 }
 state('free',job.active?'10포기 도전 · 연속 완벽 3회마다 +2장':'땅을 눌러 이동 · 잡초를 톡!')
}
function choose(a){
 if(!a||a.wait||job.active||paused||mode==='win')return
 wake();activePlant=a;heavy=a.k===1;gold=a.k===2
 root.visible=true;root.position.copy(a.p);seed.visible=gold
 $('pin').textContent=gold?'황금 씨앗':heavy?'굵은 풀':'새싹'
 $('pin').style.background=gold?'#914900':heavy?'#6a4283':'#155940'
 direction=1
 approach()
}
$('near').onclick=()=>choose(field.nearest(hero.position))
$('market').onclick=()=>{
 if(!model||paused||job.active)return
 pause();panel.hidden=true;store();$('shop').hidden=false
}
$('leave').onclick=()=>{$('shop').hidden=true;$('resume').click()}
$('view').onclick=()=>{
 if(!model||paused||job.active||mode==='win')return
 wake();loadRoad();grow();drag=null
 const back=hero.position.z>8.1
 orbit=back?0:pi-.59;distance=back?1:1.38
 route=city.path(hero.position,new V(0,0,back?4:9.28))
 dest.copy(route.shift()||hero.position)
 hint(back?'팔각정으로 돌아가는 중':'삼일문을 지나 종로로!')
}
function reset(active=job.active){begin(active);orbit=angle=0;direction=distance=1;keys.clear();$('view').hidden=active;prev=performance.now();bench=[];route=[];running=false;lastRun=-10;travel=lastStep=0;silence();fx.clear();hero.rotation.y=direction<0?pi:0;drag=null;force=zoom=yaw=0;hero.position.set(-.24,0,4);dest.copy(hero.position);follow.copy(hero.position);grow(true);panel.hidden=true;paused=false}
function pause(){keys.clear();points.clear();if(!model||paused)return;freezeTime();paused=true;panel.hidden=false;drag=null;if(mode==='pull')ready();if(ac)ac.suspend()}
$('pause').onclick=pause;$('resume').onclick=()=>{wake();thaw();prev=performance.now();paused=false;samples=[];panel.hidden=true};$('reset').onclick=()=>{wake();reset()}
$('start').onclick=$('again').onclick=()=>{wake();reset(true)}
$('back').onclick=$('home').onclick=()=>{wake();reset(false)}
function finish(){
 settle();drag=null;paused=true;silence();note('done',554,1108,.3,.18)
}
document.onvisibilitychange=()=>{if(document.hidden)pause()}
const ray=new T.Raycaster(),plane=new T.Plane(new V(0,1,0),0)
function approach(){
 let end=root.position.clone();end.z-=direction*.325
 route=city.path(hero.position,end)
 if(!route.length){hint('가까이 이동해 주세요');return}
 dest.copy(route.shift());state('walk','우사기가 달려가요')
}
function ground(e){ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);let v=ray.ray.intersectPlane(plane,new V());route=[]
 if(!v){dest.copy(hero.position);return}
 if(!job.active){
  grow()
  if(v.z>6)loadRoad()
  route=city.path(hero.position,v)
  if(route.length){dest.copy(route.shift());return}
 }
 let delta=v.clone().sub(hero.position);dest.copy(hero.position)
 for(let i=1;i<=40;i++){let next=hero.position.clone().addScaledVector(delta,i/40);if(!city.clear(hero.position,next))break;dest.copy(next)}
}
function project(v){let p=v.clone().project(cam);return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2]}
function ready(){if(pending!==8&&voice?.buffer!==clips[8])silence();force=0;state('ready',heavy?'위로 당긴 채 0.35초 유지!':'잎을 잡고 위로 쭉 ↑ 펼쳐지면 놓기')}
function target(){return project(root.position.clone().add(new V(0,.18,0)))}
const points=new Map()
const gap=()=>{let [a,b]=[...points.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onwheel=e=>{e.preventDefault();if(!paused&&!job.active)distance=clamp(distance+e.deltaY*.001,.68,1.85)}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(!paused&&!job.active&&mode==='free'){
  canvas.setPointerCapture(e.pointerId)
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,orbit,distance,gap:points.size>1?gap():0,look:e.button===2}
  return
 }
 if(!model||paused||drag||mode==='win'||mode==='walk')return
 if(job.active&&left()<=0)return
 wake();canvas.setPointerCapture(e.pointerId)
 const [x,y]=target(),hit=Math.hypot(x-e.clientX,y-e.clientY)<Math.max(53,innerHeight*(mode==='ready'?.138:.081))
 drag={id:e.pointerId,y:e.clientY}
 if(!hit&&mode==='free'&&Math.hypot(e.clientX-parseFloat($('pin').style.left),e.clientY-parseFloat($('pin').style.top)+12)<56){approach();return}
 if(hit&&mode==='ready'){holdStart=null;held=0;over=0;overThreshold=false;state('pull','위로 당겨요!');say(2);note('grip',340,160,.12,.16)}
 else if(hit){approach();note('select',460,890,.13,.18)}
 else{ground(e);state('free','잡초를 톡!');note('move',320,530,.08,.13)}
}
canvas.onpointermove=e=>{
 if(points.has(e.pointerId)&&drag){
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(points.size>1){distance=clamp(drag.distance*drag.gap/Math.max(1,gap()),.68,1.85);return}
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7)drag.look=true
  if(drag.look)orbit=drag.orbit+(drag.x-e.clientX)*.011
  return
 }
 if(drag?.id!==e.pointerId)return
 if(mode==='free'&&job.active)ground(e)
 if(mode!=='pull')return
 const old=force;force=clamp((drag.y-e.clientY)/clamp(innerHeight*.1,64,96),0,1.2)
 if(force<.6)holdStart=null;else holdStart??=performance.now()
 if(old<=1.1&&force>1.1)over=t
 if(Math.floor(force*8)>Math.floor(old*8))note('pull',166+force*412,224+force*735,.065,.055+.052*force)
 if(force>=.8&&!overThreshold){overThreshold=true;note('taut',690,1160,.066,.1)}
}
canvas.onpointerup=e=>{
 if(points.has(e.pointerId)){
  points.delete(e.pointerId)
  const q=drag;drag=null
  if(!q||q.gap||q.look||paused)return
  wake()
  let hit=null,best=37
  for(const a of field.plants){
   if(a.wait)continue
   let v=a.p.clone();v.y=.18;v.project(cam)
   if(Math.abs(v.z)>1)continue
   const d=Math.hypot((1+v.x)*innerWidth/2-e.clientX,(1-v.y)*innerHeight/2-e.clientY)
   if(d<best){best=d;hit=a}
  }
  if(hit)choose(hit);else ground(e)
  return
 }
 if(drag?.id!==e.pointerId)return
 if(mode==='pull'){
 canvas.onpointermove(e)
 if(job.active&&left()<=-1000){finish();return}
 if(force>=.6&&(!heavy||performance.now()-holdStart>=350)){
 perfect=force>=.8&&(force<=1.1||t-over<=.12)
 reward=job.active?score(perfect,heavy,gold):field.collect(activePlant,perfect)
 state('win',reward|| (perfect?'쏙! 뿌리까지 한 번에!':'뽑았다!'))
 silence()
 fx.burst(root.position,perfect,level)
 // Request the pulse in the gesture handler while user activation is live.
 if(!reduce.matches&&navigator.vibrate)navigator.vibrate([0,65,perfect?21:13])
 }else{job.combo=0;ready();say(11);hint(heavy?'당긴 채 0.35초 기다려!':'조금 더 위로 당겨 봐!')}
 }
 drag=null
}
canvas.onpointercancel=()=>{points.clear();drag=null;if(mode==='pull')ready()}
const wave=new Float32Array(256)
let pout,smile,tongue,expression=0,peaks={},samples=[],clock=0
function smooth(x){let u=clamp(x);return u*u*(3-2*u)}
function frame(now){
 requestAnimationFrame(frame)
 const raw=(now-prev)/1000,dt=clamp(raw,0,.125);prev=now;if(paused)return
 if(job.active){
  updateClock()
  if(left()<=0&&!(mode==='pull'&&left()>-1000)&&!(mode==='win'&&age<1.95)){finish();return}
 }
 $('start').hidden=job.active||mode!=='free'
 field.tick(job.active?0:Math.min(.5,raw),activePlant,job.active,cam)
 $('market').hidden=$('garden').hidden=job.active
 $('near').hidden=job.active||mode!=='free'
 if(!job.active){
  const hot=field.fever>0
  const label=bag.cash+'장 · '+(hot?'피버 ×2 '+Math.ceil(field.fever)+'초':'피버 '+field.charge+'/6')+' · 씨앗 '+bag.seeds
  if($('garden').textContent!==label)$('garden').textContent=label
  $('garden').classList.toggle('hot',hot)
  if(hero.position.z>5.7&&!city.loaded)loadRoad()
  street=hero.position.z>8.1
  const view=street?'공원 돌아가기':'종로 가기 ↗'
  if($('view').textContent!==view)$('view').textContent=view
  if(street&&!bag.visited){bag.visited=true;grant(6);hint('종로 발견! 첫 방문 +6장')}
  if(mode==='free'){
   let x=+keys.has('KeyD')-keys.has('KeyA'),z=+keys.has('KeyS')-keys.has('KeyW')
   if(x||z){
    route=[]
    const next=hero.position.clone().add(new V(x,0,z).normalize().applyAxisAngle(new V(0,1,0),angle).multiplyScalar(.13))
    if(city.clear(hero.position,next))dest.copy(next)
   }
  }
 }
 samples.push(raw);if(samples.length>100)samples.shift()
 t+=dt;let past=age;age+=dt*(mode==="win"?(job.active?1.32:1.25+.13*bag.gear[1]+(field.fever?.35:0)):1)
 if(hero.position.distanceTo(dest)<.009&&route.length){hero.position.copy(dest);dest.copy(route.shift())}
 let delta=dest.clone().sub(hero.position),moving=delta.length()>.009
 if(moving&&!running&&t-lastRun>1.15&&pending!==8&&(!voice||voice.buffer!==clips[8])){
  lastRun=t;log('run');say(8)
 }
 running=moving
 if(moving){
 yaw=Math.atan2(delta.x,delta.z)
 let dist=Math.min(delta.length(),dt*2.35*(job.active?1:1+.22*bag.gear[1]+(field.fever?.7:0)))
 if(city.loaded||hero.position.z<8||delta.z<=0){hero.position.addScaledVector(delta.normalize(),dist);travel+=dist*2.3}
 if(Math.floor(travel*2)!==lastStep){lastStep=Math.floor(travel*2);note('foot',165+R()*40,48,.09,.126)}
 }else if(mode==='walk'){ready();if(pending!==8&&voice?.buffer!==clips[8])say(5)}
 if(!moving&&mode==='free')yaw=job.active?0:angle
 if(mode!=='free'&&!moving)yaw=direction<0?pi:0
 hero.rotation.y+=Math.atan2(sin(yaw-hero.rotation.y),cos(yaw-hero.rotation.y))*(1-Math.exp(-dt*19))
 let win=mode==='win',pull=mode==='pull',close=pull||mode==='ready'||win
 if(win){
 if(past<delay&&age>=delay)impact()
 if(past<.4&&age>=.4)note('land',130,34,.21,.37)
 if(past<1.39&&age>=1.39){say(1);hint(reward||'야하!')}
 if(age>2.22){grow();win=false;close=false;force=0}
 }
 zoom=mix(zoom,+(close&&!(win&&age>1.79)),1-Math.exp(-dt*7))
 let release=win?age-delay:-1,hold=pull||win&&release<0
 const kick=win&&release>=0?Math.sin(Math.PI*clamp(release/.215)):0
 let fall=win?smooth(release/.335)*smooth((1.39-age)/.45):0,proud=win?clamp((age-1.24)*4)*clamp(((2.21)-age)*4):0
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
 if(heavy)leaves.scale.multiplyScalar(1.32)
 fx.draw(release,direction)
 let focus=hero.position.clone()
 if(!close&&job.active)focus.addScaledVector(root.position.clone().sub(focus).clampLength(0,.88),.5)
 follow.lerp(focus,1-Math.exp(-dt*(close?15:9)));focus.copy(follow)
 let aspect=Math.max(1,.57/cam.aspect)+proud*.16,height=mix(job.active?1.04:1.84*distance,1.14,zoom)*aspect,back=mix(job.active?3.52:3.99*distance,1.85,zoom)*aspect
 const overhead=win?smooth(release/.51)*smooth((1.48-age)/.56):0
 const baseY=mix(job.active?.885:.61,.45,zoom)
 const pitch=mix(Math.atan2(height-baseY,back),1.42,overhead)
 const radius=mix(Math.hypot(height-baseY,back),1.93*aspect,overhead)*(reduce.matches?1:1-.042*load+.04*kick)
 const shake=reduce.matches||release<0?0:Math.exp(-13*release)*.016
 const aimY=mix(baseY,.29,overhead),aimZ=focus.z+direction*mix(.025,-.54,overhead)
 cam.position.set(focus.x+direction*(proud*.2-zoom*.33*(1-overhead)),aimY+radius*sin(pitch),aimZ+direction*radius*cos(pitch))
 const want=close||job.active||mode==='walk'?0:orbit
 angle+=Math.atan2(sin(want-angle),cos(want-angle))*(1-Math.exp(-dt*13))
 cam.position.sub(focus).applyAxisAngle(new V(0,1,0),angle).add(focus)
 cam.lookAt(focus.x+direction*proud*.095,aimY,aimZ)
 cam.position.x+=shake*sin(86*release)
 cam.position.y+=shake*cos(75*release)
 cam.updateMatrixWorld()
 sprout.getWorldPosition(leafPosition)
 // Leave room for the next sprout on narrow screens while the close-up unwinds.
 if(job.active&&!close&&hero.position.distanceToSquared(root.position)<1.5){
  cam.worldToLocal(cameraSpace.copy(leafPosition))
  const halfWidth=-cameraSpace.z/cam.projectionMatrix.elements[0]
  if(halfWidth>0){
   const shift=cameraSpace.x-clamp(cameraSpace.x,-.73*halfWidth,.73*halfWidth)
   if(shift){
    cameraRight.setFromMatrixColumn(cam.matrixWorld,0)
    cam.position.addScaledVector(cameraRight,shift)
    cam.updateMatrixWorld()
   }
  }
 }
 let [x,y]=target()
 $('pin').hidden=close||!root.visible
 $('pin').style.left=clamp(x,57,innerWidth-57)+'px';$('pin').style.top=clamp(y-innerHeight*.08+sin(t*5)*5,110,innerHeight-96)+'px'
 if(pull){held=holdStart===null?0:performance.now()-holdStart;$('bar').value=force*100;hint(heavy&&force>=.6&&held<350?'버텨! '+Math.floor(held/3.5)+'%':force>=.8&&force<=1.1?'지금 놓기!':force>=.6?'손을 떼면 쏙!':'조금 더 쭉 ↑')}
 for(let i=0;i<55;i++){
  speck.position.set(sin(i*11+t*.15)*4,.25+.9*(1+sin(i*3+t*.54)),4*cos(i*9+t*.09))
  speck.scale.setScalar(.004*(1+sin(i+t*2)));speck.updateMatrix();motes.setMatrixAt(i,speck.matrix)
 }
 motes.instanceMatrix.needsUpdate=true
 city.update(cam,t,hero.position,root.visible?leafPosition:null)
 glint.visible=!win;glint.scale.setScalar(1+.045*sin(t*5)-.16*effort);glint.material.color.setHex(force>=.8&&pull?0xffca2e:0xfff5a6)
 const shadowHeight=body.position.y+.43*(1-fall)
 cast.position.set(hero.position.x+.86*shadowHeight,.012,hero.position.z-.48*shadowHeight-.58*fall*direction)
 earShadows.forEach((o,i)=>{
  o.position.set(cast.position.x+.32+.1*i,.011,cast.position.z-.25+.145*i)
  o.scale.x=.81+.1*sin(t*4+i);o.visible=fall<.25
 })
 weedShadow.visible=root.visible&&!win
 weedShadow.position.set(root.position.x+.126+.1*effort,.011,root.position.z-.079-.05*effort)
 budgetFrame(raw)
 lighting.tick(t)
 renderer.render(scene,cam)
 if(analyser){let buf=wave;analyser.getFloatTimeDomainData(buf);let max=buf.reduce((a,v)=>Math.max(a,Math.abs(v)),0);peaks[mode]=Math.max(peaks[mode]||0,max)}
}
new GLTFLoader().load(window.assets?.['usagi.glb']||'usagi.glb?v=3',g=>{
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
 window.inspectTapgol=()=>({bag,street,loaded:city.loaded,angle,distance,count:field.plants.length,fever:field.fever,charge:field.charge,job,profile,heavy,gold,ms:left(),dpr:renderer.getPixelRatio(),direction,hidden:city.hidden(),safe:city.inside(hero.position),level,automatic,loadMs,age,expression,paused,triangles:renderer.info.render.triangles,peaks,mode,force,target:target(),pos:hero.position.toArray(),sound:ac?.state,gain:master?.gain.value,clips:Object.keys(clips),events,fps:Math.round(samples.length/samples.reduce((a,b)=>a+b,0)),calls:renderer.info.render.calls})
},undefined,fail)

}
boot().catch(e=>{console.error(e);fail()})
