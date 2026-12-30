import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import plan from './mobile.json'
export const weeds=['Sprout','Thistle','GoldSeed','Foxtail','Daisy','Clover']
const extra=[[3.84,-1.79],[-2.8,5.78],[3,5.9],[-6.9,-5.4],[-7,4.1],[6.92,4.43],[6.8,-5.42],[-4.72,-6.86],[4.63,-6.88],[0,-7.89],[-6.8,.21],[7,.2]]
export async function loadSeoul(world,url='park.glb'){
 const {scene}=await new GLTFLoader().loadAsync(window.assets?.[url]||url)
 const items={},circles=[],solids=[],canHide=[],trees=[],bundles=[]
 const treeNames=['Ginkgo','Maple','SummerTree']
 const v=new T.Vector3(),ray=new T.Ray(),box=new T.Box3()
 for(const n of Object.keys(plan)){
  const mesh=scene.getObjectByName(n)
  if(/^(Jongno|Bus)/.test(n))continue
  if(!mesh?.isMesh)throw Error('Missing Seoul mesh '+n)
  items[n]=mesh
 }
 let streetReady=false,loading=false
 async function street(){
  if(streetReady||loading)return
  loading=true
  try{
   const block=(await new GLTFLoader().loadAsync(window.assets?.['street.glb']||'street.glb')).scene
   block.traverse(o=>{
    if(!o.isMesh)return
    o.material=mat;o.receiveShadow=true;o.castShadow=o.name!=='JongnoRoad'
    if(o.castShadow)canHide.push([o,new T.Box3().setFromObject(o)])
   })
   scene.add(block);streetReady=true
  }finally{loading=false}
 }
 const map=items.Ground.material.map
 map.anisotropy=2
 const mat=new T.MeshLambertMaterial({map})
 items.Ground.material.dispose()
 const rect=(x,z,a,b)=>solids.push([x-a,z-b,x+a,z+b])
 rect(-4.86,7.65,4.28,.48);rect(4.86,7.65,4.28,.48)
 rect(0,12.4,11.03,1.14)
 for(const [n,{x,z}] of Object.entries(plan)){
  if(n.startsWith('Bus'))rect(x,z,n==='BusStop'?.32:1.35,n==='BusStop'?.12:.5)
 }
 for(const [n,o] of Object.entries(items)){
  o.material=mat;o.receiveShadow=true;o.castShadow=n!=='Ground'&&n!=='JongnoRoad'
  const {x,z,radius:r}=plan[n]
  if(weeds.includes(n)||treeNames.includes(n)){o.removeFromParent();continue}
  if(n.startsWith('Bus')&&n!=='BusStop')rect(x,z,1.35,.435)
  else if(n==='Palgakjeong'||n==='Wongaksa')circles.push([x,z,r])
  else if(n==='GearShop')rect(x,z,1.16,1.37)
  else if(n!=='Samilmun'&&r)rect(x,z,r,r)
  if(o.castShadow)canHide.push([o,new T.Box3().setFromObject(o)])
 }
 function batch(n,points){
  if(!points.length)return
  const m=new T.InstancedMesh(items[n].geometry,mat,points.length),t=new T.Object3D()
  m.name=n+'Batch';m.castShadow=!weeds.includes(n)
  points.forEach(([x,z,yaw=0,k=1],i)=>{
   t.position.set(x,0,z);t.rotation.y=yaw;t.scale.setScalar(k);t.updateMatrix()
   m.setMatrixAt(i,t.matrix)
   if(treeNames.includes(n)){
    rect(x,z,.27,.27)
    trees.push({m,i,matrix:t.matrix.clone(),aabb:box.setFromCenterAndSize(v.set(x,2.18*k,z),new T.Vector3(2.8*k,3.8*k,2.8*k)).clone(),visible:true})
   }
  })
  m.computeBoundingSphere();scene.add(m);bundles.push(m);return m
 }
 treeNames.forEach(n=>batch(n,[[plan[n].x,plan[n].z],...extra.flatMap(([x,z],j)=>['Ginkgo','Maple','Ginkgo','SummerTree'][j%4]===n?[[x,z,j*2.4,.87]]:[])]))
 world.add(scene)
 const zero=new T.Matrix4().makeScale(0,0,0)
 let count=0
 function update(camera,hero,plant){
  count=0
  function blocked(aabb){
   for(const target of [hero,plant]){
    if(!target)continue
    v.copy(target);v.y+=target===hero ? .56 : .12
    ray.origin.copy(camera.position);ray.direction.subVectors(v,ray.origin)
    const length=ray.direction.length()
    ray.direction.normalize()
    if(aabb.containsPoint(ray.origin)||(ray.intersectBox(aabb,v)&&v.distanceTo(ray.origin)<length-.08))return true
   }
   return false
  }
  for(const [o,aabb] of canHide){o.visible=!blocked(aabb);if(!o.visible)count++}
  for(const t of trees){
   const visible=!blocked(t.aabb)
   if(!visible)count++
   if(visible===t.visible)continue
   t.m.setMatrixAt(t.i,visible?t.matrix:zero);t.m.instanceMatrix.needsUpdate=true;t.visible=visible
  }
 }
 function walkable(x,z,pad=.18){
  if(Math.abs(x)>12.45||z< -11.85||z>13.82)return false
  if(z>7.2&&z<8.1&&Math.abs(x)>.39&&Math.abs(x)<9.48)return false
  return !circles.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r+pad)&&!solids.some(([a,b,c,d])=>x>a-pad&&x<c+pad&&z>b-pad&&z<d+pad)
 }
 function inside(a){return walkable(a.x,a.z)}
 function clear(a,b){
  const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.075))
  for(let i=0;i<=n;i++)if(!walkable(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false
  return true
 }
 // On-demand routing for taps. A cached 0.32-unit grid is built on first detour.
 let grid
 function path(a,b){
  if(!inside(b)||!inside(a))return []
  if(clear(a,b))return [b.clone()]
  const N=83
  if(!grid)grid=Array.from({length:N*N},(_,i)=>{
   const p=new T.Vector3((i%N-40)*.32,0,(Math.floor(i/N)-38)*.32)
   return inside(p)?p:null
  })
  const queue=[],prev=new Int32Array(grid.length).fill(-1)
  for(let i=0;i<grid.length;i++)if(grid[i]&&a.distanceToSquared(grid[i])<.36&&clear(a,grid[i])){queue.push(i);prev[i]=-2}
  for(let h=0;h<queue.length;h++){
   const i=queue[h],p=grid[i]
   if(p.distanceToSquared(b)<.64&&clear(p,b)){
    const rev=[b.clone()]
    for(let j=i;j>=0;j=prev[j])rev.push(grid[j])
    const out=[]
    for(let at=a,k=rev.length-1;k>=0;){
     let j=0;while(j<k&&!clear(at,rev[j]))j++
     at=rev[j];out.push(at.clone());k=j-1
    }
    return out
   }
   for(const j of [i-1,i+1,i-N,i+N])if(grid[j]&&prev[j]===-1&&p.distanceToSquared(grid[j])<.11&&clear(p,grid[j])){
    prev[j]=i;queue.push(j)
   }
  }
  return []
 }
 function quality(q){map.anisotropy=q===2?4:1;map.needsUpdate=true}
 function sprout(n){
  if(!weeds.includes(n))throw Error(n)
  const m=items[n].clone();m.position.set(0,0,0);return m
 }
 function dispose(){
  scene.removeFromParent();bundles.forEach(m=>m.dispose())
  Object.values(items).forEach(o=>o.geometry.dispose());mat.dispose();map.dispose()
 }
 return {street,get loading(){return loading},get loaded(){return streetReady},scene,items,solids,circles,walkable,inside,path,clear,quality,update:(cam,t,a,b)=>update(cam,a,b),hidden:()=>count,sprout,scatter:(n,points)=>{if(!weeds.includes(n))throw Error(n);return batch(n,points)},dispose}
}
