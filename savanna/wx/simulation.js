// Independent, deterministic field simulation. Coordinates are ground-plane pixels.
const Reserve=(()=>{
'use strict'
const {sin,cos,abs,round:R,min,max,hypot,floor:F}=Math
const clamp=(x,a,b)=>max(a,min(b,x))
const dist=(a,b)=>hypot(a.x-b.x,(a.y-b.y)/.73)
const species=[0,1,2,9,10]
const hours=['白昼','黄昏','入夜','晨曦']
const titles=['母子同行','水湾象群','金草对峙','岩间日光','月下竖刺']
const clues=[
 [[824,811,'单蹄印','沿着小径往水湾走，注意草尖的咬痕。'],[888,770,'短草茬','水边有一大一小两串蹄印。放轻脚步。']],
 [[843,579,'圆形脚印','很宽的足印沿着水湾西岸向北延伸。'],[946,401,'折断的树枝','新鲜的折枝通往北岸，留意大象身后的幼崽。']],
 [[624,849,'爪垫印','泥地上留下了猫科动物的圆形爪印。'],[475,817,'压倒的草','高草里有一块被压平的地方。先藏好，听听远处。']],
 [[674,566,'岩缝细毛','浅色短毛挂在石缝里，往西北石坡走。'],[542,439,'小脚印','石面上有细小的足迹，白昼和晨曦可以在这里等。']],
 [[1205,782,'黑白长刺','一根黑白相间的硬刺，沿木桥到河对岸。'],[1495,767,'新翻的泥土','土里露出了被啃过的根。黄昏和夜晚留意洞口。']]
]
const habitats=['浅滩边有两匹斑马，等它们走到一起。','绕到水湾北边，留意象群中的小象。','从营地西行，沿高草慢慢靠近狮子。','白昼或晨曦去西北岩坡，安静等一等。','黄昏或夜晚走过东边的木桥，留意岩洞。']
const routes=[
 [[916,720],[940,693],[873,713],[888,787],[966,742]],
 [[1082,347],[1001,362],[1043,382],[1147,380],[1176,328]],
 [[381,775],[370,828],[456,784],[444,873],[349,818]],
 [[502,315],[480,318],[496,338],[517,320]],
 [[1577,810],[1531,850],[1544,791],[1592,839]],
 [[972,745],[994,688],[912,741],[936,794],[1008,738]],
 [[1153,360],[1062,353],[1115,384],[1182,362]],
 [[539,774],[540,832],[581,767],[564,711],[535,810]]
]
function initial(){return {v:1,x:800,y:750,photos:{},seen:{},notes:[0,0,0,0,0],t:0,hour:0,day:0,sound:true,stamps:{},mission:-1,won:false}}
class Game{
 constructor(map,land,save){
  this.map=map;this.land=land
  let s=this.s=Object.assign(initial(),save||{})
  this.p={x:s.x,y:s.y,dx:1,dy:1,step:0,walk:false}
  if(!land.legal(s.x,s.y))Object.assign(this.p,{x:800,y:750})
  this.animals=routes.map((path,k)=>{
   let j=[0,1,2,3,4,0,1,0][k]
   let a={k,j,i:species[j],x:path[0][0],y:path[0][1],dir:k===2||k===7?1:-1,step:1,rest:2.8+1.5*(k%3),fear:0,flee:0,act:0,motion:0,young:k===5||k===6,blocked:0}
   this.unstick(a)
   return a
  })
  this.hush=false;this.cover=false;this.near=null
  this.message='';this.timer=0;this.wait=0;this.probe=0;this.hunt=0;this.repath=0;this.way=[];this.auto=null
  this.update(.001,0,0)
 }
 unstick(a){
  if(this.land.legal(a.x,a.y))return
  for(let d=1;d<=60;d+=2)for(let i=0;i<12;i++){
   let x=a.x+R(d*cos(i*.524)),y=a.y+R(d*sin(i*.524))
   if(this.land.legal(x,y)){a.x=x;a.y=y;return}
  }
 }
 get total(){return species.filter(i=>this.count(i)).length}
 count(i){return Number(!!this.s.photos[i*2])+Number(!!this.s.photos[i*2+1])}
 best(i){const a=this.s.photos[i*2],b=this.s.photos[i*2+1];return a&&(!b||a.score>=b.score)?a:b}
 say(text,sec=2.2){this.message=text;this.timer=sec}
 awake(j){return j===3?[0,3].includes(this.s.hour):j===4?[1,2].includes(this.s.hour):true}
 change(h){
  this.s.hour=h;this.s.day=0;this.wait=0;this.wild(0)
  this.say('塞伦盖蒂 · '+hours[h]+'，留意四周的动静')
 }
 target(){
  let j=this.s.mission
  if(j<0)return null
  const step=this.s.notes[j]||0
  if(j!==5&&step<2){
   let [x,y,name]=clues[j][step];return {x,y,name,step}
  }
  if(j===5)return {x:723,y:748,name:'考察营地'}
  let a=this.animals[j]
  return {x:a.x,y:a.y,name:this.map.places[j][2]}
 }
 track(j){this.s.mission=j;this.repath=0;this.way=[];this.auto=null;this.probe=0;this.timer=0}
 // Breadth-first traversal of the same shorelines, passages and obstacles as the player.
 findPath(to){
  const u=10,w=F(this.map.W/u),h=F(this.map.H/u),n=w*h
  if(!this.walkable){
   this.walkable=new Uint8Array(n)
   for(let t=0;t<n;t++)this.walkable[t]=this.land.legal(t%w*u,F(t/w)*u,4)?1:0
  }
  let next=new Int32Array(n),queue=new Int32Array(n),start=R(this.p.y/u)*w+R(this.p.x/u)
  let a=0,b=1,end=start,closest=Infinity
  queue[0]=start;next[start]=-1
  while(a<b){
   let id=queue[a++],x=id%w*u,y=F(id/w)*u,d=(x-to.x)**2+(y-to.y)**2
   if(d<closest){closest=d;end=id;if(d<=58)break}
   for(let step of [1,-1,w,-w,1+w,w-1,1-w,-1-w]){
    let t=id+step
    if(next[t]||!this.walkable[t])continue
    if(abs(step)>1&&abs(step)!==w&&(!this.walkable[id+Math.sign(step)*w]||!this.walkable[id+step-Math.sign(step)*w]))continue
    next[t]=id;queue[b++]=t
   }
  }
  const path=[]
  for(let cur=end;cur!==start&&cur>0;cur=next[cur])path.push({x:cur%w*u,y:F(cur/w)*u})
  return path.reverse()
 }
 move(o,dx,dy){
  let oldX=o.x,oldY=o.y
  if(this.land.legal(o.x+dx,o.y))o.x+=dx
  if(this.land.legal(o.x,o.y+dy))o.y+=dy
  return hypot(o.x-oldX,o.y-oldY)
 }
 goTo(x,y){this.auto=this.findPath({x,y});if(this.auto.length>25)this.auto.length=25;this.stuck=0}
 update(dt,dx,dy){
  let p=this.p,s=this.s
  s.t+=dt;s.day+=dt;this.timer-=dt
  if(s.day>115)this.change((s.hour+1)%4)
  if(dx||dy)this.auto=null
  if(this.auto){
   while(this.auto.length&&dist(p,this.auto[0])<1.9)this.auto.shift()
   if(this.auto.length){let a=this.auto[0];dx=a.x-p.x;dy=(a.y-p.y)/.73}else this.auto=null
  }
  let len=hypot(dx,dy),speed=(this.hush?49:119)*dt/max(1,len)
  if(this.auto)speed=min(1,speed)
  let d=this.move(p,dx*speed,dy*speed*.73)
  if(this.auto){this.stuck=d<.15?this.stuck+dt:0;if(this.stuck>.35)this.auto=null}
  p.walk=d>.06
  if(len>.05){p.dx=dx/len;p.dy=dy/len}
  p.step+=d*.167
  this.cover=this.land.hides.some(o=>abs(p.x-o.x)<24*o.scale&&abs(p.y-o.y+6)<14*o.scale)
  s.x=p.x;s.y=p.y
  let station=this.target()
  if(station){
   let close=dist(p,station)<31
   if(close&&station.step!=null){
    this.probe=p.walk?0:this.probe+dt
    if(this.probe>.48){
     const j=s.mission
     s.notes[j]++;this.probe=0;this.repath=0
     this.say(clues[j][station.step][3],3.2)
     this.signal='clue'
    }
   }else this.probe=0
   if(s.mission===5&&close){this.track(-1);this.say('已回到考察营地')}
   this.repath-=dt
   if(this.repath<=0){this.way=dist(p,station)>47?this.findPath(station):[];this.repath=.42}
  }
  this.wait=p.walk?0:this.wait+dt
  this.wild(dt)
 }
 wild(dt){
  let p=this.p,s=this.s
  let lion=this.animals[2],zebra=this.animals[7]
  if(this.hunt<=0&&dist(lion,zebra)<205&&s.t>6&&s.t%32<5&&!lion.flee)this.hunt=6.3
  this.hunt=max(0,this.hunt-dt)
  for(let a of this.animals){
   const j=a.j,k=a.k,path=routes[k],d=dist(p,a)
   a.visible=this.awake(j)
   if(!a.visible)continue
   let noise=p.walk&&!this.hush&&!this.cover
   a.fear=clamp(a.fear+dt*(d<35?2.1:noise&&d<115?1.63:-.83),0,1)
   if(a.fear>=1&&!a.flee){
    a.flee=3.2
    if(this.timer<=0)this.say('它发现你了，停下脚步或开启潜行',1.8)
   }
   a.flee=max(0,a.flee-dt)
   let tx=path[a.step][0],ty=path[a.step][1],pace=[16,11,17,6,12][j]
   a.chase=this.hunt>0&&(k===2||k===7)
   const run=a.flee>1.85
   if(run||a.chase){
    let away=run?p:lion
    tx=2*a.x-away.x;ty=2*a.y-away.y
    if(!run&&k===2){tx=zebra.x;ty=zebra.y}
    pace=run?55:k===2?33:45
    if(!run&&k===7&&a.x>675){tx=499;ty=653}
   }else if(a.rest>0||a.flee>0){
    a.rest-=dt;pace=0
   }else if(hypot(tx-a.x,ty-a.y)<6||a.blocked>1.35){
    a.step=(a.step+1)%path.length;a.rest=2+2*abs(sin(s.t+k));a.blocked=0;pace=0
   }
   let n=max(1,hypot(tx-a.x,(ty-a.y)/.73)),step=pace*dt
   let moved=this.move(a,(tx-a.x)*step/n,(ty-a.y)*step/n)
   if(abs(tx-a.x)>3&&moved>0)a.dir=tx>a.x?1:-1
   a.blocked=pace>0&&moved<step*.22?a.blocked+dt:0
   a.motion=moved<.01?0:pace>26?2:1
   a.act=a.chase||a.flee>0||a.fear>.45?(j===4?1:0):F((s.t+k*1.63)/4.1)%2
   if(j===2&&a.motion)a.act=0
   a.q=s.t+k*1.13
  }
  let reach=this.s.hour===2?147:182
  let near=null,best=999
  for(let a of this.animals){
   let d=dist(p,a)
   if(!a.visible||d>reach||a.young)continue
   let w=d-(s.mission===a.j?82:0)-(kMissing(s,a.i)?19:0)
   if(w<best){near=a;best=w}
  }
  this.near=near
 }
 get location(){
  const p=this.p
  if(p.x>1298&&abs(p.x-this.map.river(p.y))<89)return '渡河木桥'
  if(p.x>1400)return '东岸灌丛'
  if(p.y<474&&p.x<770)return '暖石坡'
  if(p.x<614)return '狮子岭'
  if(p.y<491||this.map.lake(p.x,p.y)<34)return '象群水湾'
  if(dist(p,{x:715,y:738})<111)return '考察营地'
  return '金草浅滩'
 }
}
function kMissing(s,i){return !s.photos[i*2]&&!s.photos[i*2+1]}
return {Game,species,hours,titles,habitats,clues}
})()
if(typeof module!=='undefined')module.exports=Reserve
