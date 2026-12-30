import * as T from 'three'

// Cache a depth pass of stationary geometry. A second, moving mask represents
// the small gaps in leaves above the paths.
export function sunlight(scene,renderer,park){
 const sky=new T.HemisphereLight(0xc2dcff,0xffb387,1.34)
 const sun=new T.DirectionalLight(0xffe0b0,2.76)
 sun.position.set(-9,10,5)
 const bounce=new T.DirectionalLight(0xffedc9,1.18)
 bounce.position.set(2,3,-6)
 scene.add(sun,bounce,sky)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.BasicShadowMap
 renderer.shadowMap.autoUpdate=false
 sun.castShadow=true
 sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.5,far:33})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.018
 sun.shadow.bias=-.00027
 let seed=538
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const c=document.createElement('canvas');c.width=c.height=512
 const g=c.getContext('2d')
 g.fillStyle='#fff';g.fillRect(0,0,512,512)
 for(let i=0;i<43;i++){
  const x=rand()*512,y=rand()*512
  for(let j=0;j<85;j++){
   const u=x+(rand()-.5)*91,v=y+(rand()-.5)*64
   g.fillStyle='rgba(0,0,0,'+(.12+.3*rand())+')'
   g.beginPath();g.ellipse(u,v,5+rand()*13,2+rand()*6,rand()*3,0,7);g.fill()
  }
 }
 const leaves=new T.CanvasTexture(c)
 leaves.wrapS=leaves.wrapT=T.RepeatWrapping
 const wind={value:new T.Vector2()},strength={value:.9}
 const detail={value:0},textures=new Set()
 park.traverse(o=>{
   if(!o.isMesh||o.material.transparent)return
   if(o.material.map)textures.add(o.material.map)
   if(o.name==='Ground'){
    let mat=new T.MeshLambertMaterial({map:o.material.map})

    mat.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 vGround;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vGround=position;');s.fragmentShader='varying vec3 vGround;\n'+s.fragmentShader;s.uniforms.detail=detail;s.uniforms.leaves={value:leaves};s.uniforms.drift=wind;s.uniforms.strength=strength
     s.fragmentShader='uniform float detail;uniform sampler2D leaves;uniform vec2 drift;uniform float strength;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 coord=vGround.xz*.24;
       float mask=texture2D(leaves,coord+drift,.95).r;
       float holes=texture2D(leaves,coord*1.82-drift,1.35).r;
       float light=smoothstep(.09,.94,mask*.75+holes*.25);
       outgoingLight*=mix(vec3(1.),mix(vec3(.37,.49,.72),vec3(1.22,1.14,1.02),light),strength);
       if(detail>.5){
         vec3 grain=texture2D(leaves,coord*19.).rgb;
         outgoingLight*=.93+.14*grain;
         outgoingLight+=vec3(.16,.093,.036)*pow(light,5.)*smoothstep(.1,.95,holes);
       }
       #include <opaque_fragment>`)
    }
    o.material=mat;o.receiveShadow=true
   }else if(o.material.isMeshLambertMaterial&&!o.material.alphaTest){
    o.castShadow=!o.name.match(/Sprout|Thistle|Seed|Foxtail|Daisy|Clover/)
    o.receiveShadow=false
   }
 })
 const disk=document.createElement('canvas')
 disk.width=disk.height=128
 const ctx=disk.getContext('2d')
 const fade=ctx.createRadialGradient(64,64,0,64,64,64)
 fade.addColorStop(0,'#fff')
 fade.addColorStop(.4,'#ffffffae')
 fade.addColorStop(1,'#ffffff00')
 ctx.fillStyle=fade
 ctx.fillRect(0,0,128,128)
 const contact=new T.CanvasTexture(disk)
 contact.colorSpace=T.SRGBColorSpace
 function ultra(on){
  renderer.shadowMap.type=on?T.PCFSoftShadowMap:T.BasicShadowMap
  detail.value=+on
  const n=on?2048:1024
  if(sun.shadow.mapSize.x!==n){
   sun.shadow.map?.dispose()
   sun.shadow.map=null
   sun.shadow.mapSize.set(n,n)
  }
  bounce.color.setHex(on?0xffdbac:0xffedc9)
  bounce.intensity=on?1.47:1.18
  park.fog.density=on?.044:.036
  for(const tex of textures){
   tex.anisotropy=on?Math.min(8,renderer.capabilities.getMaxAnisotropy()):1
   tex.needsUpdate=true
  }
  renderer.shadowMap.needsUpdate=true
  sun.intensity=2.87+.38*detail.value
 }
 return {contact,ultra,tick(t){
  wind.value.set(.008*Math.sin(t*.75),.006*Math.cos(t*.6))
 }}
}
