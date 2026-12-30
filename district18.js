import {Vector3 as V} from 'three'
export const stops=[['강남역 12번',83,-20],['달빛 커피',96,-22],['별빛 편의점',114,-22],['배달 데스크',138,-22],['테헤란로 끝',295,-20],['먹자골목',99,-61],['강남대로',21,-75],['미진프라자',80,24]]
export const blocks=[]
function row(z,dir,list){
 for(const [x,end,back,h,names] of list){
 const w=end-x,d=Math.abs(z-back)
 blocks.push({x:(x+end)/2,z:(z+back)/2,w,d,h,dir,names:names.split('|'),front:z})
 }}
row(-26,1,[
 [30,55,-55,57,'강남서점|올리브마켓|서울안경'],[59,82,-55,65,'이즈타워|준오헤어|소담약국'],
 [91,106,-55,59,'달빛 커피|뉴욕프라이즈'],[109,120,-54,52,'별빛 편의점'],[123,145,-51,56,'맥도날드|배달 데스크'],
 [151,170,-55,41,'다이소|갓텐스시'],[175,197,-52,33,'올리브영|커피빈'],[198,223,-55,62,'대진도원참치|오늘사진|뮤직룸'],
 [233,254,-51,56,'GS25|강남문고'],[255,300,-52,79,'KB손해보험|베이커리|한빛안경|금융센터'],[303,327,-52,55,'휴대폰|한우마을']])
row(30,-1,[[30,54,59,69,'서울은행|서초빌딩'],[62,103,64,82,'구레스시|미진프라자|GS25|시리우스'],[124,147,64,38,'마라탕|한강포차'],[152,170,65,78,'캠브리지|정육점'],[181,202,60,46,'플라워|도시락'],[207,251,64,80,'서울투자|책과 사람|치과|샌드위치'],[260,286,54,55,'앤젤리너스|롯데리아'],[290,318,53,56,'드림타워|부동산']])
row(-68,1,[[31,52,-100,28,'인생네컷|골목국수|오락실'],[53,77,-98,38,'포장마차|노래연습장|돈카츠'],[90,111,-94,27,'던킨|세븐일레븐|무궁화반점'],[122,145,-92,31,'피부과|만화카페|감자탕'],[149,173,-92,34,'고깃집|곱창|해금강횟집'],[175,219,-94,47,'오피스|국밥집|포토룸|방탈출'],[233,268,-96,26,'바우골 화로구이|맥주|꽃집'],[275,316,-100,44,'김밥|한식|보드게임']])
for(let z of [-94,-58,30,65])blocks.push({x:-49,z:z+14,w:47,d:28,front:z,h:50+Math.abs(z)%33,dir:1,names:['서울타워','메가박스','강남피자','패션몰']})
export const props=[[80,-16,7,2],[17,-76,2,7],[161,-16,9,1.5]]
for(let x=35;x<316;x+=14)if(Math.abs(x-80)>7&&Math.abs(x-161)>8)props.push([x,-16,1,1])
const obstacles=props.slice()
for(let j=0;j<22;j++){
 let x=32+j*12
 if(![80,161,173,86].some(v=>Math.abs(x-v)<7))obstacles.push([x,j%2?16:-15,.46,.46])
}
for(let x=32;x<193;x+=14)for(let z of [-15.2,15.2])obstacles.push([x,z,.34,.34])
export function walkable(x,z,r=.35){
 if(x< -65||x>315||z< -85||z>52)return false
 for(const b of blocks)if(Math.abs(b.x-x)<b.w/2+r&&Math.abs(b.z-z)<b.d/2+1.35+r)return false
 return !obstacles.some(([a,b,w,d])=>Math.abs(a-x)<w/2+r&&Math.abs(b-z)<d/2+r)
}
export const inside=p=>walkable(p.x,p.z)
export function clear(a,b){
 let n=Math.ceil(a.distanceTo(b)/.22)||1
 for(let i=1;i<=n;i++)if(!walkable(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false
 return true
}
export function path(a,b){
 if(!inside(b))return []
 if(clear(a,b))return [b]
 const queue=[a],prev=new Map([[a,null]]),seen=new Set()
 for(let p of queue){
 if(p.distanceToSquared(b)<25&&clear(p,b)){
 let out=[b];while(p){if(!clear(p,out[0]))out.unshift(child);var child=p;p=prev.get(p)}return out}
 for(let [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2]]){
 let q=new V(p.x+dx,0,p.z+dz),k=Math.round(q.x)*3000+Math.round(q.z)
 if(!seen.has(k)&&clear(p,q)){seen.add(k);prev.set(q,p);queue.push(q)}
 }
 }
 return []
}
