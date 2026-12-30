import * as T from 'three'
export function harvestFX(scene){
 const particles=[],dummy=new T.Object3D(),color=new T.Color()
 const bits=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshLambertMaterial(),52)
 const rays=new T.InstancedMesh(new T.OctahedronGeometry(),new T.MeshBasicMaterial({color:0xfffcb7}),14)
 const ring=new T.Mesh(new T.RingGeometry(.94,1,52),new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0xffef92,side:T.DoubleSide}))
 ring.rotation.x=-Math.PI/2
 scene.add(bits,rays,ring)
 bits.frustumCulled=rays.frustumCulled=false
 function clear(){bits.visible=ring.visible=rays.visible=false}
 clear()
 function burst(at,perfect,level){
  particles.length=0
  bits.position.copy(at);rays.position.copy(at);ring.position.copy(at);ring.position.y=.082
  bits.count=level===0?32:52
  for(let i=0;i<bits.count;i++){
   let leaf=i%3===0,theta=i*2.4,v=(.46+Math.random()*1.31)*(perfect?1:.83)
   particles.push({leaf,theta,v,up:1.03+Math.random()*(leaf?2.64:1.53),spin:Math.random()*19+6})
   bits.setColorAt(i,color.setHex(leaf?[0xb7ed34,0x359f32,0x72da33][i%5%3]:[0xac642d,0xeaa459,0x774125,0x905839][i%4]))
  }
  bits.instanceColor.needsUpdate=true
  rays.count=perfect?14:9
 }
 function draw(t,dir){
  if(t<0||t>.84){clear();return}
  bits.visible=true
  particles.forEach(({leaf,theta,v,up,spin},i)=>{
   let dist=.046+v*t*(1-.41*t)
   const y=.08+t*(up-(leaf?4.86:6.25)*t)
   dummy.position.set(Math.cos(theta)*dist,y,Math.sin(theta)*dist*.68)
   dummy.rotation.set(t*spin,theta+t*8,theta+t*6)
   dummy.scale.set(leaf?.019:.025,leaf?.057:.027,leaf?.007:.021).multiplyScalar(Math.min(1,Math.max(y*15,0)))
   dummy.updateMatrix();bits.setMatrixAt(i,dummy.matrix)
  })
  bits.instanceMatrix.needsUpdate=true
  rays.visible=ring.visible=t<.29
  const u=Math.min(1,t/.29)
  ring.scale.setScalar(.12+.56*(1-(1-u)**3));ring.material.opacity=(1-u)**2
  for(let i=0;i<rays.count;i++){
   let a=i*2.4,rad=.105+.51*u*(1+i%3*.18)
   dummy.position.set(Math.cos(a)*rad,.19+Math.sin(a)*rad*.65,.11*dir)
   dummy.rotation.set(0,0,a)
   dummy.scale.set(.137*(1-u),.018*(1-u),.01)
   dummy.updateMatrix();rays.setMatrixAt(i,dummy.matrix)
  }
  rays.instanceMatrix.needsUpdate=true
 }
 return {clear,burst,draw}
}
