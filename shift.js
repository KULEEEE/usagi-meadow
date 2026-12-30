const el=id=>document.getElementById(id)
// Keep the original career key for returning players.
const key='meadow.career.6'
let career={pay:0,best:0,seeds:0},saved=true
try{Object.assign(career,JSON.parse(localStorage.getItem(key)))}catch{saved=false}
const rank=()=>Math.min(5,1+Math.floor(career.pay/30))
export const job={active:false}
let deadline,freeze,stamp
export const left=()=>deadline-performance.now()
export function begin(active){
 Object.assign(job,{active,n:0,heavy:0,perfect:0,combo:0,peak:0,bonus:0,gold:0,level:rank(),total:0,pay:0})
 deadline=performance.now()+45000
 el('ledger').hidden=true
 el('clock').hidden=!active
 el('start').hidden=active
 el('home').hidden=!active
 el('start').textContent='Lv.'+rank()+'　45초 알바 시작 ›'
 el('reset').textContent=active?'알바 다시 시작':'처음부터'
 stamp=''
}
export function freezeTime(){freeze=performance.now()}
export function thaw(){if(job.active)deadline+=performance.now()-freeze}
export function score(perfect,heavy,gold){
 const s=job
 if(!s.active)return ''
 s.n++
 s.heavy+=+heavy
 s.perfect+=+perfect
 s.gold+=+gold
 s.combo=perfect?s.combo+1:0
 s.peak=Math.max(s.peak,s.combo)
 const bonus=perfect&&s.combo%3===0?2:0
 s.bonus+=bonus
 const gain=1+Number(heavy)+Number(perfect)+3*Number(gold)+bonus
 s.pay+=gain
 return (gold?'황금 씨앗! ':'')+(perfect?'완벽 ×'+s.combo:'쏙!')+'　+'+gain+'장'
}
export function updateClock(){
 const s=job,sec=Math.max(0,Math.ceil(left()/1000))
 const text=(sec?sec+'초':'마지막!')+'　'+s.n+' / 10포기　'+s.pay+'장　'+s.combo+'콤보'
 if(text!==stamp){
  el('clock').textContent=stamp=text
  el('clock').style.color=sec<=8?'#bd3719':'#275844'
 }
}
export function settle(){
 const s=job
 if(!s.active)return
 s.active=false
 const extra=s.n>=10?4+s.level:0
 s.total=s.pay+extra
 const record=s.n>career.best
 career.pay+=s.total;career.cash+=s.total
 career.best=Math.max(career.best,s.n)
 career.seeds+=s.gold
 try{localStorage.setItem(key,JSON.stringify(career))}catch{saved=false}
 el('clock').hidden=true
 el('ledger').hidden=false
 el('title').textContent=(s.n>=10?'의뢰 성공!':'알바 끝!')+'　'+s.n+'포기'
 el('receipt').textContent='일반 '+(s.n-s.heavy)+' · 굵은 풀 '+s.heavy+'　+'+(s.n+s.heavy)+'장\n완벽 '+s.perfect+' · 최대 '+s.peak+'콤보　+'+(s.perfect+s.bonus)+'장\n황금 씨앗 '+s.gold+'　+'+3*s.gold+'장\n의뢰 보너스　+'+extra+'장'
 el('total').textContent='보수　'+s.total+'장'
 el('career').textContent=(record?'신기록! ':'최고 ')+career.best+'포기 · 씨앗 '+career.seeds+'개\nLv.'+rank()+' · 누적 '+career.pay+'장'+(rank()<5?' · 승급까지 '+(30-career.pay%30)+'장':' · 달인')+(saved?'':'\n이 기기에서는 임시 저장만 가능해요')
}

export const bag=career
Object.assign(bag,{cash:bag.cash??bag.pay,gear:bag.gear||[0,0,0],visited:!!bag.visited})
export function save(){
 try{localStorage.setItem(key,JSON.stringify(bag))}catch{saved=false;el('market').title='저장 실패'}
}
export function grant(amount,seeds=0){
 bag.pay+=amount;bag.cash+=amount;bag.seeds+=seeds;save()
 el('start').textContent='Lv.'+rank()+'　45초 알바 ›'
}
export function store(){
 el('shelf').replaceChildren()
 el('balance').textContent='보수 '+bag.cash+'장 · 황금 씨앗 '+bag.seeds+'개'
 const names=['장갑','운동화','바구니']
 bag.gear.forEach((n,i)=>{
  let price=[4,10,24,48][n],seed=n===3?1:0
  const button=document.createElement('button')
  button.id='gear'+i
  button.textContent=names[i]+' Lv.'+n+'　'+(price?price+'장'+(seed?' + 씨앗 1':''):'최고')
  button.disabled=!price||bag.cash<price||bag.seeds<seed
  button.onclick=()=>{bag.cash-=price;bag.seeds-=seed;bag.gear[i]++;save();store()}
  el('shelf').append(button)
 })
}
