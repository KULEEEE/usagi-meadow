import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import stride from './stride.json'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),panel=document.querySelector('aside'),V=T.Vector3,pi=Math.PI,{sin,cos,random:R}=Math,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,u)=>a+(b-a)*u
const renderer=new T.WebGLRenderer({canvas,context:canvas.getContext('webgl2',{antialias:true}),antialias:true}),scene=new T.Scene,cam=new T.PerspectiveCamera(42,1,.03,60)
function size(){renderer.setPixelRatio(Math.min(devicePixelRatio,1.2));renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
onresize=size;size()
scene.background=new T.Color(0x8cdafa);scene.fog=new T.Fog(0xfffbe4,6,21)
function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>put(p,new T.Group,...a),sphere=new T.SphereGeometry(1,14,10),cube=new T.BoxGeometry(),rod=new T.CylinderGeometry(1,1,1,9)
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let o=put(p,new T.Mesh(g,new T.MeshLambertMaterial({color:c})),x,y,z);o.scale.set(a,b,d);return o}
const oval=(p,...a)=>mesh(p,sphere,...a)
put(scene,new T.HemisphereLight(0xfffaff,0xffe2cf,1.84))
put(scene,new T.DirectionalLight(0xfff6d7,1.65),-4,7,4)
const field=group(scene),grass=0xa6d967
mesh(field,rod,grass,0,-.12,0,15,.24,15)
for(let i=-6;i<=6;i++){
 oval(field,i%2?0x70c890:0x7bcbb1,i*2,0,-9-R()*3,3,1+R()*2,3)
 oval(field,0xffffff,i*2,3+R()*2,-11,1.8,.5,.8)
}
for(let i=0;i<54;i++){
 let u=i*pi/27,x=5.6*sin(u),z=5.6*cos(u)
 mesh(field,cube,0xe9a465,x,.32,z,.12,.68,.11).rotation.y=u
 for(let y of [.2,.46])mesh(field,cube,0xffc987,x,y,z,.75,.09,.08).rotation.y=u
 if(i%4===1){
 let p=group(field,x*1.22,0,z*1.22)
 mesh(p,rod,0xb8784a,0,.8,0,.18,1.6,.18)
 for(let j=0;j<3;j++)oval(p,j%2?0x62ba69:0x83ce60,cos(j*2)*.54,1.6+R(),sin(j*2)*.52,.85,1,.85)
 }
 oval(field,i%2?0x82c447:0x69b65b,x*1.09,.12,z*1.09,.65,R()*.36+.15,.62)
}
const small=new T.SphereGeometry(1,6,4)
for(let i=0;i<340;i++){
 let x=R()*10-5,z=R()*10-5
 mesh(field,small,i%2?0xbce672:0x94cf5a,x,.005,z,.1+R()*.24,.001,.12)
 if(i%2)for(let j=-1;j<=1;j++)mesh(field,small,0x86c045,x+j*.029,.032,z,.016,.056,.012).rotation.z=-j*.51
 if(i%6===0){
 for(let j=0;j<5;j++)mesh(field,small,i%3===0&&i%12?0xffaca7:0xfffee5,x+cos(j*1.257)*.046,.066,z+sin(j*1.257)*.046,.036,.032,.036)
 mesh(field,small,0xffbe24,x,.093,z,.032,.025,.032)
 }
}
// Batch the static landscape by geometry.
field.updateMatrixWorld()
for(let g of [small,sphere,rod,cube]){
 let list=[];field.traverse(o=>{if(o.geometry===g)list.push(o)})
 let batch=put(scene,new T.InstancedMesh(g===sphere?new T.SphereGeometry(1,10,7):g,new T.MeshLambertMaterial(),list.length))
 list.forEach((o,i)=>{batch.setMatrixAt(i,o.matrixWorld);batch.setColorAt(i,o.material.color);o.material.dispose()})
}
scene.remove(field)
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
function shadow(p,r){let m=mesh(p,new T.CircleGeometry(r,32),0x567a27,0,.008,0);m.rotation.x=-pi/2;m.material.transparent=true;m.material.opacity=.29;return m}
const shade=shadow(hero,.31);shadow(root,.22)
oval(root,0xad723e,0,.012,0,.165,.054,.135)
mesh(sprout,rod,0xedab5f,0,-.11,0,.028,.24,.028)
for(let i=-1;i<=1;i++)oval(sprout,0xf4c17e,.03*i,-.136,0,.015,.093,.014).rotation.z=i*.37
for(let j=-2;j<=2;j++){
 let a=j*.54
 let l=oval(leaves,[0x088b5d,0x0da663,0x16c677,0x079b56,0x14834b][j+2],sin(a)*.145,cos(a)*.15,j%2*.045,.055,.174,.034);l.rotation.z=-a
 oval(l,0xc6f85b,0,-.14,.95,.09,.74,.09)
}
let dust=Array.from({length:32},(_,i)=>{let m=mesh(scene,new T.IcosahedronGeometry(.024),i%3?0xb67442:0xffdf82,0,0,0);m.visible=false;return m})
let mode='loading',paused=false,age=0,t=0,force=0,zoom=0,travel=0,dest=new V(),drag=null,model,rig=[],grip=new V(),yaw=0,from=0,lastStep=0,prev=0,over=0
const hint=s=>$('tip').textContent=s
function state(m,s){mode=m;age=0;hint(s);$('bar').hidden=m!=='pull';log(m)}
function grow(first=false){
 root.visible=true;root.position.copy(first?new V(.34,0,.48):hero.position.clone().add(new V(hero.position.x>0?-.69:.69,0,hero.position.z>0?-.46:.39)))
 root.position.z=clamp(root.position.z,-3.6,3.65)
 state('free','땅을 눌러 이동 · 화살표의 풀을 톡!')
}
function reset(){running=false;lastRun=-10;travel=lastStep=0;silence();for(let p of dust)p.visible=false;hero.rotation.y=0;drag=null;force=zoom=yaw=0;hero.position.set(-.24,0,-.2);dest.copy(hero.position);grow(true);panel.hidden=true;paused=false}
function pause(){if(!model||paused)return;paused=true;panel.hidden=false;drag=null;if(mode==='pull')ready();if(ac)ac.suspend()}
$('pause').onclick=pause;$('resume').onclick=()=>{wake();paused=false;panel.hidden=true};$('reset').onclick=()=>{wake();reset()}
document.onvisibilitychange=()=>{if(document.hidden)pause()}
const ray=new T.Raycaster(),plane=new T.Plane(new V(0,1,0),0)
function ground(e){ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);let v=ray.ray.intersectPlane(plane,new V());if(v)dest.set(clamp(v.x,-3.45,3.45),0,clamp(v.z,-3.95,3.6))}
function project(v){let p=v.clone().project(cam);return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2]}
function ready(){if(pending!==8&&voice?.buffer!==clips[8])silence();force=0;state('ready','잎을 잡고 위로 쭉 ↑ 펼쳐지면 놓기')}
function target(){return project(root.position.clone().add(new V(0,.18,0)))}
canvas.onpointerdown=e=>{
 if(!model||paused||drag||mode==='win')return
 wake();canvas.setPointerCapture(e.pointerId)
 const [x,y]=target(),hit=Math.hypot(x-e.clientX,y-e.clientY)<Math.max(53,innerHeight*(mode==='ready'?.138:.081))
 drag={id:e.pointerId,y:e.clientY}
 if(!hit&&mode==='free'&&Math.hypot(e.clientX-parseFloat($('pin').style.left),e.clientY-parseFloat($('pin').style.top)+12)<38){dest.copy(root.position);dest.z-=.325;state('walk','우사기가 달려가요');return}
 if(hit&&mode==='ready'){over=0;state('pull','위로 당겨요!');say(2);note('grip',340,160,.12,.16)}
 else if(hit){dest.copy(root.position);dest.z-=.325;state('walk','우사기가 달려가요');note('select',460,890,.13,.18)}
 else{ground(e);state('free','화살표의 풀을 톡!');note('move',320,530,.08,.13)}
}
canvas.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 if(mode==='free')ground(e)
 if(mode!=='pull')return
 const old=force;force=clamp((drag.y-e.clientY)/clamp(innerHeight*.1,64,96),0,1.2)
 if(old<=1.1&&force>1.1)over=t
 if(Math.floor(force*8)>Math.floor(old*8))note('pull',230+force*400,380+force*500,.09,.07)
}
canvas.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 if(mode==='pull'){
 canvas.onpointermove(e)
 if(force>=.6){
 let perfect=force>=.8&&(force<=1.1||t-over<=.12)
 state('win',perfect?'쏙! 뿌리까지 한 번에!':'뽑았다!')
 silence()
 note('pop',175,1200,.14,.45);note('earth',140,44,.25,.24)
 for(let p of dust){p.position.copy(root.position);p.v=new V(R()*2-1,.62+R()*1.6,R()*2-1);p.visible=true}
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
 if(mode!=='free'&&!moving)yaw=0
 hero.rotation.y+=Math.atan2(sin(yaw-hero.rotation.y),cos(yaw-hero.rotation.y))*(1-Math.exp(-dt*19))
 let win=mode==='win',pull=mode==='pull',close=pull||mode==='ready'||win
 if(win){
 if(past<.31&&age>=.31)note('land',130,34,.21,.37)
 if(past<1.39&&age>=1.39){say(1);hint('야하!')}
 if(age>3.5){grow();win=false;force=0}
 }
 zoom=mix(zoom,+close,1-Math.exp(-dt*7))
 let fall=win?smooth(age/.33)*smooth((1.39-age)/.45):0,proud=win?clamp((age-1.24)*4)*clamp((3.15-age)*4):0
 expression=win?smooth(age/.18)*smooth((1.4-age)/.29):0
 pout.visible=expression>.55
 for(let o of [smile,tongue]){
  o.visible=expression<.99
  o.scale.y=1-.98*expression
  o.position.y=.32*expression
  o.position.z=-.065*expression
 }
 let effort=pull?force:0,grab=pull||win,gripY=.119+effort*.129
 let cycle=travel%1*10,k=stride[22+Math.floor(cycle)].map((a,j)=>mix(a,stride[23+Math.floor(cycle)][j],cycle%1))
 body.position.y=.005+(moving?.063*Math.abs(k[0]):.005*sin(t*4))+fall*.246+proud*.045
 body.rotation.x=-fall*1.49+(pull?.31-effort*.39:0)
 shade.position.z=-.58*fall;shade.scale.y=1+fall*.85
 body.position.z=-fall*.15
 body.rotation.z=proud*.1*sin(t*10)
 for(let {s,paw,foot,ear,eye,arm,white,rim,pupil,shine} of rig){
 ear.rotation.x=(moving?k[2]*.6:sin(5*t+s)*.09)-effort*.22+fall*.48+proud*sin(t*14)*.22
 ear.rotation.z=-s*(.065+.055*sin(4*t)+effort*.12)
 foot.rotation.x=moving?k[s===1?1:0]:-fall*.57
 eye.scale.x=.89-.29*expression
 eye.scale.y=effort>.22?.12:!win&&t%3.4<.11?.06:.94-.34*expression
 pupil.visible=expression<.55
 rim.visible=!pupil.visible
 white.visible=rim.visible
 white.scale.set(.051*expression,.051*expression,.014)
 for(let o of shine)o.visible=expression<.55
 eye.rotation.z=effort>.22?s*.32:0
 const hand=grab?new V(s*(.041+.13*fall)+proud*.214,win?.3-.08*fall+.205*proud:gripY,win?.335:.32):new V(.208*s,.224+.015*cos(t*4),.07+(moving?s*k[3]*.14:0))
 if(win&&s<0)hand.x=-.045-.13*fall-proud*.162
 if(pull)hand.copy(body.worldToLocal(root.position.clone().add(new V(s*.042,gripY,.012))))
 paw.position.copy(hand)
 let sh=new V(.126*s,.233,.04),dir=hand.clone().sub(sh)
 arm.position.lerpVectors(sh,hand,.5);arm.scale.y=dir.length()*.54;arm.quaternion.setFromUnitVectors(new V(0,1,0),dir.normalize())
 }
 if(win){
 let p=rig[1].paw.getWorldPosition(new V())
 sprout.position.copy(p.sub(root.position));sprout.rotation.z=proud*.13
 }else{
 sprout.position.set(0,.054+.132*effort,0);sprout.rotation.z=sin(t*3)*.064
 }
 leaves.scale.set(.67-proud*.18-fall*.22,.63+effort*.062,.68);leaves.rotation.x=effort*.66+fall*1.1
 for(let p of dust)if(p.visible){p.position.addScaledVector(p.v,dt);p.v.y-=5*dt;p.visible=p.position.y>0}
 let focus=hero.position.clone()
 if(!close)focus.addScaledVector(root.position.clone().sub(focus).clampLength(0,.88),.5)
 let aspect=Math.max(1,.57/cam.aspect)+proud*.08,height=mix(1.39,1.14,zoom)*aspect,back=mix(2.66,1.85,zoom)*aspect
 const overhead=win?smooth(age/.43)*smooth((1.48-age)/.56):0
 const pitch=mix(Math.atan2(height-.45,back),1.42,overhead)
 const radius=mix(Math.hypot(height-.45,back),1.93*aspect,overhead)
 const aimY=mix(.45,.29,overhead),aimZ=focus.z+mix(.025,-.54,overhead)
 cam.position.set(focus.x-zoom*.33*(1-overhead),aimY+radius*sin(pitch),aimZ+radius*cos(pitch))
 cam.lookAt(focus.x+proud*.112,aimY,aimZ)
 cam.updateMatrixWorld()
 let [x,y]=target()
 $('pin').hidden=close
 $('pin').style.left=clamp(x,23,innerWidth-23)+'px';$('pin').style.top=clamp(y-innerHeight*.08+sin(t*5)*5,110,innerHeight-96)+'px'
 if(pull){$('bar').value=force*100;hint(force>=.8&&force<=1.1?'지금 놓기!':force>=.6?'손을 떼면 쏙!':'위로 쭉 당겨요 ↑')}
 for(let i=0;i<55;i++){
  speck.position.set(sin(i*11+t*.15)*4,.25+.9*(1+sin(i*3+t*.54)),4*cos(i*9+t*.09))
  speck.scale.setScalar(.004*(1+sin(i+t*2)));speck.updateMatrix();motes.setMatrixAt(i,speck.matrix)
 }
 motes.instanceMatrix.needsUpdate=true
 renderer.render(scene,cam)
 if(analyser){let buf=new Float32Array(256);analyser.getFloatTimeDomainData(buf);let max=buf.reduce((a,v)=>Math.max(a,Math.abs(v)),0);peaks[mode]=Math.max(peaks[mode]||0,max)}
}
new GLTFLoader().load('usagi.glb?v=2',g=>{
 model=g.scene;body.add(model);model.scale.setScalar(.358)
 let nodes={};model.traverse(o=>{nodes[o.userData.name||o.name]=o;if(o.isMesh){o.material.side=T.FrontSide}})
 const head=nodes.Nod,ink=head.children.filter(o=>o.isMesh&&o.material.name.startsWith('Cocoa'))
 // Bake soft pink cheek gradients into the original vertex colours.
 const face=nodes.Marshmallow.geometry.attributes
 for(let i=0;i<face.position.count;i++){
  let x=Math.abs(face.position.getX(i)),y=face.position.getY(i),z=face.position.getZ(i)
  let pink=z>0?Math.exp(-((x-.45)**2/.028+(y-1.14)**2/.013)):0
  face.color.setXYZ(i,1,.825-.5*pink,.46-.125*pink)
 }
 nodes.Belly.material.color.setHex(0xffe5ac)
 nodes.Belly.material.roughness=.78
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
 reset();clearTimeout(timeout);requestAnimationFrame(frame)
 window.inspectMeadow=()=>({age,expression,paused,triangles:renderer.info.render.triangles,peaks,mode,force,target:target(),pos:hero.position.toArray(),sound:ac?.state,gain:master?.gain.value,clips:Object.keys(clips),events,fps:Math.round(samples.length/samples.reduce((a,b)=>a+b,0)),calls:renderer.info.render.calls})
},undefined,fail)
