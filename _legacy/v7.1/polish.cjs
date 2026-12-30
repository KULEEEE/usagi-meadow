// Rebuild from the original v2 GLB, preserving authored pivots.
const fs=require('fs'),src=fs.readFileSync(process.argv[2]),end=20+src.readUInt32LE(12),j=JSON.parse(src.subarray(20,end)),blocks=[src.subarray(end+8)]
let size=blocks[0].length
const sat=x=>Math.max(0,Math.min(1,x)), sq=x=>x*x
for(let n of j.nodes){
 if(n.mesh==null)continue
 let name=n.name.split('.')[0]
 if(!['Belly','Marshmallow','Petal ear','Eye','Foot','Paw'].includes(name))continue
 for(let p of j.meshes[n.mesh].primitives){
 let a=j.accessors[p.attributes.POSITION],v=j.bufferViews[a.bufferView],buf=Buffer.alloc(4*a.count)
 a.min=[Infinity,Infinity,Infinity];a.max=a.min.map(x=>-x)
 for(let k=0;k<a.count;k++){
 let pos=(v.byteOffset||0)+(a.byteOffset||0)+k*12
 let [x,y,z]=[0,4,8].map(i=>blocks[0].readFloatLE(pos+i)),c=[1,.8,.42]
 if(name==='Marshmallow'){
 let blush=Math.exp(-sq((Math.abs(x)-.454)/.163)-sq((y-1.137)/.124))*sat(z*5)
 let ao=sat((1.06-y)*2.5)
 x*=1+.026*Math.exp(-sq((y-1.12)/.19))*sat((Math.abs(x)-.53)*5)
 c=[1-.15*ao,.842-.545*blush-.23*ao,.485-.22*blush-.16*ao]
 }else if(name==='Petal ear'){
 let u=(y-1.838)/.89
 let pink=sat((z+.03)*10)*sat((.85-sq((Math.abs(x)-.165)/.105)-sq((u-.52)/.49))*8)
 x+=Math.sign(x)*.048*u*u;z+=.044*Math.sin(u*3.14)
 c=[1,.815-.6*pink,.45-.19*pink]
 }else if(name==='Belly'){
 let ao=sat((y-.46)*3),cream=sat(z*4)*Math.exp(-sq(x/.33)-sq((y-.41)/.23))
 x*=1.04-.09*(y-.37);c=[1-.3*ao,.785-.38*ao+.16*cream,.39-.23*ao+.32*cream]
 }else if(name==='Eye'){
 let amber=sat((1.33-y)*10);c=[.018+.132*amber,.007+.043*amber,.018+.011*amber]
 }else c=[1,.8+.08*y,.45+.06*y]
 ;[x,y,z].forEach((f,i)=>{blocks[0].writeFloatLE(f,pos+4*i);a.min[i]=Math.min(a.min[i],f);a.max[i]=Math.max(a.max[i],f);buf[4*k+i]=Math.round(255*sat(c[i]))});buf[4*k+3]=255
 }
 let idx=j.bufferViews.push({buffer:0,byteOffset:size,byteLength:buf.length,target:34962})-1
 p.attributes.COLOR_0=j.accessors.push({bufferView:idx,componentType:5121,normalized:true,count:a.count,type:'VEC4'})-1
 blocks.push(buf);size+=buf.length
 if(name==='Petal ear')p.material=5
 }
}
for(let i of [0,2,5])Object.assign(j.materials[i].pbrMetallicRoughness,{baseColorFactor:[1,1,1,1],roughnessFactor:i===2?.27:.85})
j.buffers[0].byteLength=size
let str=JSON.stringify(j),json=Buffer.from(str+' '.repeat((4-Buffer.byteLength(str)%4)%4))
const words=(...v)=>Buffer.from(new Uint32Array(v).buffer)
fs.writeFileSync('usagi.glb',Buffer.concat([words(0x46546c67,2,28+json.length+size,json.length,0x4e4f534a),json,words(size,0x004e4942),...blocks]))
