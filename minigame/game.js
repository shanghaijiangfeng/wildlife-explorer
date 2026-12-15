;(function(){
'use strict'
const mobile=typeof wx!=='undefined'&&typeof wx.createCanvas==='function'
const {areas,animals:baseAnimals,status}=mobile?require('./nature.js'):Nature
const art=mobile?require('./art.js'):WildArt
const {books,extra,hours,places,hints,times}=mobile?require('./stories.js'):WildStories
const earth=mobile?require('./earth.js'):Earth
const field=mobile?require('./fieldwork.js'):Fieldwork
const {regions}=field
const animals=baseAnimals.concat(extra)
const portraits=mobile?require('./portraits.js'):Portraits
const routes=[[0,1,2,9,10],[3,4,5,11,12],[6,7,8,13,14]]
const regionOf=i=>i<9?Math.floor(i/3):Math.floor((i-9)/2)
const slot=i=>i<9?i%3:3+(i-9)%2
const site=i=>i<9?areas[regionOf(i)][i%3+2]:places[i-9]
const where=i=>points[slot(i)]
const family=i=>books.findIndex(b=>b.ids.includes(i))
function surface(w,h){let a=mobile?wx.createCanvas():document.createElement('canvas');a.width=w;a.height=h;return a}
const screen=mobile?wx.createCanvas():document.getElementById('view')
const ctx=screen.getContext('2d')
const keyName='wild-notes-v1',start=216,points=[350,696,1056,1408,1752],end=1928
const F=Math.floor,R=Math.round,M=Math.min,X=Math.max,clamp=(x,a,b)=>X(a,M(b,x))
let canSave=true,newGame=false
function load(){
 try{let b=mobile?wx.getStorageSync(keyName):localStorage.getItem(keyName);if(b){let q=JSON.parse(b);if(q.v===1)return q}}
 catch(e){canSave=false}
 newGame=true
 return {v:1,zone:0,positions:[start,start,start],photos:{},restore:[false,false,false],revisit:[false,false,false],hour:0,sound:true,t:0}
}
let data=load(),r=data.zone,t=data.t,x=data.positions[r],y=0,vx=0,vy=0,face=1,standing=true
if(!data.seasons)data.seasons=routes.map(()=>({kind:0,elapsed:0}))
if(!data.surveys)data.surveys={}
if(!data.dial)data.dial=0
let view=(newGame||!data.sawWorld&&data.target==null)?'map':'field',page=r,detail=0,sel=0,ask=-1,msg='',until=0,snap=0,age=0
let W,H,unit,D,px,vw,vh,g,portrait,safe=0,top=0,bg,mid,fg,world,pan=0,scenery='',stamps={},buttons=[],held={},stick=null,list=[],focus,flashes=0
const anchors=[61,67,47,39,42,42,36,34,46,31,55,48,39,39,53]
const shots=i=>(data.photos[i*2]?1:0)+(data.photos[i*2+1]?1:0)
const found=k=>routes[k].filter(i=>shots(i)).length
const total=()=>found(0)+found(1)+found(2)
const count=k=>routes[k].reduce((n,i)=>n+shots(i),0)
const collected=b=>b.ids.filter(i=>shots(i)).length
const complete=b=>b.ids.every(i=>shots(i))
if(!data.seals)data.seals={}
const seals=()=>books.filter((b,n)=>data.seals[n]).length
const unseen=b=>b.ids.find(i=>!shots(i))
let volume=0,leaf=0,rareTab=false,discovered=false,wrong=false
let watch=-1,waited=0
function readVolume(n,p){
 volume=n
 const b=books[n]
 leaf=p===undefined?(data.seals[n]?2:collected(b)>=2?1:0):p
 wrong=false;go('story')
}
function watchFor(i){go('map');planTrip(i);pickArea(page,true)}
function openSpecies(i){
 if(!shots(i)){watchFor(i);return}
 detail=i;sel=data.photos[i*2]?0:1;page=regionOf(i);rareTab=i>=9;go('detail')
}
function rareNearby(){
 if(lookout())return 9
 return routes[r].slice(3).find(i=>Math.abs(x-where(i))<=140)
}
function waitForTime(i){
 data.hour=hours[i-9];data.dial=0;waited=0;watch=-1
 notice(times[data.hour]+' · 停步观察，等它出现',1.25);save()
}
function survey(dt){
 const i=rareNearby()
 if(i==null||data.hour!==hours[i-9]){watch=-1;waited=0;return}
 if(watch!==i){watch=i;waited=0}
 if(waited>=1.35)return
 if(Math.abs(vx)>4||!standing){waited=0;return}
 waited+=dt
 if(waited>=1.35){tone(570,.16,730);tone(880,.18,1140,.13)}
}
function hidden(a){return tracking(a.i)||a.i>=9&&(watch!==a.i||waited<1.35)}
// Optional survey notebooks on the two boulders of each trail.
const rocks=[start+296,start+642]
const questions=[
 ['草原餐桌','你看见一种动物把长鼻伸向草丛，卷起草送到嘴边。它还会用长鼻摘取树叶和果实。你观察到了谁？',1,'长鼻像一只灵活的手，可以在不同高度取食。'],
 ['迁徙通道','草地和水源之间的通道重新开放了。哪种身披条纹的食草动物也会从中受益？',0,'平原斑马需要草和水。保留相连的草地，有助于它们往来。'],
 ['雨林小食客','你在树下发现一些被咬开的硬果壳。哪种动物有一张适合破开坚果的弯喙？',0,'金刚鹦鹉的弯喙能咬开果壳，取出里面的种子。'],
 ['树冠之间','你在树枝下发现一位动作缓慢的居民，毛色还微微泛绿。是哪种动物？',1,'树懒毛发上生长的藻类能让它看起来有点绿。'],
 ['水下观察员','水中有一只啮齿动物，只露出眼、耳和鼻孔。它上岸后开始吃草。它是谁？',0,'水豚眼睛、鼻孔和耳朵的位置很高，游泳时很方便。'],
 ['河湾身份证','观察同一种动物的两个个体时，研究员指了指喉部的浅色斑纹。哪种动物能这样辨认？',1,'大水獭喉部的斑纹各不相同，可以帮助研究员识别个体。']
]
if(!data.notes)data.notes={}
let challenge=0
const marks=k=>Number(!!data.notes[2*k])+Number(!!data.notes[2*k+1])
const medal=k=>marks(k)===2&&data.revisit[k]&&count(k)===10
function visitNote(j){challenge=r*2+j;go('research')}
function research(x,y,w,hh,T,small){
 let a=questions[challenge],correct=data.notes[challenge],tx=x+w/2
 label(a[0],x,y+21,23,pine,'left')
 label(areas[r][0]+'  '+(challenge%2+1)+' / 2',x+w,y+22,16,ink,'right')
 wrap(a[1],x,y+63,w,17,ink,25)
 let l=(w-20)/3,v=y+(small?154:119)
 for(let j=0;j<3;j++){
  let i=r*3+j,u=x+(l+10)*j,h=small?125:130
  frame(u,v,l,h,correct&&j===a[2]?'#bcde96':ask===j?'#fac896':'#fae6b8',3)
  let iw=M(l-10,126)
  cardArt(i,u+(l-iw)/2,v+47-iw*.35,iw,iw*.7)
  label(animals[i][0],u+l/2,v+h-23,16,ink,'center',true,l-12)
  if(!correct)zone(u,v,l,h,()=>{
    if(j!==a[2]){ask=j;tone(260,.15,170);return}
    data.notes[challenge]=true;save();tone(420,.22,630);tone(780,.3,1080,.14)
  },'answer'+i)
 }
 wrap(correct?'✓  '+a[3]:ask>=0?'再留意一下线索，或者去图鉴里找找答案。':'选出符合描述的动物，收集这页考察笔记。',x,v+(small?156:154),w,small?16:15,correct?pine:ink,21)
 button(x,T+hh-65,(w-12)/2,42,'查阅图鉴',()=>go('book'))
 button(tx+6,T+hh-65,(w-12)/2,42,'继续探索',()=>go('field'),honey)
}
function researchMarkers(){
 for(let j=0;j<2;j++){
  let u=rocks[j],xx=(u-pan)*px,v=(g-59)*px+Math.sin(t*3)*3
  if(xx<20||xx>W-20)continue
  let known=data.notes[2*r+j],near=Math.abs(x-u)<57
  if(!known||near){
   if(near){let s=y>20?'查看考察笔记':'跳到岩石上'
   cut(xx-60,v-53,120,28,'rgba(46,35,29,.86)',5);label(s,xx,v-39,15,paper)}
   icon(known?'check':'star',xx,v,known?21:26,known?pine:ink)
   zone(xx-50,v-55,100,66,()=>{if(near&&y>20)visitNote(j);else notice('靠近岩石，跳上去收集考察笔记')},'rock')
  }
 }
}
function save(){
 data.positions[r]=R(x);data.zone=r;data.t=t
 try{let b=JSON.stringify(data);if(mobile)wx.setStorageSync(keyName,b);else localStorage.setItem(keyName,b);canSave=true}catch(e){canSave=false}
}
function notice(s,seconds=2.4){msg=s;until=age+seconds}
function resize(){
 resetControls()
 const info=mobile?(wx.getWindowInfo?wx.getWindowInfo():wx.getSystemInfoSync()):window
 let w=mobile?info.windowWidth:innerWidth,h=mobile?info.windowHeight:innerHeight
 D=M(2,info.pixelRatio||info.devicePixelRatio||1)
 screen.width=R(w*D);screen.height=R(h*D)
 portrait=w/h<1.14
 unit=portrait?M(w/425,h/655):M(X(w/1110,h/708),h/510)
 if(portrait&&w/h>.82)unit=M(w/490,h/595)
 W=w/unit;H=h/unit
 safe=mobile&&info.safeArea?X(0,info.safeArea.left/unit,(w-info.safeArea.right)/unit):0
 if(mobile&&wx.getMenuButtonBoundingClientRect){let m=wx.getMenuButtonBoundingClientRect();top=m?m.bottom/unit+5:0}
 vh=portrait?M(680,X(360,R(290*h/w))):X(288,M(375,R(535*h/w)))
 vw=R(vh*w/h);g=F(vh*(portrait?.696:.755));px=W/vw
 world=surface(vw,vh);scenery='';stamps={}
}
function setup(){
 let tag=r+':'+data.restore[r]+':'+(data.hour===3)
 if(tag===scenery)return
 scenery=tag
 const sheet=end+vw+8
 bg=surface(vw,vh);mid=surface(sheet,g+13);fg=surface(sheet,vh-g+10)
 art.background(bg.getContext('2d'),vw,vh,g,r,data.hour===3)
 art.landscape(mid.getContext('2d'),sheet,vh,g,r,start,data.restore[r],0)
 if(r===0)art.ridge(mid.getContext('2d'),g)
 let f=fg.getContext('2d');f.translate(0,10-g);art.landscape(f,sheet,vh,g,r,start,data.restore[r],1)
}
function tint(c,h,w,l){
 if(!h||h===3)return
 let glow=c.createLinearGradient(0,0,0,l)
 glow.addColorStop(0,h===1?'rgba(113,45,128,.85)':'rgba(66,68,152,.64)')
 glow.addColorStop(.34,h===1?'rgba(255,103,34,.52)':'rgba(240,131,162,.37)')
 glow.addColorStop(.6,h===1?'rgba(254,110,20,.24)':'rgba(255,237,210,.17)')
 glow.addColorStop(1,h===1?'rgba(89,38,50,.4)':'rgba(32,65,141,.23)')
 c.fillStyle=glow;c.fillRect(0,0,w,l)
}
function creatures(r,t,hour,fix){
 return points.map((u,n)=>{
 let i=routes[r][n],q=t+2.2*i+hour*4.5,act=F(q/5)%2
 let shift=[3,4,9,13].includes(i)?0:sinWalk(q,i)
 let y=({3:38,4:64,8:33,9:26,13:65,14:34})[i]||0
 return {i,x:u+R(shift),y,act,q,child:(i===0||i===6||n===1&&fix),h:anchors[i]}
 })
}
function sinWalk(t,i){return Math.sin(t*((i===8||i===14)?.57:.42))*(i===8?26:5)}
// A quiet observer can watch the whole sequence. Fright is local to each encounter.
let quiet=false,fright={},lens=null,dragLens=null,review=null,back='detail',zoomed=false,sceneIndex=-1
if(!data.scenes)data.scenes={}
const moments=['浅滩饮水','狮影惊群','岩顶晨光','落果来客','水獭逐鱼','长鼻水花','夜色狮群','林间相遇','双豚同游']
const momentTargets=[0,0,9,3,7,1,2,5,8]
const momentTips=['浅滩等小斑马饮水，把母子一起拍下。','在浅滩等狮子，拉远镜头让它和斑马同框。','跳上狮岩右侧三层岩阶，在旗旁等到晨曦。','阵雨中观察绯红金刚鹦鹉和树下的貘。','留意大水獭身旁跃出水面的鱼。','干季到水塘边，等大象扬起水花。','夜晚在狮岩等另一头狮子靠近。','黄昏在豹溪等美洲豹与貘相遇。','晨曦到深潭，等两种河豚一起浮出水面。']
let scenePage=0
const momentsDone=()=>Object.keys(data.scenes).length
const lookout=()=>r===0&&standing&&y===63
const high=()=>lookout()&&data.hour===2
function sneak(){
 quiet=!quiet
 tone(quiet?415:540,.08)
 notice(quiet?'潜行开启 · 脚步放轻了':'恢复正常行走',1.2)
}
const pointsEarned=()=>total()*2+animals.filter((a,i)=>shots(i)===2).length+Object.keys(data.surveys).length
const owns=j=>pointsEarned()>=field.tools[j][1]
const sky=()=>data.seasons[r].kind
const vision=()=>data.hour===3&&owns(2)
const range=()=>((owns(0)?249:190)-(sky()===2?60:sky()===1?13:0)-(data.hour===3&&!vision()?48:0))
function cycle(dt){
 // Timers advance only out in the field. A photograph keeps its original conditions.
 if(view==='field'){
  data.dial+=dt
  if(data.dial>=82){
   data.hour=field.day[(field.day.indexOf(data.hour)+1)%4];data.dial=0
   notice('天色变化 · '+times[data.hour],1.8)
  }
  let c=data.seasons[r];c.elapsed+=dt
  if(c.elapsed>=55){c.elapsed=0;c.kind=(c.kind+1)%4;notice('天气变化 · '+field.weather[c.kind],1.8)}
 }
 let trap=data.trap
 if(trap&&!trap.shot&&t>=trap.end){
  let i=trap.i,z=regionOf(i),h=i>=9?hours[i-9]:data.hour
  let a=creatures(z,t,h,data.restore[z])[slot(i)]
  trap.shot={i,act:a.act,t,h,f:data.restore[z],sky:data.seasons[z].kind,infrared:true,remote:true,
   w:190,hp:115,l:R(a.x-95+(a.child?22:0)),base:R(57+targetY(a)),actors:[a],values:[18,17,12,13,15],score:75,vw,vh,g}
  save();tone(700,.19,960);notice('红外相机拍到了动物 · 在装备里取回')
 }
}
function takeTrap(){
 const p=data.trap.shot
 delete data.trap
 fileShot(p,true)
}
function huntHere(){return data.hunt&&regionOf(data.hunt.i)===r?data.hunt:null}
function tracking(i){let a=huntHere();return a&&a.i===i&&a.step<2}
const markerX=a=>where(a.i)-(a.step===0?213:124)
function sense(dt){
 let a=huntHere()
 if(!a||a.step>=2)return
 const d=markerX(a)-x
 if(Math.abs(d)>31||Math.abs(vx)>3||!standing){a.still=0;return}
 a.still+=dt
 if(a.still>=.62)inspectSign()
}
function inspectSign(){
 let a=huntHere()
 if(!a||a.step>=2)return
 if(Math.abs(markerX(a)-x)>31){notice('再靠近一些，停步调查',1.4);return}
 a.still=0;a.step++;watch=-1;waited=0
 tone(690,.16,900);tone(880,.16,1190,.12)
 notice(field.signs[a.i][a.step],2.8)
 save()
}
function trackPanel(edge,y){
 let a=huntHere()
 if(!a)return
 let id=a.i,ww=portrait?M(328,W-2*edge):309
 cut(edge,y,ww,73,'rgba(33,47,38,.92)',6)
 label('追踪  ·  '+animals[id][0]+'    '+a.step+'/2',edge+14,y+17,16,'#ffdc84','left')
 icon('close',edge+ww-18,y+17,12,white)
 let txt=a.step?field.signs[id][a.step]:'第一处线索 · '+field.signs[id][0]
 label(txt,edge+14,y+46,15,white,'left',false,ww-26)
 for(let j=0;j<2;j++)rect(edge+12+j*(ww-18)/2,y+63,(ww-30)/2,4,j<a.step?honey:'#7c8b77')
 zone(edge+ww-41,y,41,40,()=>{delete data.target;delete data.hunt;save();notice('已结束追踪')},'unpin')
 if(a.step>=2)return
 let u=(markerX(a)-pan)*px,v=(g-32)*px,near=Math.abs(markerX(a)-x)<=31
 if(u<20||u>W-20)return
 let tag=a.step?'线索 ②':field.signs[id][0]
 cut(u-26,v-15,52,33,near?honey:paper,4)
 label(tag,u,v+2,13,ink,'center',true,47)
 if(near)rect(u-22,v+13,44*M(1,a.still/.62),4,pine)
 for(let j=0;j<3;j++){
  let tx=u-19+j*17,ty=(g+4+j%2*4)*px
  if(id===3||id===13){
   for(let i=0;i<6;i++){rect(tx+i*2,ty-i*2,5,4,id===3?'#ac3525':'#165d91');rect(tx+i*2,ty-i*2,2,2,white)}
  }else if(id===8||id===14||id===7){rect(tx-6,ty,14,3,'#327582');rect(tx-2,ty-3,8,2,white)}
  else icon('paw',tx,ty,14,ink)
 }
 zone(u-42,v-17,84,80,inspectSign,'track')
}
function clueText(){
 let a=huntHere()
 if(!a)return null
 if(a.step<2){
  let d=markerX(a)-x
  return Math.abs(d)<=31?'停下脚步 · 调查线索':(d<0?'←  ':'')+'寻找第'+(a.step+1)+'处线索'+(owns(0)?'  '+Math.ceil(Math.abs(d)/8)+' 步':'')+(d>0?'  →':'')
 }
 if(focus&&focus.i===a.i)return '找到'+animals[a.i][0]+' · 拍照完成追踪'
 if(a.i>=9&&rareNearby()===a.i)return data.hour!==hours[a.i-9]?'点此等到'+times[hours[a.i-9]]:'保持安静，等它现身'
 let d=where(a.i)-x
 return (d<0?'←  ':'')+'跟随线索前往'+site(a.i)+(d>=0?'  →':'')
}
function ecology(a){
 // Timed teaching encounters. Conditions change which behaviour can be photographed.
 let i=a.i,s=sky(),z=t%15,side=a.dir||-1,ev=-1
 if(a.flee||a.alarm>.15)return a
 if(i===3&&s===1&&z>=3&&z<12)ev=3
 if(i===7&&z>=3&&z<12){ev=4;a.act=z>8?1:0;a.dir=1}
 if(i===5&&data.hour===1){a.dir=1}
 if(i===1&&s===3&&z>=3&&z<12){ev=5;a.act=0;a.dir=-1;side=-1}
 if(i===2&&data.hour===3&&z>=2&&z<12)ev=6
 if(i===5&&data.hour===1&&z>=3&&z<12){ev=7;a.act=0}
 if(i===8&&data.hour===2&&z>=3&&z<12)ev=8
 if(ev>=0){a.event=ev;a.extra={id:ev,x:a.x,phase:z,side}}
 return a
}
function respond(dt){
 for(let i of routes[0]){
  let e=fright[i]||(fright[i]={level:0,away:0,side:1})
  let a=list.find(o=>o.i===i)
  if(!a||hidden(a)||r!==0&&i!==5&&i!==6&&i!==11&&i!==12)continue
  let d=Math.abs(a.x-x)
  let loud=view==='field'&&(!standing||Math.abs(vx)>8&&!quiet)
  e.level=clamp(e.level+dt*((loud&&d<(sky()===1?68:sky()===2?86:114)&&!e.away)?(d<65?2.7:1.62):-.68),0,1)
  if(e.level>=1&&!e.away){
   e.side=x<a.x?1:-1;e.away=3.8
   notice('脚步惊动了它 · 停下或点潜行',1.75)
  }
  if(e.away>0)e.away=X(0,e.away-dt)
 }
}
function savanna(a,time,raised){
 let i=a.i,z=time%26,ev=fright[i]||{},speed=0
 a.alarm=ev.level||0;a.dir=-1
 if(i===0){
  // A foal at the shallows, then a lion approaches from behind the thorn tree.
  let walk=clamp((z-2)/3,0,1),rush=clamp((z-14)/1.65,0,1),back=clamp((z-19)/6,0,1)
  a.x=350+R(28*walk-88*rush+60*back)
  a.dir=z<2?-1:z<12||z>19?1:-1
  if(z>2&&z<5||z>19&&z<25)speed=1
  if(z>=5&&z<10){a.drink=true;a.event=0}
  if(z>=10&&z<20){
   let stalk=clamp((z-10)/3.5,0,1),leave=clamp((z-16)/4,0,1)
   a.cat={i:2,x:R(606-96*stalk-45*rush+141*leave),y:0,h:47,q:time,dir:z>=16?1:-1,act:0,pace:1,fade:M(1,(z-10)*1.8,(20-z)*1.8)}
   if(z>=12&&z<19){a.act=0;a.startle=true}
   if(z>=13&&z<16)a.event=1
   if(z>=14&&z<15.65)speed=2
  }
  if(speed)a.act=0
 }else if(i===1||i===2||i===10){
  let phase=a.q*(i===1?.55:.82)
  a.x=where(i)+R((i===2?32:18)*Math.sin(phase))
  a.dir=Math.cos(phase)>0?1:-1
  if(i===2){a.x=where(i)+R(32*Math.sin(F(a.q/10)*Math.PI+M(5,a.q%10)*Math.PI/5-Math.PI/2));a.dir=F(a.q/10)%2?-1:1}
  if(!a.act)speed=1
 }else if(i===9&&raised){
  a.x=1374;a.y=69;a.child=true;a.event=2
 }
 if(ev.away>0){
  let elapsed=3.8-ev.away
  let run=M(1,elapsed/.72,ev.away/1.8)
  a.x+=R(run*(i===9?14:i===1?54:89)*ev.side)
  a.dir=(ev.away<1.8?-1:1)*ev.side
  a.act=i===10?1:0;a.flee=true
  speed=elapsed<.72?2:ev.away<1.8?1:0
  delete a.event;a.drink=false
 }else if(a.alarm>.25){a.act=i===10?1:0;delete a.event;a.drink=false}
 a.pace=speed
 return a
}
function live(){
 let arr=creatures(r,t,data.hour,data.restore[r])
 if(r===0)arr.forEach(a=>savanna(a,t,high()))
 else for(let a of arr){
  let e=fright[a.i]
  if(e){
   a.alarm=e.level
   if(e.away>0){
    a.flee=true;a.act=0;a.dir=e.side;a.pace=2
    a.x+=R(70*e.side*M(1,(3.8-e.away)*1.5,e.away*.7))
   }
  }
 }
 return arr.map(ecology)
}
function animalScene(k,a,pan,g,r){
 let u=a.x-pan,v=g-a.y+10
 if(a.i===8||a.i===14)v-=9
 function draw(x,y,s,m,dir=a.dir||-1){
  if(!a.y){k.fillStyle='rgba(82,42,27,.28)';k.beginPath();k.ellipse?k.ellipse(x,y-1,27*s,3*s,0,0,Math.PI*2):k.rect(x-20*s,y-2,40*s,3);k.fill()}
  let bounce=a.pace?R(Math.abs(Math.sin(a.q*(a.pace===2?14:7)))*a.pace*1.4):0
  art.animal(k,a.i,x,y-bounce,a.q,m,s,dir,a.pace||0,s===1&&a.event===5)
  if(a.pace===2){
   k.fillStyle='#ffda89'
   for(let j=1;j<6;j++)k.fillRect(R(x-dir*(22+j*4)),R(y-4+Math.sin(a.q*9+j)*3),3,2)
  }
 }
 if(a.i===1||a.i===7)art.shallows(k,(a.i===1?641:773)-pan,g,a.q,false)
 if(a.i===8||a.i===14)art.shallows(k,where(a.i)-pan,g,a.q,true)
 if(a.extra)field.encounterArt(k,pan,g,a.q,a.extra,art.animal)
 if(a.cat){k.save();k.globalAlpha=a.cat.fade;animalScene(k,a.cat,pan,g,r);k.restore()}
 if(a.child){
  let dx=a.i===4?36:a.i===9?34:60
  let m=a.drink?1:a.pace||a.startle?0:1-a.act
  draw(u+dx,v+(a.i===4?-15:a.drink||a.i===9?0:-3),.68,m,a.drink?1:a.dir||-1)
  if(a.drink){
   k.fillStyle='#e1ffff'
   k.fillRect(u+dx+15,v+1,12+R(4*Math.sin(a.q*5)),1)
  }
 }
 draw(u,v,1,a.act)
}
function paintWorld(){
 setup()
 pan=R(clamp(x-vw*.354,0,X(0,end+52-vw*.72)))
 let k=world.getContext('2d');k.imageSmoothingEnabled=false
 k.drawImage(bg,0,0);art.accents(k,r,vw,g,t,pan)
 k.drawImage(mid,-pan,0);k.drawImage(fg,-pan,g-10)
 if(r===0)art.bank(k,pan,g,t)
 list=live()
 focus=null
 for(let a of list){
 if(hidden(a)||a.x-pan< -90||a.x-pan>vw+90)continue
 animalScene(k,a,pan,g,r)
 if(Math.abs(x-a.x)<=range()&&(owns(0)||a.x-pan>=10&&a.x-pan<vw-10)&&(!focus||Math.abs(x-a.x)<Math.abs(x-focus.x)))focus=a
 }
 k.fillStyle='rgba(96,50,26,.3)';k.fillRect(R(x-pan)-12,g+9,25,3)
 art.ranger(k,R(x)-pan,g+11-R(y),t,face,Math.abs(vx)>4,!standing,snap>age,quiet)
 art.flecks(k,vw,g,t,pan);tint(k,data.hour,vw,vh)
 field.climate(k,vw,vh,t,data.hour,sky(),vision(),g)
 ctx.imageSmoothingEnabled=false;ctx.drawImage(world,0,0,W,H)
}
function photoImage(i,b){
 let key=i*2+b,p=data.photos[key];if(!p)return null
 if(stamps[key])return stamps[key]
 if(p.actors)return stamps[key]=expose(p,surface(p.w,p.hp))
 // Recreate the photographed subject from its own observation time, regardless of later visits.
 let r=regionOf(i),a=creatures(r,p.t,p.h,p.f)[slot(i)]
 const w=158,h=96,off=a.x-w/2+(a.child?13:0),base=R(h*.5+a.y+a.h*.48-8)
 let frame=surface(w,h),k=frame.getContext('2d')
 k.save();k.translate(0,base-205);art.background(k,w,310,205,r)
 k.translate(-off,0);art.landscape(k,2100,310,205,r,start,p.f,0);art.landscape(k,2100,310,205,r,start,p.f,1);k.restore()
 animalScene(k,a,off,base,r);tint(k,p.h,w,h)
 return stamps[key]=frame
}
function go(s){
 view=s;resetControls();ask=-1;msg='';until=0;buttons=[]
 if(s==='map')planTrip()
 if(s==='camp'||s==='book')page=r
 if(s==='museum'&&!museumFrom)displayRegion=r
 if(s==='scenes'&&back!=='scenes')scenePage=0
 if(s==='field'||s==='book')museumFrom=false
 if(s==='book')rareTab=x>1240
 if(s!=='field')save()
}
function jump(){if(standing){vy=158;standing=false;tone(300,.1,470)}}
function travel(z,pos){
 save();watch=-1;waited=0;fright={};quiet=false;list=[]
 if(data.hunt&&regionOf(data.hunt.i)!==z){delete data.hunt;delete data.target}
 r=z;x=pos===undefined?data.positions[z]:pos;y=vx=vy=0;standing=true;face=1;go('field');save()
}
function update(dt){
 age+=dt; flashes=X(0,flashes-dt*3)
 if(view!=='field'&&view!=='lens')return
 t+=dt;cycle(dt)
 if(view==='lens'){
  let dx=Number(!!held.right)-Number(!!held.left),dy=Number(!!held.up)-Number(!!held.down)
  if(dx||dy)panLens(dx*dt*68,dy*dt*68)
  lens.steady+=dt
  respond(dt);return
 }
 let dir=(stick&&stick.axis)||(Number(!!held.right)-Number(!!held.left))
 vx+=clamp(dir*(quiet&&standing?34:96)-vx,-dt*870,dt*870)
 if(dir)face=Math.sign(dir)
 x=clamp(x+vx*dt,12,end)
 let old=y;vy-=390*dt;y+=vy*dt
 let platform=0
 for(let u of [start+291,start+637])if(Math.abs(x-u-5)<23&&old>=26-.1)platform=26
 if(r===0)for(let [u,h,d] of art.ledges)if(Math.abs(x-u)<=d&&old>=h-.1)platform=h
 if(r===0&&x>=1353&&x<=1421&&old>=69.9)platform=70
 standing=y<=platform
 if(standing){y=platform;vy=0
  if(platform===63&&old>63){
   if(!data.ridge){data.ridge=true;save()}
   if(data.hour!==2)notice('发现隐蔽岩台 · 点下方等到晨曦',1.8)
   else notice('停下脚步，观察对面的岩缝',1.3)
  }
  if(platform===26){let j=x<680?0:1;if(!data.notes[r*2+j]){vx=0;visitNote(j)}}
 }
 sense(dt);survey(dt);respond(dt)
}
let audio
function unlock(){
 if(audio||!data.sound)return
 try{if(mobile){if(wx.createWebAudioContext)audio=wx.createWebAudioContext()}else audio=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}
}
function tone(freq,dur=.1,target=freq,delay=0){
 if(!audio||!data.sound)return
 try{let o=audio.createOscillator(),v=audio.createGain(),u=audio.currentTime+delay
 o.type='sine';o.frequency.setValueAtTime(freq,u);o.frequency.exponentialRampToValueAtTime(target,u+dur)
 v.gain.setValueAtTime(.055,u);v.gain.exponentialRampToValueAtTime(.001,u+dur)
 o.connect(v);v.connect(audio.destination);o.start(u);o.stop(u+dur)}catch(e){}
}
const targetY=a=>a.y+a.h*.5-10+([8,14].includes(a.i)?9:0)
const starCount=n=>n>=95?5:n>=83?4:n>=66?3:n>=46?2:1
const stars=n=>'★'.repeat(starCount(n))+'☆'.repeat(5-starCount(n))
const totalScore=s=>s.reduce((a,b)=>a+b,0)
const shotLabel=p=>p.event!=null?moments[p.event]:animals[p.i][3+p.act]
function aim(){
 let a=list.find(o=>o.i===lens.i)
 const w=R(220/lens.zoom),h=R(w*96/158)
 let l=R(clamp(lens.x-w/2,0,end+vw-w)),base=R(clamp(lens.y+h/2,h+g-vh,g))
 let dx=(a.x-l)/w-.5,dy=(base-targetY(a))/h-.5
 let ok=Math.abs(dx)<.46&&Math.abs(dy)<.46
 let fill=M(a.h/h,.98)
 const body=([41,56,43,27,36,42,34,40,54,23,38,41,54,27,46][a.i])
 let clipped=X(0,Math.abs(dx)+body/w-.5,Math.abs(dy)+a.h/h*.5-.5)
 let event=a.event
 if(event!=null){
  let ally=event===1?a.cat.x+44:a.x+([80,0,48,86,78,82,101,111,106][event]||80)
  if(ally>l+w||a.x-31<l||Math.abs(dy)>.29||a.alarm>.18||event===3&&base+10>h||event===5&&a.dir===-1&&a.x-85<l)event=undefined
 }
 const move=clamp((lens.steady+.04)/.55,0,1)
 let focusScore=R(25*move*clamp(fill/.49,.45,1))
 let compose=R(20*clamp(1-Math.abs(dx)*1.2-Math.abs(dy)*1.55-clipped*3,0,1))
 let timing=event!=null?25:a.flee?4:lens.changed>t?25:a.act?20:10
 let habitat=R(15*clamp(1-X(0,fill-.68)*2-clipped*2,0,1))
 let calm=a.flee?0:R(15*(1-(a.alarm||0)))
 let values=[focusScore,compose,timing,habitat,calm],score=totalScore(values)
 return {i:a.i,act:a.act,t,h:data.hour,f:data.restore[r],sky:sky(),infrared:vision(),w,hp:h,l,base,actors:list.filter(o=>!hidden(o)&&o.x>l-140&&o.x<l+w+140),ok,values,score,event,clipped}
}
// Drawing the same small, deterministic scene for preview and archive avoids saving bitmaps.
function expose(p,buffer,preview=false){
 let z=regionOf(p.i),w=p.w,h=p.hp,k=buffer.getContext('2d')
 k.imageSmoothingEnabled=false
 if(preview){
  k.drawImage(bg,R((w-vw)/2),p.base-g)
  k.drawImage(mid,-p.l,p.base-g)
  k.drawImage(fg,-p.l,p.base-10)
 }else{
  k.save();k.translate(R((w-p.vw)/2),p.base-p.g)
  art.background(k,p.vw,p.vh,p.g,z,p.h===3)
  k.translate(-R((w-p.vw)/2)-p.l,0)
  art.landscape(k,end+p.vw+8,p.vh,p.g,z,start,p.f,0)
  if(z===0)art.ridge(k,p.g)
  art.landscape(k,end+p.vw+8,p.vh,p.g,z,start,p.f,1)
  k.restore()
 }
 if(z===0)art.bank(k,p.l,p.base,p.t)
 for(let a of p.actors)animalScene(k,a,p.l,p.base,z)
 tint(k,p.h,w,h)
 field.climate(k,w,h,p.t,p.h,p.sky||0,p.infrared,p.base)
 return buffer
}
function lensZoom(step){
 lens.zoom=clamp(R((lens.zoom+step)*10)/10,.8,owns(1)?3.2:2.3);lens.steady=0
}
function panLens(dx,dy){
 lens.x=clamp(lens.x+dx,lens.origin-155,lens.origin+155)
 lens.y=clamp(lens.y+dy,-5,135)
 lens.steady=0
}
function centerLens(a){
 lens.x=a.x+(a.child?21:0)
 lens.y=targetY(a)
 lens.steady=0
}
function camera(){
 let p=aim(),a=list.find(o=>o.i===p.i),i=p.i
 if(lens.last!==undefined&&lens.last!==a.act&&!a.flee)lens.changed=t+1
 lens.last=a.act
 if(!lens.frame||lens.frame.width!==p.w)lens.frame=surface(p.w,p.hp)
 expose(p,lens.frame,true)
 let ww=M(W-safe*2-38,(H-184)*158/96,790),hh=ww*96/158,u=(W-ww)/2,v=(H-hh)/2-4
 lens.scale=ww/p.w
 rect(0,0,W,H,'rgba(18,29,24,.81)')
 cut(u-8,v-8,ww+16,hh+16,ink,6)
 ctx.imageSmoothingEnabled=false;ctx.drawImage(lens.frame,u,v,ww,hh)
 for(let k of [1,2]){
  rect(u+ww*k/3,v,1,hh,'rgba(255,255,235,.36)')
  rect(u,v+hh*k/3,ww,1,'rgba(255,255,235,.36)')
 }
 let mark=!p.ok||a.flee?'#ff8561':lens.steady>.52?'#c3f472':white
 for(let dx of [0,1])for(let dy of [0,1]){
  rect(u+dx*ww-25*dx,v+dy*(hh-4),25,4,mark)
  rect(u+dx*(ww-4),v+dy*hh-25*dy,4,25,mark)
 }
 let xx=u+(a.x-p.l)/p.w*ww,yy=v+(p.base-targetY(a))/p.hp*hh
 if(p.ok){
  for(let d of [-1,1]){
   rect(xx+d*14-1,yy-8,2,16,mark)
   rect(xx+d*11-3,yy-8,7,2,mark);rect(xx+d*11-3,yy+6,7,2,mark)
  }
 }
 let ty=v-41
 label((shots(i)?animals[i][0]:'野外观察')+'  /  '+(p.event!=null?moments[p.event]:a.flee?'受惊避让':animals[i][3+a.act]),u,ty,portrait?18:21,white,'left',true,ww-133)
 label(p.ok?stars(p.score):'脱离画面',u+ww,ty,20,honey,'right')
 let hint=until>age?msg:!p.ok?'目标出框 · 点回中重新对准':a.flee?'它受惊了，等它平静':a.event!=null&&p.event==null?'缩小取景，把同伴也拍进来':p.clipped>.02?'身体出框 · 缩小一点':lens.steady<.52?'稳住镜头…':p.event!=null?'特别瞬间 · 现在拍！':lens.changed>t?'动作切换 · 现在拍！':a.act?'动作变化 · 抓住时机':'拖动取景，等它换个动作'
 if(a.event===1&&p.event==null&&p.ok&&!a.flee)hint='拉远，再把镜头对准两者之间'
 let tag=M(ww-16,hint.length*15+40)
 cut((W-tag)/2,v+hh-37,tag,29,'rgba(28,38,29,.77)',5)
 label(hint,W/2,v+hh-22,15,white,'center',true,tag-10)
 let bottom=v+hh+(portrait?37:21),gap=portrait?9:15,sz=portrait?46:50
 let bw=sz*4+4*gap+(portrait?85:111),left=(W-bw)/2
 keyIcon('close',left,bottom,sz,sz,()=>go('field'),paper,17)
 button(left+sz+gap,bottom,sz,sz,'−',()=>lensZoom(-.2),paper,26)
 button(left+2*(sz+gap),bottom,sz,sz,'＋',()=>lensZoom(.2),paper,23)
 button(left+3*(sz+gap),bottom,sz,sz,'回中',()=>centerLens(a),paper,14)
 keyIcon('cam',left+4*(sz+gap),bottom-4,portrait?85:111,sz+8,shoot,honey,34)
 label('×'+lens.zoom.toFixed(1),left+sz*2+gap*1.5,bottom-11,13,white)
 if(portrait)label('手指拖动画面调整构图，点相机拍下照片',W/2,bottom+92,15,white)
}
function shoot(){
 if(view==='field'){
  if(!focus){
   let hunt=huntHere()
   if(hunt&&hunt.step<2){notice('先调查两处线索，找到动物',1.5);return}
   const id=rareNearby()
   if(id!=null){if(data.hour!==hours[id-9])waitForTime(id);else notice('停步片刻，等它现身',1);return}
   notice('走近动物，等相机标记亮起');return
  }
  lens={i:focus.i,origin:focus.x,zoom:1}
  centerLens(focus)
  go('lens');return
 }
 if(view!=='lens')return
 let p=aim()
 if(!p.ok){notice('目标出框 · 点回中',1);return}
 Object.assign(p,{vw,vh,g})
 fileShot(p,false)
}
function fileShot(p,remote){
 let before=pointsEarned()
 let {i,act}=p,key=i*2+act,prev=data.photos[key]
 discovered=!shots(i)
 let finished=false
 if(!remote&&data.target===i){
  if(data.hunt&&data.hunt.step===2){data.surveys[i]=true;finished=true}
  delete data.hunt;delete data.target
 }
 let rec=!remote&&data.restore[r]&&slot(i)===1&&!data.revisit[r]
 if(rec)data.revisit[r]=true
 let better=!prev||p.score>(prev.score||0)
 if(better){data.photos[key]=p;delete stamps[key]}
 if(p.event!=null&&(!data.scenes[p.event]||p.score>data.scenes[p.event].score)){
  data.scenes[p.event]=p;delete stamps['moment'+p.event]
 }
 let unlocked=field.tools.filter(o=>o[1]>before&&o[1]<=pointsEarned()).map(o=>o[0])
 review={p,better,previous:prev&&prev.score,finished,unlocked}
 snap=age+.42;flashes=.55;tone(1080,.065,440);tone(790,.22,980,.08)
 if(discovered){
  data.recent=family(i)
  tone(1150,.26,1430,.21)
 }
 detail=i;sel=act;go('photo');special=rec
}
let special=false

// Large-format HUD and field guide. Coordinates are logical screen units.
const ink='#412c24',dark='#30261f',paper='#fff3cd',rim='#bc8043',shade='#e8be76',honey='#ffc543',pine='#285e4a',white='#fffcef',red='#bb4c2b'
function rect(x,y,w,h,k){ctx.fillStyle=k;ctx.fillRect(R(x),R(y),R(w),R(h))}
function cut(x,y,w,h,k,b=5){
 rect(x+b,y,w-b*2,h,k);rect(x,y+b,w,h-b*2,k)
 if(b>=5)rect(x+F(b/2),y+F(b/2),w-2*F(b/2),h-2*F(b/2),k)
}
function frame(x,y,w,h,color=paper,deep=4){
 cut(x,y+deep+2,w,h,'rgba(44,27,20,.33)',9)
 cut(x,y,w,h+deep,ink,8)
 cut(x+3,y+3,w-6,h-6+deep,color===honey?'#d57a23':color===pine?'#1e4138':rim,6)
 cut(x+3,y+3,w-6,h-6,color===honey?'#ffe285':color===pine?'#548464':'#fffce5',6)
 cut(x+5,y+6,w-10,h-12,color,4)
 rect(x+8,y+h-6,w-16,3,color===honey?'#eba532':color===pine?'#376e4e':'#efd496')
}
function label(s,x,y,n=18,k=ink,align='center',bold=true,mw=Infinity){
 ctx.font=(bold?'bold ':'')+n+'px "Microsoft YaHei","PingFang SC",sans-serif'
 ctx.fillStyle=k;ctx.textAlign=align;ctx.textBaseline='middle'
 if(mw===Infinity)ctx.fillText(s,x,y);else ctx.fillText(s,x,y,mw)
}
function wrap(s,x,y,w,n=16,col=ink,space=n+8){
 let row='';ctx.font=n+'px "Microsoft YaHei","PingFang SC",sans-serif'
 for(let ch of s){if(ctx.measureText(row+ch).width>w&&!/[。，、！？；]/.test(ch)){label(row,x,y,n,col,'left',false,w);row='';y+=space}row+=ch}
 label(row,x,y,n,col,'left',false,w);return y+space
}
function zone(x,y,w,h,fn,id){buttons.push({x,y,w,h,fn,id})}
const icons={
 map:['....kkk.....','..kkwwkkkk.k','kkggkwbkkwkk','kwggkwbwkggk','kggwkbbwkggk','kgwwkwbrkrwk','kwrwkwbrrrwk','kwrrrkbwrwwk','kgwwkwkbkwgk','kwgkkwwbkkgk','kkk..kkkwkkk','.......kk...'],
 book:['..kkkkkkkkk.','.krrrrrrrrkk','kryyyyyyyrkk','krkrrrrrkrkk','krkrwwwrkrkk','krkrrrrrkrkk','krkrrrrrkrkk','krkkkkkkkrkk','krrrrrrrrrkk','kkkkkkkkkkk.','kwwwwggwwwkk','kkkkkggkkkkk'],
 tent:['.....k..k...','.....kkk....','....kyykk...','....kyykk...','...kywyykk..','...kywrykk..','..kywkkyrkk.','..kykkkyrkk.','.kywkkkkyrrk','.kykk..kkyyk','kkkkkkkkkkkk'],
 gear:['....kkkk....','.kk.kbbk.kk.','kbbkkbbkkbbk','kbbbbbbbbbbk','.kbbkkkkbbk.','kkbkwwwwkbkk','kbbkwwwwkbbk','kkbkwwwwkbkk','.kbbkkkkbbk.','kbbbbbbbbbbk','kbbkkbbkkbbk','.kk.kbbk.kk.','....kkkk....'],
 cam:['.....kkkkk....','..kk.kbbbkk...','.kkkkkkkkkkkk.','kwwwwwwwwwwwwk','kwbbkkkkkkwrwk','kkkknbbbbnkkkk','knnkwkcckwnnnk','knnkwkcbkwnnnk','knnkwkbbkwnnnk','knnnkwwwwknnnk','knnnnkkkkknnnk','.kkkkkkkkkkkk.'],
 paw:['..kk..kk..','.kkkkkkkk.','.kkkkkkkk.','..kk..kk..','kk..kk..kk','kk.kkkk.kk','..kkkkkk..','.kkkkkkkk.','.kkkkkkkk.','..kk..kk..'],
 sun:['.....y.....','.y...y...y.','..y.....y..','....yyy....','...yyyyy...','yy.yyyyy.yy','...yyyyy...','....yyy....','..y.....y..','.y...y...y.','.....y.....'],
 star:['....k....','...kwk...','..kwyyk..','.kwyyyyk.','kwyyyyyyk','.kyyyyrk.','..kyyrk..','...kyk...','....k....'],
 right:['..kk.....','..kkk....','..kkkk...','kkkkkkk..','kkkkkkkk.','kkkkkkkkk','kkkkkkkk.','kkkkkkk..','..kkkk...','..kkk....','..kk.....'],
 jump:['.....k.....','....kkk....','...kkkkk...','..kkkkkkk..','.kkkkkkkkk.','kkkkkkkkkkk','...kkkkk...','...kkkkk...','...kkkkk...','...........','...kkkkk...'],
 check:['........kk','.......kkk','......kkk.','kk...kkk..','kkk.kkk...','.kkkkk....','..kkk.....'],
 close:['kk.....kk','kkk...kkk','.kkk.kkk.','..kkkkk..','...kkk...','..kkkkk..','.kkk.kkk.','kkk...kkk','kk.....kk']
}
function icon(key,x,y,size,color=ink){
 let rows=icons[key==='left'?'right':key],v=rows[0].length,b=size/v
 const palette={k:color,n:'#415159',w:'#fff7d6',c:'#86e2e1',g:'#78ad57',r:'#d55232',y:'#ffc442',b:'#83b6c7'}
 for(let j=0;j<rows.length;j++)for(let i=0;i<v;i++){let col=palette[rows[j][key==='left'?v-i-1:i]]
 if(col){let u=x-size/2+i*b,l=y-rows.length*b/2+j*b
 rect(u,l,R(u+b)-R(u),R(l+b)-R(l),col)}}
}
function button(x,y,w,h,s,fn,color=paper,size=17){
 frame(x,y,w,h,color,3);label(s,x+w/2,y+h/2+1,size,color===pine?white:ink,'center',true,w-16)
 zone(x,y,w,h+4,fn,s)
}
function keyIcon(id,x,y,w,h,fn,color=paper,size=30,caption){
 let down=held[id]||false
 frame(x,y+(down?3:0),w,h,color,down?1:4)
 icon(id,x+w/2,y+h/2+(down?3:0),size)
 if(caption) {cut(x+3,y+h+8,w-6,22,'rgba(54,37,24,.74)',4);label(caption,x+w/2,y+h+19,14,white)}
 zone(x,y,w,h+5,fn,id)
}
function drawStick(edge,cy,sz){
 if(!stick&&(data.dragged||age>12))return
 const u=stick?stick.u/unit:edge+sz+6
 const v=stick?stick.v/unit:cy+sz*.42
 const radius=stick?stick.radius/unit:44
 const offset=stick?stick.dx/unit:0
 const a=stick?stick.axis:0
 ctx.save()
 ctx.globalAlpha=stick?.9:.76
 const half=radius+22
 cut(u-half,v-21,2*half,42,'rgba(40,30,22,.86)',12)
 cut(u-half+3,v-18,2*half-6,36,'rgba(255,238,188,.21)',10)
 rect(u-radius+12,v-2,radius*2-24,4,'#b49968')
 for(const side of [-1,1]){
  const pos=u+side*(radius+1)
  for(let i=0;i<6;i++)rect(pos+side*(i*2-5),v-10+2*i,2,21-i*4,side*a>0?honey:paper)
 }
 const cx=u+offset
 cut(cx-21,v-22,42,45,ink,12)
 cut(cx-18,v-19,36,38,rim,10)
 cut(cx-18,v-19,36,34,a?honey:paper,10)
 rect(cx-9,v-14,18,3,white)
 for(let j=-1;j<=1;j++)rect(cx+j*6-1,v-6,3,11,'#a66d37')
 if(!stick)label('按住左右拖动',u,v+39,14,white)
 ctx.restore()
}
function trackingHint(edge,y){
 if(huntHere()){trackPanel(edge,y);return}
 let id=data.target
 if(id==null||shots(id)||regionOf(id)!==r)return
 let wide=portrait?M(336,W-edge*2):289
 let b=portrait?edge:edge+2
 cut(b,y,wide,62,'rgba(45,37,24,.83)',6)
 label('追踪  ·  '+site(id)+(id>=9?'  /  '+times[hours[id-9]]:''),b+12,y+16,15,'#ffd279','left')
 label(hints[id],b+12,y+42,14,white,'left',false,wide-24)
 icon('close',b+wide-17,y+17,13,white)
 zone(b+wide-35,y,35,33,()=>{delete data.target;save();notice('已取消追踪')},'unpin')
}
function trail(a){
 const id=a.i,near=rareNearby()===id,ready=data.hour===hours[id-9]
 let u=(a.x-pan)*px,v=(g-(lookout()?109:54))*px
 if(u<17||u>W-17)return
 if(!near){
  frame(u-19,v-15,38,32,paper,2);icon('paw',u,v,19)
  zone(u-23,v-20,46,43,()=>{if(!huntHere()){data.target=id;save()}else notice('先完成当前追踪，或点追踪框的叉退出')},'track')
  return
 }
 let note=ready?'停下观察 · '+site(id):'等到'+times[hours[id-9]]+'再看'
 let w=161;u=clamp(u,w/2+6,W-w/2-6)
 frame(u-w/2,v-20,w,44,ready?paper:honey,3)
 label(note,u,v,15,ink)
 if(ready)rect(u-w/2+10,v+14,(w-20)*M(1,waited/1.35),4,pine)
 else zone(u-w/2,v-20,w,47,()=>waitForTime(id),'wait')
}
function objective(){
 if(huntHere())return clueText()
 if(lookout())return data.hour!==2?'隐蔽岩台 · 点此等到晨曦':hidden({i:9})?'岩顶晨光 · 安静守候':'岩顶晨光 · 拍下岩蹄兔一家'
 if(r===0&&x>1110&&x<1260&&!data.scenes[2])return '沿岩阶连续跳跃 · 寻找高处的观察点'
 let id=data.target
 if(id!=null&&!shots(id)){
  if(regionOf(id)!==r)return '追踪 · 返回'+areas[regionOf(id)][0]
  if(focus&&focus.i===id)return '发现目标 · 拍照收集'
  let d=where(id)-x
  if(Math.abs(d)<=140&&id>=9)return data.hour!==hours[id-9]?'点此等到'+times[hours[id-9]]:'保持静止 · 等待现身'
  return (d<0?'←  ':'')+site(id)+'  ·  '+(id<9?'寻找踪迹':'考察时段 '+times[hours[id-9]])+(d>0?'  →':'')
 }
 const a=rareNearby()
 if(a!=null&&!shots(a)&&hidden({i:a}))return '新踪迹 · '+site(a)
 if(total()===0)return '拍下第一张动物照片'
 if(data.recent!=null&&!data.seals[data.recent]){
  let b=books[data.recent]
  return b.name+' '+collected(b)+'/'+b.ids.length+'  ·  '+(complete(b)?'解开终章':'追踪新物种')
 }
 if(seals()===7)return '自然史收藏家 · 七卷已集齐'
 return null
}
function goalAction(){
 let a0=huntHere()
 if(a0){
  if(a0.step<2){inspectSign();return}
  if(focus&&focus.i===a0.i){shoot();return}
  if(a0.i>=9&&rareNearby()===a0.i&&data.hour!==hours[a0.i-9])waitForTime(a0.i)
  else notice(clueText(),1.4)
  return
 }
 if(lookout()){if(data.hour!==2)waitForTime(9);else shoot();return}
 if(r===0&&x>1110&&x<1260&&!data.scenes[2]){jump();return}
 const id=data.target
 if(id!=null&&!shots(id)){
  if(regionOf(id)!==r){watchFor(id);return}
  if(focus&&focus.i===id){shoot();return}
  if(rareNearby()===id&&data.hour!==hours[id-9]){waitForTime(id);return}
  readVolume(family(id),0);return
 }
 let a=rareNearby()
 if(a!=null&&!shots(a)&&hidden({i:a})){if(data.hour!==hours[a-9])waitForTime(a);else notice('停步片刻，等它现身',1);return}
 if(total()===0){if(focus)shoot();else go('atlas')}
 else if(data.recent!=null&&!data.seals[data.recent])readVolume(data.recent,complete(books[data.recent])?2:undefined)
 else if(seals()===7)go('atlas')
 else if(found(r)>=2&&(!data.restore[r]||!data.revisit[r]))go('camp')
 else if(count(r)===10&&marks(r)<2)travel(r,rocks[data.notes[2*r]?1:0]-49)
 else go(count(r)===10?'map':'book')
}

function hud(){
 researchMarkers()
 const edge=(portrait?14:25)+safe,up=portrait?18:21,ww=portrait?160:190
 for(let a of list){
 let u=(a.x-pan)*px,v=(g+8-a.y-a.h)*px
 if(u<15||u>W-15)continue
 if(tracking(a.i))continue
 if(hidden(a)){trail(a);continue}
 let active=focus===a,fresh=!data.photos[a.i*2+a.act]||(slot(a.i)===1&&data.restore[r]&&!data.revisit[r])
 if(active||!shots(a.i)||a.flee){
 let dy=R(v-27+3*Math.sin(t*3))
 frame(u-19,dy-16,38,30,active&&fresh?honey:paper,2);icon(active&&!fresh?'check':'cam',u,dy-1,active&&!fresh?16:23,active&&!fresh?pine:ink)
 rect(u-4,dy+16,8,3,ink);rect(u-2,dy+19,4,3,ink)
 if(a.flee||a.alarm>.06||a.event!=null||a.startle){
  const cap=a.flee?'受惊 · 等待':a.alarm>.06?'警觉 · 放慢':a.event!=null?moments[a.event]:'发现狮子'
  let sx=clamp(u,56,W-56)
  cut(sx-52,dy-51,104,29,a.flee||a.alarm>.25?'#a63921':pine,5)
  label(cap,sx,dy-37,14,white)
  if(a.alarm)rect(sx-46,dy-27,92*a.alarm,3,honey)
 }
 zone(u-54,dy-21,108,v-dy+a.h*px+28,active?shoot:()=>notice('向动物走近一点再拍照'),'wild')
 }
 }
 frame(edge,up,ww,55);icon('map',edge+29,up+27,33)
 label(regions[r].name,edge+51,up+18,portrait?16:18,ink,'left',true,ww-81)
 label('世界地图',edge+51,up+38,13,pine,'left')
 for(let j=0;j<4;j++)rect(edge+ww-28+j*2,up+24+j*2,14-4*j,2,ink)
 zone(edge,up,ww,59,()=>go('map'),'map')
 let y=up+67
 cut(edge+2,y,ww-4,33,'rgba(48,37,29,.84)',6);icon('sun',edge+21,y+16,18)
 label(times[data.hour]+' · '+field.weather[sky()],edge+34,y+17,14,white,'left',true,ww*.5-4);rect(edge+ww*.69,y+7,1,19,'#ab9568')
 label(found(r)+' / 5',edge+ww*.84,y+17,14,white)
 zone(edge,y,ww,34,()=>go('map'),'time')
 let boxY=y+41
 cut(edge+2,boxY,ww-4,35,'rgba(47,39,27,.89)',6)
 icon('star',edge+21,boxY+17,19)
 label('家族故事  '+seals()+'/7  ›',edge+ww/2+10,boxY+18,16,'#ffe3a2','center',true,ww-47)
 zone(edge,boxY,ww,36,()=>go('atlas'),'stories')
 trackingHint(edge,boxY+42)
 if((data.trap||vision())&&!huntHere()&&data.target==null){
  let cap=data.trap?(data.trap.shot?'相机已拍到 · 取回':'相机还需 '+Math.ceil(data.trap.end-t)+' 秒'):'夜视镜已开启'
  cut(edge+2,boxY+42,ww-4,31,pine,6)
  label(cap,edge+ww/2,boxY+58,14,paper)
  zone(edge,boxY+42,ww,31,()=>go('gearbox'),'equipment')
 }
 let p=portrait?46:54,z=portrait?9:13
 for(let [j,id,s,target] of [[2,'book','图鉴','book'],[1,'tent','营地','camp'],[0,'gear','设置','pause']]){
  let xx=W-edge-p-j*(p+z),yy=X(up,top)
  keyIcon(id,xx,yy,p,p,()=>go(target),paper,id==='gear'?p*.45:p*.61,portrait?'':s)
  if(id==='tent'&&found(r)>=2&&!data.restore[r]){cut(xx+p-12,yy-3,16,16,ink,4);cut(xx+p-10,yy-1,12,12,'#ff6742',3)}
 }
 const sz=portrait?60:66,cy=H-(portrait?90:94)
 drawStick(edge,cy,sz)
 {
  let sx=W-edge-sz*2.27-78
  button(sx,cy+6,56,sz-7,quiet?'潜行中':'潜行',sneak,quiet?pine:paper,quiet?13:16)
 }
 keyIcon('jump',W-edge-sz-12-sz*1.27,cy,sz,sz,jump,paper,30)
 keyIcon('cam',W-edge-sz*1.27,cy-11,sz*1.27,sz+11,shoot,honey,42)
 let goal
 if(!canSave)goal='本机存档不可用'
 else if(total()===0)goal='拍下第一张动物照片'
 else if(found(r)>=2&&!data.restore[r])goal='前往营地 · 修复栖息地'
 else if(data.restore[r]&&!data.revisit[r])goal='回访'+areas[r][3]+' · 拍下新伙伴'
 else if(found(r)<5)goal='探索'+areas[r][0]+' · 发现新物种'
 else if(count(r)<10)goal='观察不同的行为  '+count(r)+' / 10'
 else if(marks(r)<2)goal='跳上岩石 · 收集考察笔记 '+marks(r)+'/2'
 else if([0,1,2].every(medal))goal='自然观察家 · 三地考察完成'
 else if(total()<15)goal='打开地图 · 探索其他区域'
 else goal='翻开图鉴 · 查看观察进度'
 if(canSave)goal=objective()||goal
 let say=until>age?msg:goal,l=M(W-24,say.length*17+79),v=portrait||W<885?cy-53:cy+16
 cut((W-l)/2,v,l,39,'rgba(45,35,26,.87)',7)
 icon('star',(W-l)/2+23,v+19,19);label(say,W/2+12,v+20,16,'#fff3c9','center',true,l-42)
 zone((W-l)/2,v,l,39,goalAction,'goal')
}

function cardArt(id,x,y,w,h,mode=0){
 let key='animal'+id+'-'+mode
 if(!stamps[key]){
 let a=surface(124,88)
 art.animal(a.getContext('2d'),id,60,76,1.3,mode,1.12)
 stamps[key]=a
 }
 ctx.imageSmoothingEnabled=false;ctx.drawImage(stamps[key],x,y,w,h)
}
function strip(k,x,y,w,h){
 let key='strip'+k
 if(!stamps[key]){
 let a=surface(258,142),q=a.getContext('2d')
 art.background(q,258,172,148,k)
 art.landscape(q,261,162,130,k,134,false,0)
 art.animal(q,[0,3,8][k],165,k===2?105:138,1,0,k===1?1.4:1)
 stamps[key]=a
 }
 ctx.imageSmoothingEnabled=false;ctx.drawImage(stamps[key],x,y,w,h)
}
function tabs(x,y,w){
 for(let i=0;i<3;i++){
 let u=x+i*(w+6)/3,l=(w-12)/3
 cut(u,y,l,35,page===i?pine:'#ead3a3',4)
 label(areas[i][0],u+l/2,y+18,16,page===i?paper:ink)
 zone(u,y,l,36,()=>{page=i;ask=-1;msg=''},'tab'+i)
 }
}
function badge(i,x,y){
 let nm=animals[i][2],s=status[nm]
 cut(x,y,86,26,s[1],4);label(s[0]+' '+nm,x+43,y+14,15,white)
}
let fromStatus
function conservation(x,y,w,hh,T,small){
 const levels=[
 ['LC','无危','目前未达到近危或受威胁的标准。','#347855'],
 ['NT','近危','接近受威胁标准，或可能很快达到。','#887024'],
 ['VU','易危','在野外面临较高的灭绝风险。','#b7571a'],
 ['EN','濒危','在野外面临很高的灭绝风险。','#b63c2e'],
 ['CR','极危','在野外面临极高的灭绝风险。','#8a2328'],
 ['EW','野外灭绝','仅存于圈养、栽培或原分布区外。','#614156'],
 ['EX','灭绝','没有合理理由相信还有个体存活。','#392f34']
 ]
 const n=small?14:16
 label('IUCN 红色名录  ·  全球物种评估',x,y+11,n+1,pine,'left')
 let yy=y+(small?53:44)
 for(let [code,name,explain,col] of levels){
  let active=code===animals[detail][2]
  if(active)cut(x-5,yy-15,w+10,31,'#f3ce77',4)
  cut(x,yy-12,small?95:119,24,col,4)
  label(name+' '+code,x+(small?47:59),yy+1,n,white)
  label(explain,x+(small?102:132),yy+1,n,ink,'left',false,w-(small?105:135))
  yy+=small?41:32
 }
 wrap('易危、濒危和极危合称“受威胁”。另有数据缺乏（DD）和未评估（NE）两类。全球等级与某地的数量可能不同。',x,yy+(small?6:0),w,n,ink,21)
 button(x,T+hh-65,w,43,'返回'+animals[detail][0]+'的手记',close,honey)
}
function specimen(id,x,y,w,h,known){
 if(known){cardArt(id,x,y,w,h);return}
 let key='silhouette'+id
 if(!stamps[key]){
  const a=surface(124,88),q=a.getContext('2d')
  art.animal(q,id,60,76,1.3,0,1.12)
  q.globalCompositeOperation='source-in';q.fillStyle='#937958';q.fillRect(0,0,124,88)
  stamps[key]=a
 }
 ctx.drawImage(stamps[key],x,y,w,h)
}
function atlas(x,y,w,hh,T,small){
 let cols=small?2:4,pad=small?9:12,cw=(w-(cols-1)*pad)/cols,ch=small?96:140
 for(let j=0;j<8;j++){
  let u=x+(j%cols)*(cw+pad),v=y+4+F(j/cols)*(ch+pad)
  let b=books[j],done=data.seals[j]
  if(!b){
   frame(u,v,cw,ch,pine,3)
   icon('star',u+cw/2,v+(small?20:32),small?23:30)
   label(seals()===7?'自然史收藏家':seals()+' / 7 枚印章',u+cw/2,v+ch*.53,17,white)
   label('发现 '+total()+' / 15 种',u+cw/2,v+ch*.78,14,paper)
   continue
  }
  frame(u,v,cw,ch,done?'#ffe19b':'#fff0cb',3)
  const num=collected(b)
  label(b.name,u+12,v+21,16,b.color,'left')
  label(num+'/'+b.ids.length,u+cw-12,v+21,15,b.color,'right')
  const iw=M(cw/b.ids.length,small?63:83)
  b.ids.forEach((id,j)=>specimen(id,u+(cw-b.ids.length*iw)/2+j*iw,v+(small?48:69)-iw*.35,iw,iw*.7,shots(id)))
  if(done)icon('star',u+cw-20,v+ch-18,19)
  if(num===0)label(b.title,u+cw/2,v+ch-17,13,'#815e40','center',true,cw-14)
  else label(done?'已集齐':complete(b)?'领取印章 →':num>1?'扩散已解锁':'起源已解锁',u+cw/2,v+ch-17,14,pine)
  if(!small){rect(u+15,v+ch-38,cw-30,5,'#dfc79a');rect(u+15,v+ch-38,(cw-30)*num/b.ids.length,5,b.color)}
  zone(u,v,cw,ch,()=>readVolume(j),'volume'+j)
 }
 label('每卷收录代表物种。点剪影找线索，集齐后解开谜题。',x+w/2,T+hh-35,small?14:16,'#775339','center',true,w)
}
function story(x,y,w,hh,T,small){
 let b=books[volume],num=collected(b),done=data.seals[volume]
 let lineW=small?w:212
 let left=x+(small?0:lineW+23),rw=small?w:w-lineW-23
 let startY=small?y+120:y+6,cx=left+rw/2
 const next=unseen(b)
 for(let j=0;j<b.ids.length;j++){
  let id=b.ids[j],known=shots(id)>0
  let iw=small?(w-8*(b.ids.length-1))/b.ids.length:lineW
  let u=small?x+j*(iw+8):x,v=y+(small?3:6+j*95),h=small?103:84
  frame(u,v,iw,h,known?'#f5e3ae':'#f1dbb7',2)
  let sw=small?75:86
  specimen(id,small?u+(iw-sw)/2:u+3,small?v+1:v+11,sw,sw*.7,known)
  let tx=small?u+iw/2:u+88,ty=v+(small?63:31),align=small?'center':'left'
  let cap=small?iw-10:iw-94
  label(known?animals[id][0]:areas[regionOf(id)][0],tx,ty,small?14:16,ink,align,true,cap)
  label(known?status[animals[id][2]][0]+' · 已收集':'追踪线索 →',tx,ty+21,14,known?pine:red,align,true,cap)
  zone(u,v,iw,h,()=>{if(known)openSpecies(id);else watchFor(id)},'seek'+id)
 }
 for(let j=0;j<3;j++){
  let locked=j===0?!num:j===1?num<2:!complete(b)
  let width=(rw-12)/3,u=left+j*(width+6)
  cut(u,startY,width,34,j===leaf?pine:locked?'#ead9b7':'#e9c779',4)
  label(['起源','扩散','今天'][j]+(locked?' · 待解锁':''),u+width/2,startY+17,locked?13:16,j===leaf?white:ink)
  zone(u,startY,width,35,()=>{leaf=j;wrong=false},'chapter'+j)
 }
 let v=startY+62
 let locked=leaf===0?!num:leaf===1?num<2:!complete(b)
 let quiz=!locked&&leaf===2&&!done
 let a=b.arc[leaf],cap=locked?['第一条线索','再发现一种动物','收齐本卷代表物种'][leaf]:quiz?'最后一页 · 保护选择':a[0]
 label(cap,left,v,small?19:22,b.color,'left',true,rw-41)
 if(done)icon('star',left+rw-16,v,25)
 if(locked){
  wrap(hints[next],left,v+35,rw,17,ink,25)
  label(areas[regionOf(next)][0]+'  /  '+site(next)+'  /  '+(next<9?'任意时段':times[hours[next-9]]),left,v+106,16,pine,'left')
  wrap(next<9?'观察沿途的动物，靠近后按下快门。':'到达标记后，按提示切换时段，停下脚步等待它现身。',left,v+139,rw,15,ink,22)
 }else if(quiz){
  wrap(b.question,left,v+34,rw,17,ink,24)
  for(let j=0;j<2;j++)button(left,v+86+j*51,rw,41,b.choices[j],()=>{
   if(j!==b.answer){wrong=true;return}
   data.seals[volume]=true;wrong=false;save()
   ;[480,604,720,960].forEach((f,n)=>tone(f,.25,f*1.08,n*.09))
  },wrong&&j!==b.answer?'#f6c398':paper,16)
  if(wrong)label(b.clue,cx,v+209,14,red,'center',true,rw)
 }else{
  wrap(a[1],left,v+35,rw,small?16:18,ink,small?23:28)
  let by=T+hh-103
  if(next!=null&&!small){
   cut(left,by-69,rw,47,'#efd9a7',4)
   icon('paw',left+20,by-46,19,b.color)
   label(hints[next],left+42,by-45,15,ink,'left',false,rw-56)
  }
  if(leaf===2&&done)label('★ 已获得「'+b.name+'」印章',left,by,16,pine,'left')
  else label(num+' / '+b.ids.length+' 种已收集',left,by,15,pine,'left')
  if(!mobile&&a[2]){
   label('资料出处 ↗',left+rw,by,14,'#765334','right')
   zone(left+rw-99,by-15,99,31,()=>window.open(a[2],'_blank','noopener,noreferrer'),'source')
  }
 }
 let forward=leaf<2&&!locked&&(leaf===0?num>=2:complete(b))
 button(x,T+hh-64,(w-12)*.43,42,'全部故事',()=>go('atlas'))
 let text=forward?(leaf?'解开终章':'阅读扩散篇'):next!=null?'追踪下一种':done?'继续收集':'返回野外'
 button(x+(w-12)*.43+12,T+hh-64,(w-12)*.57,42,text,()=>{
  if(forward){leaf++;wrong=false}
  else if(next!=null)watchFor(next)
  else go(done?'atlas':'field')
 },honey)
}

// Load the real-world reference only after a player has unlocked the species.
const pictures={}
function reference(i,x,y,w,h,full=false){
 let row=portraits[i],entry=pictures[i]
 if(!entry){
  const img=mobile?wx.createImage():new Image()
  entry=pictures[i]={img}
  img.onload=()=>{entry.ok=true}
  img.onerror=()=>{entry.error=true}
  img.src=mobile?row.file:row.file.startsWith('data:')?row.file:'minigame/'+row.file
 }
 rect(x,y,w,h,'#253831')
 if(!entry.ok){label(entry.error?'照片未载入':'正在显影…',x+w/2,y+h/2,15,white);return}
 let im=entry.img,iw=im.width,ih=im.height,s=(full?M:X)(w/iw,h/ih)
 // Keep the entire portrait in the enlarged view, with no distortion.
 ctx.save();ctx.imageSmoothingEnabled=true
 ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
 const fy=full?.5:({3:.08,4:.26,5:.31,7:.19,11:.58,13:.28}[i]||.5)
 ctx.drawImage(im,x+(w-iw*s)/2,y+(h-ih*s)*fy,iw*s,ih*s)
 ctx.restore()
}
function enlarge(real){
 back=view;zoomed=real;go('enlarged')
}
function currentPhoto(){
 if(view==='photo'||view==='enlarged'&&back==='photo')return review.p
 if(view==='enlarged'&&back==='scenes')return data.scenes[sceneIndex]
 return data.photos[detail*2+sel]
}
function print(p){
 if(review&&p===review.p){
  if(!review.frame)review.frame=expose(p,surface(p.w,p.hp))
  return review.frame
 }
 if(view==='scenes'||view==='enlarged'&&back==='scenes'){
  let k='moment'+p.event
  return stamps[k]||(stamps[k]=expose(p,surface(p.w,p.hp)))
 }
 return photoImage(detail,sel)
}
function takeLook(x,y,w,hh,T,small){
 const info=portraits[detail],p=currentPhoto(),ww=w,ht=hh-(small?258:223),mid=x+w/2
 rect(x-3,y-2,w+6,ht+6,ink)
 if(zoomed)reference(detail,x,y,w,ht,true)
 else{
  let b=print(p),s=M(ww/b.width,ht/b.height)
  rect(x,y,w,ht,'#203b31')
  ctx.imageSmoothingEnabled=false;ctx.drawImage(b,x+(ww-b.width*s)/2,y+(ht-b.height*s)/2,b.width*s,b.height*s)
 }
 zone(x,y,w,ht,()=>{zoomed=!zoomed},'compare')
 let ty=y+ht+23
 label(zoomed?info.hint:site(detail)+'  ·  '+times[p.h]+'  ·  '+(p.actors?shotLabel(p):animals[detail][3+sel]),mid,ty,small?15:17,pine,'center',true,w)
 if(zoomed){
  let first='摄影  '+info.by+'   /   '+(detail===10?'Wikimedia Commons':'iNaturalist')
  label(first+(mobile?'':' ↗'),mid,ty+28,15,ink,'center',false,ww)
  label(info.lic+'   ·   查看许可'+(mobile?'':' ↗'),mid,ty+54,14,'#35604b')
  const source=(url)=>{if(mobile){if(wx.setClipboardData)wx.setClipboardData({data:url})}else window.open(url,'_blank','noopener,noreferrer')}
  zone(x,ty+12,w,28,()=>source(info.url),'photographer')
  zone(x,ty+41,w,26,()=>source(info.license),'license')
 }else{
  if(p.values)label('清晰 '+p.values[0]+'   构图 '+p.values[1]+'   行为 '+p.values[2]+'   环境 '+p.values[3]+'   无干扰 '+p.values[4],mid,ty+29,15,ink,'center',false,ww)
  label(p.values?stars(p.score)+'    '+p.score+' / 100':'早期观察记录',mid,ty+54,16,pine)
 }
 button(x,T+hh-67,(w-12)/2,42,zoomed?'查看我的照片':'查看实拍',()=>{zoomed=!zoomed},honey)
 button(x+(w+12)/2,T+hh-67,(w-12)/2,42,'返回',close)
}
function encounter(x,y,w,hh,T,small){
 const i=detail,a=animals[i],l=small?w:M(395,w*.53),p=currentPhoto(),k=print(p)
 let v=y+5,tw=(l-10)/2,th=R(tw*96/158),tx=small?x:x+l+23,ww2=small?w:w-l-23
 for(let j of [0,1]){
  let u=x+(tw+10)*j
  rect(u-2,v-2,tw+4,th+4,ink)
  if(!j){ctx.imageSmoothingEnabled=false;ctx.drawImage(k,u,v,tw,th)}
  else reference(i,u,v,tw,th)
  cut(u+4,v+th-25,j?88:75,22,'rgba(30,35,24,.86)',3)
  label(j?'实拍 · 放大':'我的照片',u+(j?48:42),v+th-14,14,white)
  zone(u,v,tw,th,()=>enlarge(!!j),j?'reference':'snapshot')
 }
 let by=v+th+12
 if(view==='detail'){
  for(let j=0;j<2;j++){
   button(x+j*(tw+10),by,tw,32,data.photos[i*2+j]?a[j+3]:'待拍 · '+a[j+3],()=>{
    if(data.photos[i*2+j])sel=j
    else{if(i>=9){data.hour=hours[i-9];data.dial=0}travel(regionOf(i),where(i)-119);notice('停留观察，等它'+a[j+3]+'时拍照')}
   },j===sel?pine:paper,14)
  }
 }else{
  let info=review.unlocked.length?'新装备 · '+review.unlocked.join('、'):review.finished?'追踪完成  +1':p.remote?'红外相机':site(i)+' · '+times[p.h]
  label((p.event!=null?'特别瞬间 · '+moments[p.event]:a[3+sel])+'    /    '+info,x+l/2,by+13,16,pine,'center',true,l)
 }
 let sy=by+56
 if(p.values){
  cut(x,sy-14,l,30,'#f2d69a',4)
  label(stars(p.score)+'  '+p.score+' 分',x+10,sy+1,17,'#804817','left')
  let words=view==='detail'?'最佳记录':!review.better?'保留最佳 '+review.previous+' 分':review.previous?'刷新最佳':'已收入图鉴'
  label(words,x+l-10,sy+1,14,pine,'right')
  label('清晰 '+p.values[0]+'   构图 '+p.values[1]+'   行为 '+p.values[2]+'   环境 '+p.values[3]+'   无干扰 '+p.values[4],x+l/2,sy+33,14,ink,'center',false,l)
 }else label('早期观察记录 · 再拍一张可获得评分',x+l/2,sy,15,pine)
 if(!small){
  label('考察地  /  '+regions[regionOf(i)].name+' · '+times[p.h]+' · '+field.weather[p.sky||0],x,sy+66,15,'#835b38','left')
  label('摄影  /  '+portraits[i].by+'  ·  '+portraits[i].lic,x,sy+91,14,'#835b38','left',false,l)
 }
 let ty=small?sy+67:v+13
 label(a[0],tx,ty,small?20:23,ink,'left',true,ww2-121)
 badge(i,x+w-113,ty-14)
 cut(x+w-24,ty-13,23,24,'#e8c383',5);label('?',x+w-12,ty,17,ink)
 zone(x+w-116,ty-19,118,39,()=>{fromStatus=view;view='status';buttons=[]},'status')
 label(a[1]+(small?'  ·  '+regions[regionOf(i)].name:''),tx,ty+24,15,'#846448','left',false,ww2)
 let yy=ty+51,n=small?14:16,sp=small?18:22
 for(let j of [0,1,2]){
  let head=['生态','习性','威胁'][j]
  label(head,tx,yy,n,pine,'left')
  yy=wrap(a[5+j],tx+41,yy,ww2-41,n,ink,sp)+(small?4:9)
 }
 const b=T+hh-91
 label('IUCN 全球等级  ·  资料来自'+a[8]+(mobile?'':'  ↗'),small?W/2:tx,b,small?13:14,'#746143',small?'center':'left',false,ww2)
 if(!mobile)zone(tx,b-13,ww2,26,()=>window.open(a[9],'_blank','noopener,noreferrer'),'source')
 let vol=books[family(i)]
 button(x,T+hh-66,(w-10)/2,43,vol.name+'故事  '+collected(vol)+'/'+vol.ids.length,()=>readVolume(family(i)),paper,small?15:17)
 let ready=found(r)>=2&&!data.restore[r]
 button(W/2+5,T+hh-66,(w-10)/2,43,ready?'前往营地':'继续探索',()=>go(ready?'camp':'field'),honey)
}
function scrapbook(x,y,w,hh,T,small){
 const tips=momentTips
 for(let slot=0;slot<3;slot++){
  let j=scenePage*3+slot
  let p=data.scenes[j],u=x+(small?0:slot*(w+12)/3),v=y+9+(small?slot*128:0),l=small?w:(w-24)/3
  frame(u,v,l,small?118:272,'#f6dfae',2)
  let iw=small?112:l-24,ih=iw*96/158,ix=u+12,iy=v+(small?24:13)
  if(p){ctx.imageSmoothingEnabled=false;ctx.drawImage(print(p),ix,iy,iw,ih)}
  else{cut(ix,iy,iw,ih,'#425846',6);icon('cam',ix+iw/2,iy+ih/2,36,paper)}
  let tx=small?ix+iw+11:u+13,ty=small?v+23:iy+ih+24
  label(moments[j]+(p?'   '+p.score+' 分':''),tx,ty,17,pine,'left')
  wrap(p?'已收录  ·  点开查看照片':tips[j],tx,ty+27,l-(tx-u)-12,14,ink,19)
  zone(u,v,l,small?118:273,()=>{
   if(p){detail=p.i;sel=p.act;sceneIndex=j;enlarge(false)}
   else{
    const i=momentTargets[j],z=regionOf(i)
    delete data.hunt;delete data.target
    data.hour=[0,0,0,0,0,0,3,1,2][j];data.dial=0
    data.seasons[z]={kind:j===3?1:j===5?3:0,elapsed:0}
    travel(z,j===2?1132:i===0?start:where(i)-114)
    notice(j===2?'向右跳上三层岩阶':tips[j],3)
   }
  },'event'+j)
 }
 button(x,T+hh-72,w*.23,46,'‹ 上页',()=>{scenePage=(scenePage+2)%3},paper,15)
 button(x+w*.25,T+hh-72,w*.5,46,'图鉴  ·  已收录 '+momentsDone()+'/9',close,honey,15)
 button(x+w*.77,T+hh-72,w*.23,46,'下页 ›',()=>{scenePage=(scenePage+1)%3},paper,15)
}
// World chart and expedition planning. The camera always uses real lon/lat.
let chart={zoom:1,cx:0,cy:0},mapDrag=null,chartRect=null,plan=-1,planHour=data.hour,planSky=0
let displayRegion=r,trapPick=0,caseTab=0,museumFrom=false
const resetChart=()=>{chart={zoom:1,cx:0,cy:0}}
function planTrip(i=-1){
 if(i>=0){page=regionOf(i);plan=i;planHour=i>=9?hours[i-9]:data.hour;planSky=data.seasons[page].kind}
 else{page=r;plan=-1;planHour=data.hour;planSky=data.seasons[r].kind}
 resetChart()
}
function pickArea(n,zoom=false){
 if(page!==n){plan=-1;planHour=data.hour;planSky=data.seasons[n].kind}
 page=n
 let s=regions[n]
 if(zoom||chart.zoom>1){chart.zoom=X(3,chart.zoom);chart.cx=s.lon;chart.cy=s.lat}
}
function mapZoom(d){
 chart.zoom=clamp(chart.zoom*(d>0?1.6:1/1.6),1,12)
 if(chart.zoom===1)resetChart()
 else if(!chart.moved){let s=regions[page];chart.cx=s.lon;chart.cy=s.lat}
}
function chartView(x,y,w,h){
 const z=chart,scale=M(w/360,h/180)*z.zoom
 let mx=X(0,180-w/(2*scale)),my=X(0,90-h/(2*scale))
 z.cx=clamp(z.cx,-mx,mx);z.cy=clamp(z.cy,-my,my)
 let toX=lon=>x+w/2+(lon-z.cx)*scale,toY=lat=>y+h/2-(lat-z.cy)*scale
 chartRect={x,y,w,h,scale}
 let key=[w,h,z.cx,z.cy,scale].join(':')
 if(key!==z.key){
  if(!z.cache||z.cache.width!==R(w*1.5)||z.cache.height!==R(h*1.5))z.cache=surface(R(w*1.5),R(h*1.5))
  let k=z.cache.getContext('2d')
  k.setTransform(1.5,0,0,1.5,0,0);field.geography(k,earth,w,h,scale,z.cx,z.cy)
  z.key=key
 }
 rect(x-3,y-3,w+6,h+6,ink)
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
 ctx.imageSmoothingEnabled=true;ctx.drawImage(z.cache,x,y,w,h)
 function words(s,u,v,n){
  label(s,u+1,v+1,n,'#244b4c');label(s,u,v,n,'#fff5c3')
 }
 if(z.zoom<2){
  for(let [name,ln,lt] of [['北美洲',-108,52],['南美洲',-60,-32],['欧洲',17,53],['亚洲',93,49],['非洲',24,17],['大洋洲',135,-25],['南极洲',0,-78]]){
   if((w>475||!['南美洲','非洲','欧洲'].includes(name))&&!(name==='非洲'&&scale<1.43))words(name,toX(ln),toY(lt),w<475?10:14)
  }
 }else for(let [name,ln,lt] of [['巴西',-51,-12],['秘鲁',-76,-8],['南美洲',-60,-28],['坦桑尼亚',35,-7],['肯尼亚',38,2],['印度洋',64,-14],['太平洋',-99,-9],['大西洋',-25,11]]){
  let u=toX(ln),v=toY(lt)
  if(regions.every(s=>Math.hypot(toX(s.lon)-u,toY(s.lat)-v)>45))words(name,u,v,14)
 }
 words('赤道',x+21,toY(0)-10,11)
 // Numbered callouts keep the two Amazon sites selectable on a small screen.
 for(let j of [0,1,2].filter(j=>j!==page).concat(page)){
  let s=regions[j],u=toX(s.lon),v=toY(s.lat),active=j===page
  if(u<x||u>x+w||v<y||v>y+h)continue
  let d=portrait?17:19,tx=clamp(u+(j===1?-29:31),x+d,x+w-d),ty=clamp(v+(j===2?-33:31),y+d,y+h-d)
  ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(tx,ty);ctx.lineWidth=3;ctx.strokeStyle=ink;ctx.stroke()
  ctx.lineWidth=1.5;ctx.strokeStyle=paper;ctx.stroke()
  if(active){ctx.beginPath();ctx.arc(u,v,10+2*Math.sin(age*3),0,7);ctx.strokeStyle='#ffe887';ctx.lineWidth=2;ctx.stroke()}
  cut(u-6,v-6,12,12,ink,3);cut(u-4,v-4,8,8,active?honey:white,2)
  let wide=portrait?30:j===2?106:91
  if(!portrait)tx=clamp(tx+(j===1?-35:j===2?16:35),x+wide/2+3,x+w-wide/2-3)
  cut(tx-wide/2-2,ty-16,wide+4,34,ink,6)
  cut(tx-wide/2,ty-14,wide,29,active?honey:paper,5)
  label((j+1)+(portrait?'':' '+s.name),tx,ty+1,portrait?15:14,ink,'center',true,wide-8)
  zone(tx-wide/2-3,ty-20,wide+6,40,()=>pickArea(j,active),'pin'+j)
  let rad=scale<1.6?7:12
  zone(u-rad,v-rad,rad*2,rad*2,()=>pickArea(j,active),'point'+j)
 }
 ctx.restore()
 let sz=portrait?31:35
 for(let j=0;j<3;j++)button(x+w-sz-7,y+6+j*(sz+6),sz,sz,['＋','−','全图'][j],()=>{if(j===2)resetChart();else mapZoom(j?-1:1)},paper,j===2?12:20)
 let txt=portrait?'经纬定位':'Natural Earth  ·  选标记或拖动地图'
 cut(x+6,y+h-27,portrait?69:225,22,'rgba(18,55,55,.8)',3)
 label(txt,x+(portrait?41:119),y+h-15,12,white)
}
function depart(){
 let i=plan
 if(planHour!==data.hour||i>=0){data.hour=planHour;data.dial=0}
 if(data.seasons[page].kind!==planSky||i>=0)data.seasons[page]={kind:planSky,elapsed:0}
 if(i>=0){
  data.target=i
  data.hunt={i,step:0,still:0}
  travel(page,where(i)-292)
  notice('追踪'+animals[i][0]+' · 靠近标记，停下调查',2.3)
 }else{
  delete data.target;delete data.hunt
  travel(page)
 }
}
function mapScreen(x,y,w,h,small){
 const s=regions[page],left=small?w:w*.625-11,deck=small?clamp(h*.347,154,242):h-118
 chartView(x,y+2,left,deck)
 const yy=y+deck+13,tw=(left-14)/3
 for(let j=0;j<3;j++)button(x+j*(tw+7),yy,tw,small?32:42,(j+1)+' '+regions[j].name,()=>pickArea(j),j===page?pine:paper,small?13:16)
 if(!small){
  label(s.reason,x,yy+68,16,ink,'left',false,left)
  label('按经纬度定位考察区  ·  进入后为缩尺场景  ·  不代表完整分布范围',x,yy+94,13,'#805a3b','left',false,left)
 }
 const u=small?x:x+left+24,v=small?yy+46:y,l=x+w-u,room=h-(v-y)
 const thumb=small?0:68
 if(!small){rect(u,v,l,thumb,'#2e493b');strip(page,u,v,123,thumb)}
 let lx=small?u:u+134
 label(s.country+' · '+s.name,lx,v+(small?9:18),small?17:19,small?pine:paper,'left',true,small?l-116:l-134)
 label(Math.abs(s.lat)+'°S   '+Math.abs(s.lon)+'°'+(s.lon>0?'E':'W'),small?u+l:lx,v+(small?10:46),13,small?'#805538':'#ffdc8b',small?'right':'left',false)
 label(s.place+'  ·  记录 '+found(page)+'/5',u,v+(small?34:91),14,ink,'left')
 label('点选目标追踪',u+l,v+(small?34:91),13,pine,'right')
 let start=v+(small?47:107),fh=small?39:45,controls=y+h-fh-50
 let sh=(controls-start-5)/5
 for(let [j,i] of routes[page].entries()){
  let ty=start+j*sh
  cut(u,ty,l,sh-3,i===plan?'#ffce60':j%2?'#f3dba5':'#ecd09a',4)
  if(sh>32){let ih=M(sh-4,42);cardArt(i,u+4,ty+(sh-ih)/2-2,ih*1.41,ih)}
  else icon(i===plan?'star':'paw',u+15,ty+sh/2-1,15,pine)
  label(animals[i][0],u+(sh>32?M(sh-4,42)*1.41+8:32),ty+sh/2-1,small?14:16,ink,'left',true,l*.49)
  label(i===plan?'✓ 追踪':i>=9?times[hours[i-9]]+' · 隐秘':shots(i)?'已收录':'待发现',u+l-11,ty+sh/2-1,13,pine,'right')
  zone(u,ty,l,sh,()=>{plan=i===plan?-1:i;if(plan>=9)planHour=hours[plan-9]},'plan'+i)
 }
 const half=(l-8)/2
 button(u,controls,half,35,'时段 · '+times[planHour]+'  ›',()=>{planHour=field.day[(field.day.indexOf(planHour)+1)%4]},paper,14)
 button(u+half+8,controls,half,35,'天气 · '+field.weather[planSky]+'  ›',()=>{planSky=(planSky+1)%4},paper,14)
 button(u,y+h-fh,l,fh,plan<0?'自由探索  ·  '+s.name+'  →':'追踪'+animals[plan][0]+'  →',depart,honey,17)
}
function hub(){
 let small=portrait,ww=M(W-safe*2-22,small?505:1054),hh=M(H-16,small?802:608)
 let l=(W-ww)/2,T=X((H-hh)/2,top?M(top,H-hh-8):0),x=l+(small?14:23),w=W-x*2
 frame(l,T,ww,hh,paper,5)
 const titles=['世界地图','自然博物馆','野外装备']
 let available=small?w-49:478,span=(available-12)/3
 for(let [j,v] of ['map','museum','gearbox'].entries()){
  button(x+j*(span+6),T+13,span,36,titles[j],()=>{if(view!==v)go(v)},view===v?pine:paper,small?14:17)
 }
 if(!small){
  label('观察积分  '+pointsEarned()+'     /     物种  '+total()+' · 15',x+w-64,T+33,16,pine,'right')
 }
 keyIcon('close',x+w-36,T+14,36,33,close,paper,15)
 rect(x,T+60,w,2,'#d6ac67')
 let y=T+75,h=hh-99
 if(view==='map')mapScreen(x,y,w,h,small)
 if(view==='gearbox')gearRoom(x,y,w,h,small)
 if(view==='museum')museum(x,y,w,h,small)
}
function equipmentMark(x,y,j){
 cut(x-22,y-22,44,44,'#cda262',8)
 cut(x-20,y-20,40,40,'#3e614d',7)
 if(j===0||j===2){
  for(let d of [-1,1]){
   rect(x+d*8-4,y-12,8,17,'#252d30')
   rect(x+d*8-6,y-6,12,15,j?'#91b665':'#b9bd9b')
   rect(x+d*8-5,y-2,10,10,'#282e31')
   rect(x+d*8-3,y,6,5,j?'#a2fb66':'#66c8d6')
  }
  rect(x-4,y-3,8,3,'#e5cf94')
 }else if(j===1){
  rect(x-15,y-6,29,13,'#d2bc89');rect(x-15,y-8,5,18,ink);rect(x+8,y-7,7,15,ink)
  rect(x-8,y-7,3,15,ink);rect(x-3,y-7,2,15,ink);rect(x+13,y-6,3,12,'#8ddbd1')
 }else icon('cam',x,y,29,white)
}
function gearRoom(x,y,w,h,small){
 let pts=pointsEarned(),step=M(small?86:79,(h-154)/4)
 label('观察积分   '+pts,x,y+10,18,pine,'left')
 label('新物种 +2    双行为 +1    追踪完成 +1',x+w,y+10,14,ink,'right',false,w-150)
 for(let [j,[title,level,body]] of field.tools.entries()){
  const v=y+32+step*j,active=pts>=level
  cut(x,v,w,step-6,active?'#d9dfae':'#efdbad',6)
  equipmentMark(x+33,v+(step-6)/2,j)
  label(title,x+65,v+16,16,ink,'left')
  label(active?j===3?'可布设':'自动启用':'还差 '+(level-pts)+' 分',x+w-9,v+16,14,active?pine:'#966336','right')
  wrap(body,x+65,v+38,w-74,small?13:15,ink,17)
 }
 let p=data.trap,ix=routes[r][trapPick]
 let vy=y+h-100
 label(p?'红外相机 · '+regions[regionOf(p.i)].name:'当前考察地 · '+regions[r].name,x,vy,16,pine,'left')
 label(p?(p.shot?'已拍摄，待取回':'野外剩余 '+Math.ceil(X(0,p.end-t))+' 秒'):'积分自动累计，无需消耗',x+w,vy,14,ink,'right')
 if(p){
  button(x,vy+24,w,51,p.shot?'查看自动拍摄 · '+animals[p.i][0]:'回到野外 · 等候相机记录',()=>p.shot?takeTrap():go('field'),honey)
 }else if(pts>=14){
  button(x,vy+24,w*.55,51,animals[ix][0]+'  ›',()=>{trapPick=(trapPick+1)%5})
  button(x+w*.55+10,vy+24,w*.45-10,51,'布设相机',()=>{
   data.trap={i:ix,end:t+24};save();go('field');notice('布设完成 · 可前往其他地点探索')
  },honey)
 }else button(x,vy+24,w,51,'去世界地图寻找新物种',()=>go('map'),honey)
}
function bestOf(i){
 const a=data.photos[i*2],b=data.photos[i*2+1]
 return !a?1:!b?0:(b.score||0)>(a.score||0)?1:0
}
function visitGallery(i){
 if(!shots(i)){watchFor(i);return}
 museumFrom=true;detail=i;sel=bestOf(i);go('detail')
}
function museum(x,y,w,h,small){
 let space=(w-12)/3
 for(let j=0;j<3;j++)button(x+j*(space+6),y,space,small?34:39,['生态展厅','摄影展','标本柜'][j],()=>{caseTab=j},caseTab===j?honey:paper,16)
 const v=y+(small?49:58)
 if(caseTab===2){specimenCases(x,v,w,h-(v-y),small);return}
 for(let j=0;j<3;j++){
  let tx=x+j*(space+6),active=displayRegion===j
  cut(tx,v,space,33,active?pine:'#e8cc8f',4)
  label(areas[j][0]+' '+found(j)+'/5',tx+space/2,v+17,small?14:16,active?white:ink,'center',true,space-6)
  zone(tx,v,space,34,()=>{displayRegion=j},'hall'+j)
 }
 let start=v+46,ht=y+h-start-40,m=displayRegion,ids=routes[m]
 const base=start+ht
 cut(x,start,w,ht,'#503424',7)
 cut(x+5,start+5,w-10,ht-10,'#2b473e',5)
 if(caseTab===0&&!small){
  let key='habitat'+m+data.restore[m]
  if(!stamps[key]){
   const px=surface(556,140),c=px.getContext('2d')
   art.background(c,556,160,121,m);art.landscape(c,556,160,121,m,216,data.restore[m],0);art.landscape(c,556,160,121,m,216,data.restore[m],1)
   if(m===2){
    art.shallows(c,282,138,0,true);art.shallows(c,521,138,0,true)
   }
   stamps[key]=px
  }
  ctx.imageSmoothingEnabled=false;ctx.drawImage(stamps[key],x+9,start+9,w-18,ht-64)
 }
 for(let [j,i] of ids.entries()){
  let col=small?j%2:j,row=small?F(j/2):0,cols=small?2:5,rows=small?3:1
  let tw=(w-20)/cols,th=(ht-18)/rows,xx=x+10+col*tw,yy=start+9+row*th
  let known=shots(i)>0,sel=bestOf(i),p=data.photos[i*2+sel],cx=xx+tw/2
  let ww=M(tw-16,(th-39)*(caseTab?1.64:1.44)),hh=ww/(caseTab?1.64:1.44)
  let v=small?yy+(th-hh-32)/2:caseTab?yy+(th-hh-68)/2:yy+th-hh-51
  if(caseTab){
   frame(cx-ww/2-4,v-5,ww+8,hh+9,'#edc583',2)
   if(p)ctx.drawImage(photoImage(i,sel),cx-ww/2,v,ww,hh)
   else{rect(cx-ww/2,v,ww,hh,'#253b37');icon('cam',cx,v+hh/2,24,paper)}
   if(p&&p.score)label(stars(p.score)+'  '+p.score,cx,v+hh+15,small?12:15,honey)
  }else{
   if(small){rect(xx+4,yy+1,tw-8,th-8,'#486758');rect(xx+4,yy+th-11,tw-8,5,'#b67743')}
   if(!small&&[3,4,13].includes(i)){
    let by=i===4?v+hh*.36:v+hh*.87
    rect(cx-tw*.34,by,tw*.68,8,'#573525');rect(cx-tw*.34,by,tw*.68,3,'#a16e3f')
   }
   if(known){
    const drop=!small&&(i===8||i===14)?hh*.21:0
    art.animal(ctx,i,cx,v+hh*.91-drop,age+.5*i,p.act||0,M(ww/108,hh/(anchors[i]+14)),j<2?1:-1)
   }
   else specimen(i,cx-ww/2,v,ww,hh,false)
  }
  const by=small?yy+th-24:yy+th-19
  cut(xx+8,by-14,tw-16,26,known?'#f5d593':'#71513b',3)
  label(known?animals[i][0]:'去寻找  ›',cx,by,small?13:16,known?ink:paper,'center',true,tw-22)
  zone(xx,yy,tw,th,()=>visitGallery(i),'exhibit'+i)
 }
 if(small){
  let bx=x+w*.75,by=base-(ht-18)/6
  icon('star',bx,by-26,27)
  label(total()+' / 15 种',bx,by+5,15,white)
  label('家族印章 '+seals()+'/7',bx,by+30,13,paper)
 }
 label(caseTab?'每种动物展出得分最高的照片，点击可放大对照。':'点击动物查看手记，点击剪影前往真实考察地。',x+w/2,base+24,15,pine,'center',false,w)
}
const samples=[
 ['三趾马类的足骨','化石复原','对比中央与两侧的趾骨，哪根更粗？一些古代马类用三趾行走，现代斑马主要靠一趾承重。',0,'https://www.floridamuseum.ufl.edu/fossil-horses/amazing-feets/'],
 ['猛犸象的臼齿','化石复原','齿面有一道道平行的隆脊，适合研磨草。想一想，草原象如何找到足够的食物？',1,'https://www.amnh.org/explore/news-blogs/mammoth-mastodon-differences'],
 ['鲸类的胸鳍','骨骼示意','鳍里藏着腕骨和一排排指骨。它们保留了鲸类陆生祖先的前肢结构。',6,'https://naturalhistory.si.edu/sites/default/files/media/file/whaleevolution-fossil-skull-and-forelimb-photos.pdf']
]
function boneArt(id,x,y,s,active){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s)
 const bone=active?'#ffe5ac':'#819080',shadow=active?'#bd8951':'#516d61'
 function joint(a,b,c,d,w){
  ctx.lineCap='round'
  for(let [offset,color] of [[2,shadow],[0,bone]]){
   ctx.beginPath();ctx.moveTo(a,b+offset);ctx.lineTo(c,d+offset);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()
  }
 }
 if(id===1){
  joint(-22,11,-17,24,8);joint(21,11,14,24,8)
  for(let a=-30;a<=30;a+=6){let v=R(Math.abs(a)/6);joint(a,-19+v,a,10-v,5)}
 }else if(!id){
  joint(0,-36,0,-11,12)
  for(let n=-1;n<=1;n++){
   let a=n*12,d=n*21,v=n?14:24
   joint(a,-7,d,v-8,n?6:10);joint(d,v,d+n*4,v+8,n?7:11)
  }
 }else{
  joint(-33,18,-19,11,10);joint(-15,5,-5,-2,6);joint(-13,13,-5,8,6)
  for(let j=0;j<5;j++)for(let i=0;i<(j===0?2:j===4?3:4);i++){
   let u=2+i*9,v=(j-2)*(5+i*2)-i*2
   joint(u,v,u+4,v+j-4,3)
  }
 }
 ctx.restore()
}
function specimenCases(x,y,w,h,small){
 for(let [j,[title,kind,info,n,url]] of samples.entries()){
  let b=books[n],known=complete(b)
  const l=small?w:(w-24)/3,th=small?(h-17)/3:h,u=x+(small?0:j*(l+12)),v=y+(small?j*(th+8):0)
  cut(u,v,l,th,'#ecd29e',6)
  let side=small?86:l-24,ht=small?th-20:M(140,th*.33)
  cut(u+10,v+9,side,ht,'#2e4e45',6)
  boneArt(j,u+10+side/2,v+9+ht/2,M((side-10)/80,(ht-8)/80),known)
  const tx=small?u+106:u+14,ty=small?v+17:v+ht+32,len=u+l-tx-8
  label(title+' · '+kind,tx,ty,small?14:17,pine,'left',true,len)
  wrap(known?info:'收齐「'+b.name+'」的代表物种，即可点亮展柜。现有 '+collected(b)+'/'+b.ids.length+' 种。',tx,ty+24,len,small?13:15,ink,small?16:22)
  button(tx,v+th-44,len-3,33,known?'重读家族故事':'查看缺少的物种',()=>readVolume(n,0),known?honey:paper,14)
  if(known&&!mobile){label('资料 ↗',u+45,v+ht-5,13,white);zone(u+10,v+10,side,ht,()=>window.open(url,'_blank','noopener,noreferrer'),'sampleSource')}
 }
}
function close(){if(view==='enlarged'){go(back)}else if(view==='scenes'){go('book')}else if(view==='story'){go('atlas')}else if(view==='status'){view=fromStatus;buttons=[]}else if(view==='detail'){if(museumFrom){go('museum');museumFrom=false}else{view='book';msg='';buttons=[]}}else go('field')}
function panel(){
 rect(0,0,W,H,'rgba(20,28,24,.54)')
 if(['map','gearbox','museum'].includes(view)){hub();return}
 let small=portrait,ww=M(W-2*safe-32,small?441:view==='pause'?560:762)
 let hh=small?560:452
 if(view==='pause')hh=small?490:424
 if(view==='detail'||view==='photo'||view==='enlarged'){
  ww=M(W-2*safe-32,small?408:846)
  hh=small?M(H-12,636):M(H-12,view==='enlarged'?584:487)
 }
 let L=R((W-ww)/2),T=R(X((H-hh)/2,top>0?M(top,H-hh-12):0)),cx=W/2
 frame(L,T,ww,hh,paper,6)
 const x=L+(small?17:26),w=ww-(x-L)*2,y=T+69
 let title={scenes:'生态瞬间  '+(scenePage+1)+'/3',enlarged:animals[detail][0]+(zoomed?' · 真实照片':' · 我的照片'),atlas:'动物家族故事',story:books[volume].name+' · '+books[volume].title,status:'读懂保护等级',research:'野外考察笔记',map:'考察地图',book:'自然图鉴',detail:'观察手记',photo:special?'修复后的新伙伴':discovered?'新物种 · '+books[family(detail)].name:'新的观察记录',camp:'保护区营地',pause:'荒野探险家'}[view]
 icon(({scenes:'cam',enlarged:'cam',atlas:'book',story:'book',status:'book',research:'book',map:'map',book:'book',detail:'book',photo:'cam',camp:'tent',pause:'gear'})[view],x+16,T+34,29)
 label(title,x+42,T+36,small?20:23,ink,'left',true,w-93)
 if(view==='detail')button(x+w-(small?143:187),T+15,small?93:130,32,'地图定位',()=>watchFor(detail),honey,15)
 if(view==='book')button(x+(small?131:188),T+15,small?103:150,32,'生态瞬间 '+momentsDone()+'/9',()=>{back='book';go('scenes')},honey,small?13:15)
 if(view==='atlas'||view==='book'&&!small||view==='map')label(total()+' / 15 种',x+w-57,T+36,16,pine,'right')
 keyIcon('close',x+w-36,T+16,36,33,close,paper,15)
 rect(x,T+59,w,2,'#d6ac67')
 if(view==='enlarged'){takeLook(x,y,w,hh,T,small)}else if(view==='scenes'){scrapbook(x,y,w,hh,T,small)}else if(view==='atlas'){atlas(x,y,w,hh,T,small)}else if(view==='story'){story(x,y,w,hh,T,small)}else if(view==='status'){conservation(x,y,w,hh,T,small)}else if(view==='research'){research(x,y,w,hh,T,small)
 }else if(view==='book'){
  tabs(x,y,w)
  let ids=rareTab?routes[page].slice(3):routes[page].slice(0,3)
  for(let j=0;j<ids.length;j++){
   let i=ids[j],a=animals[i],l=small?w:(w-12*(ids.length-1))/ids.length,u=small?x:x+j*(l+12),v=y+49+(small?j*117:0),h=small?108:226
   frame(u,v,l,h,'#f9e9c0',2)
   let tx=small?u+122:u+15,ty=small?v+25:v+136
   if(shots(i)){
    let iw=small?100:M(l-24,200),ih=small?84:106,ix=small?u+11:u+(l-iw)/2,iy=v+12
    rect(ix-2,iy-2,iw+4,ih+4,ink)
    reference(i,ix,iy,iw,ih)
    let n=small?42:53
    frame(ix+iw-n+3,iy+ih-n*.70,n,n*.76,paper,1)
    cardArt(i,ix+iw-n+4,iy+ih-n*.70,n-2,n*.73)
   }
   else{specimen(i,small?u+9:u+l/2-72,small?v+7:v+3,small?104:144,small?80:102,false)}
   label(shots(i)?a[0]:'未发现的动物',tx,ty,18,ink,'left')
   if(shots(i))label(a[1],tx,ty+24,14,'#79583b','left',false,l-(tx-u)-12)
   else label(site(i)+(i>=9?' · '+times[hours[i-9]]:''),tx,ty+25,15,'#846040','left')
   if(shots(i))badge(i,tx,ty+42)
   else label('前往观察 →',tx,ty+55,15,pine,'left')
   label(shots(i)+' / 2',u+l-17,ty+55,16,pine,'right')
   zone(u,v,l,h,()=>{openSpecies(i)},'species'+i)
  }
  let a=y+(small?404:284)
  button(x,a,(w-10)/2,37,rareTab?'‹ 常见物种  1/2':'隐秘物种  2/2 ›',()=>{rareTab=!rareTab},paper,15)
  button(x+w/2+5,a,(w-10)/2,37,'家族故事  '+seals()+'/7',()=>go('atlas'),honey,15)
  label('行为 '+Object.keys(data.photos).length+'/30    ·    回访 '+data.revisit.filter(Boolean).length+'/3    ·    本地笔记 '+marks(page)+'/2',cx,a+60,15,pine,'center',true,w)
 }else if(view==='photo'||view==='detail'){
  encounter(x,y,w,hh,T,small)
 }else if(view==='camp'){
  tabs(x,y,w)
  const a=areas[page],fixed=data.restore[page],done=data.revisit[page],n=found(page)
  let yy=y+62
  cut(x,yy-9,w,small?86:68,'#e9d29d',5)
  icon(fixed?'check':'tent',x+34,yy+(small?32:24),38,fixed?pine:ink)
  label(a[5],x+68,yy+12,21,ink,'left')
  label(done?'回访完成':fixed?'已修复':n>=2?'可以修复':'调查中',x+w-16,yy+12,16,pine,'right')
  label('发现物种 '+n+'/5    行为记录 '+count(page)+'/10',x+68,yy+41,15,'#765132','left')
  yy+=small?108:90
  if(!fixed&&n<2){
   wrap('在'+a[0]+'拍到两种动物，收集当地的生态资料，就能参与栖息地修复。',x,yy,w,17)
   let j=[0,1,2].find(z=>!shots(page*3+z))
   label('推荐观察点 · '+a[j+2],x,yy+(small?88:65),18,pine,'left')
   button(x,T+hh-82,w,51,'去'+a[j+2]+'观察',()=>travel(page,points[j]-125),honey)
  }else if(!fixed){
   wrap(a[6],x,yy,w,17)
   for(let j=0;j<2;j++)button(x,yy+(small?92:56)+j*56,w,43,a[7+j],()=>{
    if(j!==[1,0,1][page]){ask=j;return}
    data.restore[page]=true;ask=-1;save();tone(480,.16,760);tone(720,.21,1020,.12)
   },ask===j?'#f7bb91':paper,16)
   if(ask>=0)wrap(a[9],x,T+hh-(small?83:42),w,15,red,20)
  }else{
   wrap(done?'新的观察记录已加入图鉴。修复后再来观察，能帮助我们了解动物怎样使用这片栖息地。':a[10],x,yy,w,17)
   if([0,1,2].every(medal))wrap('自然观察家  ·  你已完成全部考察、拍摄和保护回访！',x,yy+(small?98:67),w,17,pine)
   button(x,T+hh-82,w,51,done?'重访'+a[0]:'回到'+a[3]+'拍照',()=>travel(page,points[1]-123),honey)
  }
 }else{
  label('自然观察手记',cx,y+17,22,pine)
  let yy=y+49
  for(let [id,note] of [['right',mobile?'按住画面左右拖动，轻触上箭头跳跃':'按住左右拖动或用方向键移动，空格跳跃'],['cam',mobile?'相机取景，再点拍照。拖动画面可构图':'F 取景，再按拍照。方向键构图，＋/－变焦'],['book','点家族故事，按剪影追踪，集齐解锁印章'],['paw',mobile?'点潜行放慢脚步。靠近线索，停步调查':'按 S 潜行。追踪时，靠近线索停步调查'],['tent',mobile?'从左上角世界地图进博物馆和装备页':'M 世界地图    V 自然博物馆    E 野外装备']]){
   icon(id,x+16,yy,23);label(note,x+42,yy+1,small?15:17,ink,'left',false,w-42);yy+=small?44:36
  }
  label(canSave?'进度已保存在本机  ·  随时可以离开':'本机存档不可用，请检查存储权限',cx,T+hh-122,15,canSave?pine:red)
  button(x,T+hh-85,(w-12)*.43,51,data.sound?'音效  开':'音效  关',()=>{data.sound=!data.sound;save();unlock();tone(550)})
  button(x+(w-12)*.43+12,T+hh-85,(w-12)*.57,51,'继续探索',()=>go('field'),honey)
 }
}
function action(id){
 if(view!=='field')return
 if(id==='jump')jump()
 if(id==='cam')shoot()
 if(id==='atlas'||id==='book'||id==='map'||id==='camp'||id==='gearbox'||id==='museum')go(id)
}
function hit(u,v){for(let i=buttons.length-1;i>=0;i--){let b=buttons[i];if(u>=b.x&&u<=b.x+b.w&&v>=b.y&&v<=b.y+b.h)return b}}
// A single pointer owns movement. Other fingers remain free to jump or shoot.
function resetControls(){
 held={}
 mapDrag=null
 dragLens=null
 stick=null
 vx=0
}
function press(u,v,id){
 unlock()
 const b=hit(u/unit,v/unit)
 if(view==='map'&&chartRect&&(!b||/^pin|^point/.test(b.id))){
  let m=chartRect,xx=u/unit,yy=v/unit
  if(xx>=m.x&&xx<m.x+m.w&&yy>=m.y&&yy<m.y+m.h){mapDrag={u,v,id,x:chart.cx,y:chart.cy,tap:b&&b.fn};return}
 }
 if(view==='lens'&&!b){dragLens={id,u,v};return}
 if(view==='field'&&!stick&&(!b||b.id==='wild'||b.id==='rock'||b.id==='track')){
  const radius=clamp(46*unit,34,58)
  stick={id,u,v,dx:0,radius,axis:0,tap:b&&b.fn}
  return
 }
 if(b&&b.fn){tone(510,.05,580);b.fn()}
}
function drag(u,v,id){
 if(view==='map'&&mapDrag&&mapDrag.id===id){
  let d=mapDrag
  if(Math.hypot(u-d.u,v-d.v)>6){d.tap=null;chart.moved=true}
  if(!d.tap){chart.cx=d.x+(d.u-u)/unit/chartRect.scale;chart.cy=d.y+(v-d.v)/unit/chartRect.scale}
  return
 }
 if(view==='lens'&&dragLens&&dragLens.id===id){
  let scale=(lens.scale||1)*unit
  panLens((dragLens.u-u)/scale,(v-dragLens.v)/scale)
  dragLens={id,u,v};return
 }
 const s=stick
 if(!s||s.id!==id)return
 const dead=clamp(s.radius*.16,6,9)
 const dx=u-s.u
 if(Math.abs(dx)>dead||Math.abs(v-s.v)>dead)s.tap=null
 // Slide the base along with a long swipe so changing direction stays easy.
 s.dx=clamp(dx,-s.radius,s.radius)
 s.u=u-s.dx
 const speed=clamp((Math.abs(s.dx)-dead)/(s.radius-dead),0,1)
 s.axis=Math.sign(s.dx)*speed
 if(speed)data.dragged=true
}
function release(id,cancel=false){
 if(mapDrag&&mapDrag.id===id){let d=mapDrag;mapDrag=null;if(!cancel&&d.tap)d.tap();return}
 if(dragLens&&dragLens.id===id)dragLens=null
 if(!stick||stick.id!==id)return
 const tap=stick.tap
 stick=null
 if(!held.left&&!held.right)vx=0
 if(!cancel&&tap&&view==='field')tap()
}
function leave(){resetControls();save()}
if(mobile){
 wx.onTouchStart(e=>e.changedTouches.forEach(a=>press(a.clientX,a.clientY,a.identifier)))
 wx.onTouchMove(e=>(e.changedTouches||e.touches).forEach(a=>drag(a.clientX,a.clientY,a.identifier)))
 wx.onTouchEnd(e=>e.changedTouches.forEach(a=>release(a.identifier)))
 wx.onTouchCancel(e=>{if(!e.changedTouches||!e.changedTouches.length)resetControls();else e.changedTouches.forEach(a=>release(a.identifier,true))})
 wx.onHide(leave)
 if(wx.onWindowResize)wx.onWindowResize(resize)
}else{
 window.addEventListener('resize',resize)
 window.addEventListener('pagehide',leave)
 window.addEventListener('blur',leave)
 screen.addEventListener('pointerdown',e=>{screen.setPointerCapture(e.pointerId);press(e.clientX,e.clientY,e.pointerId)})
 screen.addEventListener('pointerup',e=>release(e.pointerId))
 screen.addEventListener('lostpointercapture',e=>release(e.pointerId,true))
 screen.addEventListener('pointercancel',e=>release(e.pointerId,true))
 screen.addEventListener('pointermove',e=>{
  drag(e.clientX,e.clientY,e.pointerId)
  screen.style.cursor=stick?'grabbing':hit(e.clientX/unit,e.clientY/unit)?'pointer':view==='field'?'grab':'default'
 })
 let keys={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',ArrowUp:'jump',KeyW:'jump',KeyF:'cam',KeyM:'map',KeyG:'atlas',KeyB:'book',KeyC:'camp',KeyV:'museum',KeyE:'gearbox'}
 addEventListener('keydown',e=>{
 if(e.repeat)return
 unlock()
 if(e.code==='Escape'){if(view==='field')go('pause');else close();return}
 if(['map','museum','gearbox'].includes(view)){
  e.preventDefault()
  if(['KeyM','KeyV','KeyE'].includes(e.code)){go(keys[e.code]);return}
  if(view==='map'){
   if(e.code==='Enter')depart()
   if(['Digit1','Digit2','Digit3'].includes(e.code))pickArea(Number(e.code.slice(-1))-1)
   if(e.code==='Equal'||e.code==='Minus')mapZoom(e.code==='Equal'?1:-1)
  }
  return
 }
 if(view==='lens'){
  e.preventDefault()
  const dir={ArrowRight:'right',ArrowLeft:'left',ArrowUp:'up',ArrowDown:'down',KeyA:'left',KeyD:'right'}[e.code]
  if(dir)held[dir]=true
  if(['KeyF','Enter','Space'].includes(e.code))shoot()
  if(['Equal','NumpadAdd','KeyW'].includes(e.code))lensZoom(.2)
  if(['Minus','NumpadSubtract','KeyS'].includes(e.code))lensZoom(-.2)
  if(e.code==='KeyR')centerLens(list.find(o=>o.i===lens.i))
  return
 }
 if(view==='field'&&['ShiftLeft','ShiftRight','KeyS'].includes(e.code)){sneak();return}
 if(view!=='field'){if(e.code==='Enter'||e.code==='Space')go('field');return}
 let a=keys[e.code];if(!a)return
 e.preventDefault();held[a]=true;action(a)
 })
 addEventListener('keyup',e=>{held[keys[e.code]]=false;if(e.code==='ArrowUp')held.up=false;if(e.code==='ArrowDown')held.down=false})
 screen.addEventListener('wheel',e=>{if(view==='map'){e.preventDefault();mapZoom(-e.deltaY)}else if(view==='lens'){e.preventDefault();lensZoom(e.deltaY<0?.2:-.2)}},{passive:false})
}
let last=0,clock=0
function loop(now){
 now=now||Date.now();let dt=clamp((now-last)/1000,.001,.05);last=now
 buttons=[];update(dt)
 ctx.setTransform(D*unit,0,0,D*unit,0,0)
 if(view==='field'){paintWorld();hud()}
 else if(view==='lens'){paintWorld();camera()}
 else{paintWorld();panel()}
 if(flashes>0)rect(0,0,W,H,'rgba(255,255,243,'+flashes+')')
 if(age>clock+6){clock=age;save()}
 requestAnimationFrame(loop)
}
if(view==='map'){planTrip();data.sawWorld=true}
resize();requestAnimationFrame(loop)
})()
