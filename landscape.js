import * as T from 'three'
export function meadow(scene){
 let seed=239,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const {cos,sin,PI}=Math
 function texture(n,paint){
 const c=document.createElement('canvas');c.width=c.height=n;paint(c.getContext('2d'),n)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map
 }
 const soft=texture(128,(c,n)=>{
 let g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#fff');g.addColorStop(.4,'#ffffffae');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,n,n)
 })
 scene.background=texture(256,(c,n)=>{
 let g=c.createLinearGradient(0,0,0,60);g.addColorStop(0,'#66cff9');g.addColorStop(1,'#fff9d7');c.fillStyle=g;c.fillRect(0,0,n,n)
 })
 scene.fog=new T.FogExp2(0xfffbe7,.059)
 const floor=texture(1536,(c,n)=>{
 c.fillStyle='#9ed464';c.fillRect(0,0,n,n)
 for(let i=0;i<460;i++){
 let x=rand()*n,y=rand()*n,r=16+rand()*148
 let g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,['#33795d88','#fff674aa','#489e49bb','#fffba9aa'][i%4]);g.addColorStop(1,'#93cd5400');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 for(let j=0;j<22;j++){
 let x=rand()*n,y=rand()*n
 for(let k=0;k<26;k++){
 let u=x+rand()*200,v=y+rand()*130,r=23+rand()*48
 let g=c.createRadialGradient(u,v,0,u,v,r)
 g.addColorStop(0,'#245d5327');g.addColorStop(1,'#29645400');c.fillStyle=g;c.fillRect(u-r,v-r,r*2,r*2)
 }
 }
 for(let i=0;i<38000;i++){
 c.fillStyle=i%2?'#3b884433':'#ffff994a';c.beginPath();c.ellipse(rand()*n,rand()*n,rand()*5+.5,1.3,rand()*2,0,7);c.fill()
 }
 })
 const tile=new T.Mesh(new T.PlaneGeometry(14,14),new T.MeshBasicMaterial({map:floor}));tile.rotation.x=-PI/2;scene.add(tile)
 const geo=[new T.SphereGeometry(1,9,6),new T.BoxGeometry(),new T.CylinderGeometry(.72,1,1,9),new T.SphereGeometry(1,7,4),new T.PlaneGeometry(2,2),new T.CylinderGeometry(.6,1,1,4)]
 const lists=geo.map(()=>[]),o=new T.Object3D()
 function add(i,c,x,y,z,a,b,d,ang=0,tilt=0){
 o.position.set(x,y,z);o.scale.set(a,b,d);o.rotation.set(i===4?-PI/2:0,ang,tilt,'YXZ');o.updateMatrix()
 lists[i].push([o.matrix.clone(),c])
 }
 for(let i=0;i<17;i++){
 let x=i*2-16
 add(0,0x489eb2,x,-1,-14,3.8,2+rand()*2,3)
 add(0,0x65be88,x,-1.2,-10,2.7,1.5+rand()*1.2,2.2)
 for(let k=0;k<4;k++)add(0,0xffffff,x+rand(),2+rand()*.5,-15,1,.36,.8)
 }
 for(let i=0;i<62;i++){
 let u=i*PI/31,x=6.2*sin(u),z=6.2*cos(u)
 if(z>3.9)continue
 add(1,0xc58c63,x,.21,z,.116,.45,.12,u)
 add(0,0xffdfac,x,.44,z,.091,.051,.09)
 for(let y of [.13,.31])add(1,0xf4c68b,x,y,z,.67,.073,.059,u)
 add(4,0x336945,x,.006,z,.43,.48,1)
 for(let k=0;k<3;k++)add(0,[0x49a967,0x84bc48,0x5ec075][k],x*1.06+rand()*.38,.05,z*1.06,.58,rand()*.47+.12,.48)
 if(i%7===0||i===33){
 let a=x*1.25,b=z*1.25
 add(2,0x975a40,a,.79,b,.19,1.65,.19)
 for(let s of [-1,1])add(2,0xb57847,a+s*.27,1.05,b,.082,.98,.082,0,-s*.8)
 for(let k=0;k<14;k++){
 let y=rand(),r=.91*(1-y*.65)
 add(0,[0x348564,0x53a652,0x7fbd42,0xa4d84b][Math.floor(y*4)],a+cos(k*4)*r,1.11+y,b+sin(k*4)*r,.56,.45,.57)
 }
 }
 }
 let verts=[],cols=[],c=new T.Color()
 for(let i=0;i<4300;i++){
 let x=rand()*11-5.5,z=rand()*11-5.5,h=(.028+rand()*.056)*(1+.48*sin(5*x+z)*cos(4*z))
 for(let j=-1;j<=1;j++){
 let a=x+j*.018,b=z+rand()*.024
 verts.push(a-.01,0,b,a+.01,0,b,a+j*.035,h*(1-.32*Math.abs(j)),b+.014)
 c.setHex(i%3?0x61a342:0x489947);cols.push(c.r,c.g,c.b,c.r,c.g,c.b)
 c.setHex(i%2?0xdbef72:0xa6df54);cols.push(c.r,c.g,c.b)
 }
 if(i%14===0){
 let color=[0xfffbea,0xffb6b4,0xffde5d,0xfffce9,0xd4acff][i%5]
 add(4,0x507638,x,.004,z,.098,.093,1)
 for(let j=0;j<5;j++){
 let a=j*1.257
 add(3,color,x+sin(a)*.031,h+.034,z+cos(a)*.031,.021,.014,.032,a)
 }
 add(3,0xffab29,x,h+.044,z,.021,.018,.021)
 add(5,0x59a039,x,h*.5,z,.006,h+.05,.006)
 }
 }
 // A small mill beyond the fence.
 const mill=new T.Group();scene.add(mill);mill.position.set(1.24,.87,-8.18)
 add(2,0xffedc6,1.24,.5,-8.7,.41,1.22,.41)
 add(2,0xd96742,1.24,1.19,-8.7,.43,.17,.43)
 add(0,0xd96742,1.24,1.24,-8.7,.37,.23,.37)
 add(1,0x884639,1.24,.22,-8.298,.19,.42,.07)
 add(0,0x804436,1.24,.42,-8.298,.096,.106,.04)
 add(0,0x965441,1.24,.69,-8.34,.085,.084,.04)
 add(0,0xffdc79,1.24,.69,-8.295,.065,.064,.028)
 for(let i=0;i<4;i++){
  let a=i*PI/2,b=new T.Mesh(new T.BoxGeometry(.117,.49,.038),new T.MeshLambertMaterial({color:0xfff8e1}))
  b.rotation.z=-a;b.position.set(sin(a)*.31,cos(a)*.31,0);mill.add(b)
 }
 add(0,0xbd6349,1.24,.87,-8.14,.092,.092,.07)
 const wind={value:0},grass=new T.BufferGeometry()
 grass.setAttribute('position',new T.Float32BufferAttribute(verts,3));grass.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 let mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{s.uniforms.time=wind;s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=position.y*.34*sin(position.z*3.+time*2.+position.x*5.);')}
 scene.add(new T.Mesh(grass,mat))
 let batches=lists.map((l,i)=>{
 let mat=i===4?new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,opacity:.42}):new T.MeshLambertMaterial()
 if(i===3)mat.onBeforeCompile=s=>{s.uniforms.time=wind;s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <project_vertex>','transformed.x+=.009*sin(time*2.+instanceMatrix[3].x*5.+instanceMatrix[3].z*3.)/length(instanceMatrix[0].xyz);\n#include <project_vertex>')}
 let m=new T.InstancedMesh(geo[i],mat,l.length);m.frustumCulled=false
 l.forEach(([a,b],k)=>{m.setMatrixAt(k,a);m.setColorAt(k,c.setHex(b))});scene.add(m);return m
 })
 const frustum=new T.Frustum(),vp=new T.Matrix4()
 for(let list of lists)for(let a of list){
 let v=a[0].elements
 a.push(new T.Sphere(new T.Vector3(v[12],v[13],v[14]),a[0].getMaxScaleOnAxis()*1.4+.075))
 }
 let quality=1
 function update(camera,t,shadowPass=false){
 mill.rotation.z=t*.49;wind.value=t
 frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 batches.forEach((m,i)=>{
  let n=0
  lists[i].forEach(([matrix,color,s],k)=>{
   if(i===3&&Math.floor(k/6)%4>quality+1||i===5&&k%4>quality+1)return
   if(!shadowPass&&!frustum.intersectsSphere(s))return
   m.setMatrixAt(n,matrix);m.setColorAt(n++,c.setHex(color))
  })
  m.count=n;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
 })
 }
 return {soft,wind,update,quality(q){quality=q;grass.setDrawRange(0,[16020,26640,38700][q])}}
}
