import * as T from 'three'
import {weeds} from './seoul.js'
import {bag,grant} from './shift.js'

export function garden(city){
 const plants=[],batches=[],dummy=new T.Object3D()
 let charge=0,fever=0
 function place(x,z,k){
  if(![-1,1].every(d=>city.walkable(x,z+d*.325,.25))||!city.walkable(x,z,.32))return
  const p=new T.Vector3(x,0,z)
  if(plants.some(a=>a.p.distanceTo(p)<.49))return
  plants.push({p,k,wait:0})
 }
 ;[[.54,4.62],[-.17,3.24],[.52,3.54],[-.85,4.2],[-1.2,3.48],[1.2,4.25],[1.06,3.03],[-.6,2.55],[.08,2.37]].forEach(([x,z],i)=>place(x,z,[0,4,2,5,1,0,3,4,0][i]))
 for(let i=0;i<60;i++){
  const x=(i%8-3.5)*2.02+Math.sin(i)*.55,z=Math.floor(i/8)*1.84-7.45
  place(x,z,(i*5+1)%6)
  if(i%2===0)place(x+.59,z+.23,3)
 }
 for(let i=-5;i<=5;i++)if(i)place(i*1.76,8.58,Math.abs(i)%6)
 weeds.forEach((name,k)=>{
  const group=plants.filter(a=>a.k===k)
  const mesh=city.scatter(name,group.map(a=>[a.p.x,a.p.z,0,.82]))
  mesh.frustumCulled=false
  group.forEach((a,i)=>{a.i=i;a.mesh=mesh})
  batches.push(mesh)
 })
 function nearest(pos){
  let best=null,d=Infinity
  for(const a of plants)if(!a.wait){
   const r=pos.distanceToSquared(a.p)
   if(r<d){best=a;d=r}
  }
  return best
 }
 const frustum=new T.Frustum(),projection=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),.45)
 function tick(dt,selected,active,cam){
  frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  for(const m of batches)m.count=0
  fever=Math.max(0,fever-dt)
  for(const a of plants){
   if(a.wait)a.wait=Math.max(0,a.wait-dt)
   if(a.wait||a===selected||active)continue
   sphere.center.copy(a.p)
   if(!frustum.intersectsSphere(sphere))continue
   dummy.position.copy(a.p);dummy.scale.setScalar(.82);dummy.updateMatrix()
   a.mesh.setMatrixAt(a.mesh.count++,dummy.matrix);a.mesh.instanceMatrix.needsUpdate=true
  }
 }
 function collect(a,perfect){
  const [gloves,,basket]=bag.gear
  const radius=fever?3.6:gloves?1.55+.68*gloves:0
  const picked=plants.filter(b=>!b.wait&&b.p.distanceTo(a.p)<=radius&&city.clear(a.p,b.p))
    .sort((b,c)=>a.p.distanceTo(b.p)-a.p.distanceTo(c.p)).slice(0,fever?12:1+gloves*2)
  let cash=0,seeds=0
  for(const b of picked){
   b.wait=16
   cash+=2+basket+(b.k===1?2:0)+(b.k===2?3:0)
   if(b.k===2)seeds++
  }
  cash=(cash+(perfect?2:0))*(fever?2:1)
  grant(cash,seeds)
  if(!fever&&(charge+=perfect?2:1)>=6){charge=0;fever=14}
  return (perfect?'완벽! ':'')+picked.length+'포기 · +'+cash+'장'+(seeds?' · 씨앗 +'+seeds:'')
 }
 return {plants,nearest,tick,collect,get fever(){return fever},get charge(){return charge}}
}
