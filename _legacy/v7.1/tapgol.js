import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const V=T.Vector3,{sin,cos,PI:P}=Math
export function park(world){
 let seed=79
 const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const blocks=[],objects=[],mats=new Map(),treeCrowns=[],foreground=[]
 function tex(w,h,paint){
 let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h)
 let m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m
 }
 world.background=tex(8,256,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,115);g.addColorStop(0,'#7ebbe8');g.addColorStop(1,'#fff8e5');c.fillStyle=g;c.fillRect(0,0,w,h)})
 world.fog=new T.FogExp2(0xf3eedf,.036)
 function grain(c,w,h,n){
 for(let i=0;i<n;i++){c.fillStyle=r()<.5?'#33190023':'#ffffff35';c.fillRect(r()*w,r()*h,r()*2+.4,r()*2+.5)}
 }
 const stone=tex(256,256,(c,w,h)=>{c.fillStyle='#eeeae4';c.fillRect(0,0,w,h);grain(c,w,h,22000)})
 const ground=tex(2048,2048,(c,w,h)=>{
 c.fillStyle='#748140';c.fillRect(0,0,w,h)
 for(let i=0;i<260000;i++){c.fillStyle=['#43382455','#b7bc5288','#95a04e88','#39482766'][i%4];c.fillRect(r()*w,r()*h,1+r()*6,r()*5)}
 c.save();c.beginPath();c.arc(930,838,321,0,2*P);c.rect(989,0,70,h);c.rect(0,805,w,116);c.rect(0,1545,w,100);c.moveTo(1733,1024);c.arc(1024,1024,709,0,2*P);c.moveTo(1619,1024);c.arc(1024,1024,595,0,2*P,true)
 c.clip();c.fillStyle='#8d8474';c.fillRect(0,0,w,h)
 for(let y=0;y<h;y+=23)for(let x=-(y%2)*21;x<w;x+=43){
 c.fillStyle='hsl(37,13%,'+(65+r()*13)+'%)';c.fillRect(x,y,42,22)
 c.fillStyle='#ffffff49';c.fillRect(x,y,42,1)
 }
 c.restore();grain(c,w,h,190000)
 // Afternoon cast shadows projected onto the ground texture.
 c.save();c.translate(1024,1024);c.scale(102.4,102.4)
 c.fillStyle='#13223855'
 c.beginPath()
 for(let i=0;i<8;i++){
 let a=i*P/4+P/8
 c.lineTo(.36+1.8*cos(a),-2.65+1.8*sin(a))}
 c.closePath();c.fill()
 c.fillRect(-1.1,6.15,4.3,1.56)
 c.fillStyle='#122d442b';c.beginPath();c.moveTo(.4,-4.6);c.lineTo(2.4,-4.6);c.lineTo(5.6,-6.7);c.lineTo(5.6,-8.6);c.lineTo(3.5,-8.6);c.lineTo(.4,-6.6);c.fill()
 c.restore()
 for(let i=0;i<1500;i++){
 c.fillStyle=['#b78c40','#815226','#cbba53'][i%3];c.beginPath();c.ellipse(r()*w,r()*h,1.2,3,r()*P,0,7);c.fill()
 }
 for(let i=0;i<45;i++){
 let x=r()*w,y=r()*h
 for(let j=0;j<42;j++){
 let a=x+r()*245,b=y+r()*150,s=14+45*r(),g=c.createRadialGradient(a,b,0,a,b,s)
 g.addColorStop(0,'#23303c43');g.addColorStop(1,'#23303c00');c.fillStyle=g;c.fillRect(a-s,b-s,s*2,s*2)
 }}
 })
 const floor=new T.Mesh(new T.PlaneGeometry(20,20),new T.MeshBasicMaterial({map:ground}))
 floor.rotation.x=-P/2;world.add(floor)
 const boxG=new T.BoxGeometry(),rod=new T.CylinderGeometry(1,1,1,12),pl=new T.PlaneGeometry()
 function material(color,map){
 let k=color+':'+map?.id
 if(!mats.has(k))mats.set(k,new T.MeshLambertMaterial({color,map:map||null,side:T.DoubleSide}))
 return mats.get(k)
 }
 function group(x,z,radius=0){
 let o=new T.Group();o.position.set(x,0,z);world.add(o);objects.push(o)
 if(radius){blocks.push({x,z,r:radius,o});foreground.push(o)}
 return o
 }
 function obj(parent,g,m,x,y,z,a,b,d,rot=0){
 let o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(a,b,d);o.rotation.y=rot;parent.add(o);return o
 }
 const box=(p,col,x,y,z,a,b,d,rot=0,map)=>obj(p,boxG,material(col,map),x,y,z,a,b,d,rot)
 const pole=(p,c,x,y,z,a,h)=>obj(p,rod,material(c),x,y,z,a,h,a)
 function label(p,str,x,y,z,w,h,back='#15252a',ink='#f2da9a',angle=0){
 let map=tex(512,128,c=>{c.fillStyle=back;c.fillRect(0,0,512,128);c.strokeStyle=ink;c.lineWidth=5;c.strokeRect(5,5,502,118);c.fillStyle=ink;c.textAlign='center';c.font='bold 84px serif';c.fillText(str,256,96,490)})
 obj(p,pl,material(0xffffff,map),x,y,z,w,h,1,angle)
 }
 const base=group(0,0)
 function shade(x,z,a,b){
 let m=new T.MeshBasicMaterial({map:occlusion,transparent:true,opacity:.72,depthWrite:false})
 obj(base,pl,m,x,.009,z,a,b,1).rotation.x=-P/2
 }
 const occlusion=tex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#202334');g.addColorStop(.6,'#171e2eae');g.addColorStop(1,'#25262a00');c.fillStyle=g;c.fillRect(0,0,128,128)})
 const tiles=tex(1024,256,c=>{
 for(let i=0;i<48;i++){
 let x=i*1024/48,g=c.createLinearGradient(x,0,x+22,0)
 ;['#151e29','#717881','#323c43','#19222a'].forEach((v,j)=>g.addColorStop(j/3,v))
 c.fillStyle=g;c.fillRect(x,0,23,256)}
 for(let y=0;y<256;y+=29){c.fillStyle='#0004';c.fillRect(0,y,1024,2)}
 grain(c,1024,256,16000)
 })
 const paint=tex(512,80,c=>{
 c.fillStyle='#105049';c.fillRect(0,0,512,80)
 for(let i=0;i<16;i++)for(let [size,col] of [[16,'#edc579'],[13,'#b34c37'],[9,'#72c293'],[4,'#f6da9a']]){
 c.beginPath();c.arc(16+i*32,40,size,0,7);c.fillStyle=col;c.fill()}
 for(let y of [4,12,64,72]){c.fillStyle='#dea96f';c.fillRect(0,y,512,3)}
 })
 function roof(p,n,y,w,h,rect=false){
 const points=[],uv=[],idx=[]
 function pt(i,u,v){
 let a=(i-.5)*2*P/n,b=a+2*P/n,f=1-v
 let x=sin(a)*(1-u)+sin(b)*u,z=cos(a)*(1-u)+cos(b)*u
 return new V(x*w*(rect?1.45:1)*(rect?.53+.47*f:f),y+v*v*h+.14*f*(2*u-1)**2,z*w*(rect?.57:1)*f)
 }
 for(let i=0;i<n;i++){
 let start=points.length/3
 for(let j=0;j<=8;j++)for(let k=0;k<=16;k++){
 points.push(...pt(i,k/16,j/8).toArray());uv.push(k/16,j/8)
 if(j*k){let q=start+j*17+k;idx.push(q-18,q-17,q,q-18,q,q-1)}
 }
 for(let j=0;j<8;j++){
 let a=pt(i,0,j/8),b=pt(i,0,(j+1)/8),v=b.clone().sub(a)
 let ridge=pole(p,0x50535a,...a.clone().lerp(b,.5).toArray(),.041,v.length()+.035)
 ridge.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize())
 }
 for(let j=0;j<16;j++){
 if(j%2===0){
 let p1=pt(i,(j+.5)/16,0),p2=p1.clone().multiplyScalar(.74);p2.y=p1.y-.12
 let d=p2.clone().sub(p1),m=p1.lerp(p2,.5)
 let beam=box(p,j%4?0x135948:0x99452b,m.x,m.y-.045,m.z,.048,.055,d.length())
 beam.quaternion.setFromUnitVectors(new V(0,0,1),d.normalize())}

 let a=pt(i,j/16,0),b=pt(i,(j+1)/16,0),v=b.clone().sub(a)
 let rim=box(p,0x303234,...a.clone().lerp(b,.5).toArray(),v.length()+.016,.081,.066)
 rim.quaternion.setFromUnitVectors(new V(1,0,0),v.normalize())
 }
 }
 let g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
 obj(p,g,material(0xffffff,tiles),0,0,0,1,1,1)
 }
 // Small cut leaves and grass beside the flagstones.
 const verts=[],colors=[]
 for(let i=0;i<6900;i++){
 let x=r()*13-6.5,z=r()*14-7,rad=Math.hypot(x,z)
 if(Math.abs(x)<.35||Math.hypot(x+.92,z+1.8)<3.14||(rad>5.8&&rad<6.94)||Math.abs(z+1.6)<.6||Math.abs(z-5.55)<.5)continue
 let h=.036+.089*r()
 for(let j=-1;j<=1;j++){verts.push(x-.012,.001,z,x+.012,.001,z,x+j*.045,h*(1-j*j*.2),z+.01)
 colors.push(.057,.073,.014,.042,.056,.013,.24+r()*.3,.28+r()*.24,.06)}
 }
 let blades=new T.BufferGeometry();blades.setAttribute('position',new T.Float32BufferAttribute(verts,3));blades.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 let turf=new T.Mesh(blades,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));world.add(turf)
 const hall=group(-.86,-1.85,1.69)
 shade(-.7,-2,5,4.6)
 for(let j=0;j<3;j++)obj(hall,new T.CylinderGeometry(1.53-j*.095,1.55-j*.095,.108,8),material(0xbeb9ae,stone),0,.054+j*.108,0,1,1,1,P/8)
 for(let i=0;i<8;i++){
 let a=i*P/4,b=a-P/8,x=sin(b)*1.13,z=cos(b)*1.13
 pole(hall,0x9b3524,x,1.04,z,.064,1.45)
 pole(hall,0xbebbb4,x,.407,z,.096,.18)
 for(let j=0;j<3;j++)box(hall,j===1?0xb55b31:0x16614d,x,1.53+j*.093,z,.2+j*.062,.098,.22+j*.06,b)
 for(let j=0;j<2;j++)box(hall,0xffffff,sin(a)*(1.07+j*.16),1.62+.158*j,cos(a)*(1.07+j*.16),.92+j*.13,.16,.176,a,paint)
 if(i%2){
 for(let j=-3;j<=3;j++)box(hall,0x894031,sin(a)*1.045+j*.118*cos(a),.5,cos(a)*1.045-j*.118*sin(a),.035,.33,.035,a)
 box(hall,0x8c4326,sin(a)*1.05,.665,cos(a)*1.05,.9,.043,.066,a)
 }
 }
 roof(hall,8,1.88,1.79,1.01);pole(hall,0x32333a,0,2.91,0,.084,.21)
 label(hall,'八 角 亭',0,1.62,1.2,.62,.204)
 const gate=group(0,7.65,2.15);gate.rotation.y=P
 shade(0,7.7,6,3)
 for(let x of [-1.55,-.56,.56,1.55])for(let z of [-.39,.39]){
 pole(gate,0x912c1f,x,.84,z,.095,1.68);pole(gate,0xb1a89c,x,.12,z,.14,.24)
 }
 for(let x of [-1.07,1.07])for(let j=-4;j<=4;j++)box(gate,0x822b22,x+j*.105,.81,0,.1,1.59,.11)
 for(let z of [-.46,.46]){
 box(gate,0xffffff,0,1.64,z,3.75,.29,.22,0,paint)
 label(gate,'三 一 門',0,1.65,z*1.28,.76,.28,undefined,undefined,z<0?P:0)}
 roof(gate,4,1.83,2.1,.69,true);box(gate,0x363739,0,2.53,0,2.57,.125,.13)
 for(let i=0;i<20;i++){
 let s=i<10?-1:1
 box(gate,0x25211d,s*(.63+(i%5)*.22),.57+.53*(i%10>4),-.07,.044,.043,.041)
 }
 const pag=group(1.42,-5.58,1.32)
 shade(1.6,-5.5,4,3.6)
 pag.rotation.y=-.18;const relief=tex(256,80,(c,w,h)=>{c.fillStyle='#d1c5b3';c.fillRect(0,0,w,h);grain(c,w,h,10000);for(let j=0;j<8;j++){c.strokeStyle='#756957';c.lineWidth=4;c.strokeRect(j*32+2,9,27,60);c.beginPath();c.arc(j*32+15,32,9,0,7);c.stroke()}})
 for(let i=0;i<13;i++){
 let w=i<3?1.48-i*.09:i<6?1.16-(i-3)*.065:.795-(i-6)*.044,y=.16+i*.299
 for(let q=0;q<(i<6?2:1);q++){
 let a=q*P/2,d=i<6?.68:1
 box(pag,0xece0cf,0,y,0,w*.78,.24,w*d*.78,a,relief)
 box(pag,0x938a7c,0,y+.132,0,w,.062,w*d,a,stone)
 box(pag,0x8e877b,0,y+.077,0,w*.94,.04,w*d*.94,a)
 }}
 for(let x of [-1,1])for(let z of [-1,1])box(pag,0x495254,x,2.26,z,.053,4.52,.053)
 for(let j=0;j<5;j++)for(let s of [-1,1]){box(pag,0x586163,0,j*1.12,s,2.04,.028,.03);box(pag,0x586163,s,j*1.12,0,.03,.028,2.04)}
 box(pag,0x484e4d,0,4.53,0,2.21,.12,2.21)
 obj(pag,boxG,new T.MeshPhongMaterial({color:0x8cceef,opacity:.19,transparent:true,depthWrite:false,shininess:65}),0,2.25,0,2,4.5,2)
 // Urban backdrop and street furniture
 const sheen=tex(256,512,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,256,380);g.addColorStop(0,'#e6f7ff77');g.addColorStop(.5,'#c0eeff05');g.addColorStop(.51,'#ffffff44');g.addColorStop(.6,'#ffffff05');g.addColorStop(1,'#caefff33');c.fillStyle=g;c.fillRect(0,0,w,h)})
 obj(pag,pl,new T.MeshBasicMaterial({map:sheen,transparent:true,depthWrite:false}),0,2.25,1.003,2,4.5,1)
 const city=group(0,0)
 for(let i=0;i<6;i++){
 let x=i*.29-.72
 box(city,0xece6d9,x,.029,10.28,.154,.01,2.46)
 }

 for(let i=0;i<48;i++){
 let a=i*P/24,x=sin(a)*15,z=cos(a)*15,h=2.35+r()*3.45
 let facade=tex(192,384,c=>{
 c.fillStyle=['#aba99e','#aaa298','#617485','#d7c9ae'][i%4];c.fillRect(0,0,192,384)
 for(let j=0;j<11;j++)for(let k=0;k<6;k++){
 let u=k*31+6,v=j*34+9
 c.fillStyle='#484b4b';c.fillRect(u,v,26,27)
 c.fillStyle=r()<.14?'#dad5b6':j<4?'#9fb5c6':'#5f7582';c.fillRect(u+2,v+3,22,22)
 c.fillStyle='#ddd6c9';c.fillRect(u,v+26,27,2)}
 grain(c,192,384,2000)
 })
 box(city,0xffffff,x,h/2,z,3.1,h,3,a,facade)
 box(city,0x999489,x,h+.15,z,1.32,.3,1,a)
 }
 for(let i=-4;i<=4;i++){
 let x=i*2.45
 box(city,0xa79a84,x,1,12.4,2.43,2,1.2)
 label(city,['종로약국','서울안경','종로서점','인사동','종 로','낙원상가','사진관','전통찻집','종로한의원'][i+4],x,1.06,11.77,2.32,.41,['#165941','#8f2e25','#132e4c'][(i+6)%3],'#ffffff',P)
 for(let k=-2;k<=2;k++)box(city,0x355362,x+k*.45,.39,11.76,.42,.76,.09)
 }
 box(city,0x444645,0,-.02,10.32,28,.08,2.7)
 for(let i=-8;i<=8;i++)box(city,0xffdd88,i,.025,10.5,.65,.01,.036)
 for(let s of [-1,1]){
 const wall=group(0,0);foreground.push(wall)
 box(wall,0xb5aea2,s*5.46,.34,7.62,7.41,.68,.26)
 box(wall,0x363839,s*5.46,.73,7.62,7.41,.109,.39)
 for(let i=0;i<6;i++){
 let x=s*(2.4+i*1.11)
 pole(wall,0x383834,x,1.12,7.62,.026,.78)
 box(wall,0x414443,x,1.44,7.62,1.13,.05,.055)}
 }
 for(let i=0;i<2;i++){
 const bus=group(0,0);foreground.push(bus)
 let x=i?3.34:-3.65,z=i?9.75:10.75
 box(bus,i?0x1470bc:0x559942,x,.418,z,2.64,.67,.68)
 for(let j=0;j<8;j++)box(bus,0x142936,x-.99+j*.29,.56,z-.345,.27,.28,.02)
 for(let j of [-1,1])obj(bus,rod,material(0x272627),x+j*.88,.144,z,.144,.74,.144).rotation.x=P/2
 label(bus,i?'  143  ':'  7025  ',x,.3,z-.35,.72,.15,'#16272e','#ffd665',P)
 }
 const bark=tex(128,256,(c,w,h)=>{c.fillStyle='#574638';c.fillRect(0,0,w,h);for(let i=0;i<550;i++){c.fillStyle=i%2?'#28222277':'#cbb78655';c.fillRect(r()*128,r()*256,1+r()*3,6+r()*39)}})
 const crowns=[['#254733','#547429','#9aa642','#c0b93f'],['#694421','#b37c19','#efb025','#ffdc63'],['#633326','#ad4320','#d86321','#ffac42']].map(colors=>{
 let map=tex(384,384,c=>{
 for(let j=0;j<105;j++){
 let a=r()*6.28,d=Math.sqrt(r())*141,x=192+d*cos(a),y=192+d*sin(a)
 for(let i=0;i<125;i++){
 let u=x+(r()-.5)*67,v=y+(r()-.5)*58
 c.fillStyle=colors[Math.min(3,Math.floor((y+32-v)/22+r()*.93))]
 c.beginPath();c.ellipse(u,v,1+r()*6,2+r()*3,r()*P,0,7);c.fill()
 }}
 })
 return new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.43})
 })
 for(let i=0;i<27;i++){
 let u=i*2.4,x=i<21?sin(u)*7.8:[-3.2,3.55,-3.96,3.84,-2.8,3][i-21],z=i<21?cos(u)*7.8:[1.12,2.1,-3.24,-1.79,5.78,5.9][i-21]
 if(Math.abs(x)<2.8)continue
 const p=group(x,z,.49)
 shade(x+.34,z-.39,2.7,2.1)
 obj(p,rod,material(0xffffff,bark),0,1.29,0,.137,2.58,.14)
 for(let j=0;j<6;j++){
 let a=j*2.4,l=.69+r()*.85,v=new V(l*cos(a),.92+r()*.96,l*sin(a))
 let branch=obj(p,rod,material(0x574332),v.x/2,1.36+v.y/2,v.z/2,.044,v.length(),.044)
 branch.quaternion.setFromUnitVectors(new V(0,1,0),v.clone().normalize())
 for(let k=0;k<2;k++){
 let o=obj(p,pl,crowns[i%3],v.x,v.y+1.4+.31*k,v.z,2.45,2.24,1,k*1.35)
 o.rotation.x=-.3;treeCrowns.push(o)}
 }
 }
 for(let s of [-1,1])for(let i=0;i<3;i++){
 let x=s*4.7,z=-4+i*4,p=group(x,z,.83)
 shade(x,z,1.9,.95)
 for(let j=0;j<4;j++){
 box(p,0x79462c,0,.29,j*.087-.14,1.4,.052,.078)
 box(p,0x995436,0,.35+j*.07,-.195,1.4,.059,.045)}
 for(let k of [-.51,.51])box(p,0x283132,k,.155,0,.065,.31,.39)
 pole(p,0x2a3031,.96,1,-.21,.037,2)
 box(p,0x262827,.96,2.21,-.21,.31,.06,.31)
 box(p,0xfcecc9,.96,2.05,-.21,.24,.28,.24)
 }
 // Batch within each landmark to keep independent occlusion.
 for(let p of objects){
 let sets=new Map()
 for(let o of [...p.children]){
 if(treeCrowns.includes(o)||o.material.transparent)continue
 if(!sets.has(o.material))sets.set(o.material,[])
 sets.get(o.material).push(o)}
 for(let [m,list] of sets)if(list.length>1){
 let gs=list.map(o=>{o.updateMatrix();p.remove(o);return o.geometry.clone().applyMatrix4(o.matrix)})
 p.add(new T.Mesh(mergeGeometries(gs),m));gs.forEach(g=>g.dispose())
 }}
 const clear=(a,b)=>blocks.every(({x,z,r})=>{
 let dx=b.x-a.x,dz=b.z-a.z,k=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)))
 return Math.hypot(a.x+dx*k-x,a.z+dz*k-z)>=r
 })
 const inside=v=>Math.abs(v.x)<5.9&&Math.abs(v.z)<6.61&&clear(v,v)
 function path(a,b){
 if(!inside(b))return []
 if(clear(a,b))return [b.clone()]
 let queue=[{v:a,path:[]}],seen=new Set()
 for(let node of queue){
 if(clear(node.v,b))return [...node.path,b.clone()]
 for(let [x,z] of [[.45,0],[-.45,0],[0,.45],[0,-.45]]){
 let v=new V(node.v.x+x,0,node.v.z+z),key=v.x.toFixed(2)+','+v.z.toFixed(2)
 if(seen.has(key)||!inside(v)||!clear(node.v,v))continue
 seen.add(key);queue.push({v,path:[...node.path,v]})
 }}
 return []
 }
 // World-space bounds are static. Pad them for the width of the rabbit,
 // moving ears and leaves so a clear centre line also protects the silhouette.
 const occluders=foreground.map(object=>({
  object,bounds:new T.Box3().setFromObject(object,true).expandByScalar(.42)
 }))
 const sight=new T.Ray(),intersection=new V(),point=new V()
 function blocksView(bounds,eye,target,height){
  point.copy(target);point.y+=height
  sight.origin.copy(eye)
  sight.direction.subVectors(point,eye).normalize()
  return bounds.containsPoint(eye)||(sight.intersectBox(bounds,intersection)!==null&&
   intersection.distanceToSquared(eye)<=point.distanceToSquared(eye))
 }
 let high=1
 return {inside,path,clear,hidden:()=>occluders.filter(({object})=>!object.visible).length,quality(q){high=q;blades.setDrawRange(0,Math.floor(verts.length/9*[.28,.6,1][q])*3)},update(cam,t,hero,weed){
 let a=cam.position,b=hero
 for(const {object,bounds} of occluders){
  object.visible=!(blocksView(bounds,a,hero,.28)||blocksView(bounds,a,hero,1.02)||blocksView(bounds,a,weed,.18))
 }
 treeCrowns.forEach((o,i)=>{o.visible=(high===2||i%2===0)&&o.parent.position.z* (a.z-b.z) < (a.z-b.z)*a.z+2;if(o.visible)o.rotation.z=.022*sin(t*1.4+i)})
 }}
}
