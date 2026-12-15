;(()=>{
'use strict'
const wxgame=typeof wx!=='undefined'&&typeof wx.createCanvas==='function'
const map=wxgame?require('./terrain.js'):Veld, art=wxgame?require('./art.js'):WildArt
const bio=wxgame?require('./nature.js'):Nature, stories=wxgame?require('./stories.js'):WildStories
const pics=wxgame?require('./portraits.js'):Portraits, sim=wxgame?require('./simulation.js'):Reserve
const {species,hours,titles,clues,habitats}=sim
const animals=bio.animals.concat(stories.extra)
const {min,max,abs,sin,cos,hypot,atan2,PI,round:R,floor:F}=Math
const clamp=(v,lo,hi)=>min(hi,max(lo,v))
function surface(w,h){
 let canvas=wxgame?wx.createCanvas():document.createElement('canvas')
 canvas.width=w;canvas.height=h;return canvas
}
const screen=wxgame?wx.createCanvas():document.getElementById('game'),ctx=screen.getContext('2d')
const storage='savanna-roam-v1'
let ok=true
function load(){
 try{let raw=wxgame?wx.getStorageSync(storage):localStorage.getItem(storage);if(raw&&JSON.parse(raw).v===1)return JSON.parse(raw)}
 catch{ok=false}
}
const land=map.create(surface),run=new sim.Game(map,land,load()),s=run.s,p=run.p
function save(){
 try{const raw=JSON.stringify(s);if(wxgame)wx.setStorageSync(storage,raw);else localStorage.setItem(storage,raw);ok=true}catch{ok=false}
}
let audio
function enable(){
 if(!s.sound||audio)return
 try{audio=wxgame?wx.createWebAudioContext():new (window.AudioContext||window.webkitAudioContext)()}catch{}
}
function note(a,b=a,d=.1,delay=0){
 if(!audio||!s.sound)return
 try{let osc=audio.createOscillator(),vol=audio.createGain(),t=audio.currentTime+delay
 osc.frequency.setValueAtTime(a,t);osc.frequency.linearRampToValueAtTime(b,t+d)
 vol.gain.setValueAtTime(.042,t);vol.gain.exponentialRampToValueAtTime(.001,t+d)
 osc.connect(vol);vol.connect(audio.destination);osc.start(t);osc.stop(t+d)}catch{}
}
let W,H,unit,dpr,vw,vh,wide,inset=0,safe=0,world,scale,ax,ay
let view='field',areas=[],held={},touch=null,age=0,selected=0,tab=0,showReal=true,focus,cam,screenFlash=0,shown,returnTo='field',activeShot=0,fromDetail=false,hover=-1,locked=false
const album={},prints={}
function resize(){
 releaseAll()
 const m=wxgame?(wx.getWindowInfo?wx.getWindowInfo():wx.getSystemInfoSync()):window
 const w=wxgame?m.windowWidth:innerWidth,h=wxgame?m.windowHeight:innerHeight
 dpr=min(2,m.pixelRatio||m.devicePixelRatio||1);screen.width=R(w*dpr);screen.height=R(h*dpr)
 wide=w>h*1.16
 unit=wide?min(w/1120,h/568):min(w/438,h/670)
 W=w/unit;H=h/unit
 inset=wxgame&&m.safeArea?max(m.safeArea.left,w-m.safeArea.right)/unit:0
 if(wxgame&&wx.getMenuButtonBoundingClientRect){let r=wx.getMenuButtonBoundingClientRect();safe=(r?r.bottom:0)/unit+4}
 vw=R(wide?min(748,max(526,304*w/h)):max(297,min(436,575*w/h)))
 vh=R(vw*h/w);scale=W/vw
 world=surface(vw,vh);follow()
}
function follow(){
 ax=R(clamp(p.x-vw*.493,0,map.W-vw))
 ay=R(clamp(p.y-vh*.55,0,map.H-vh))
}
function releaseAll(){held={};touch=null;run.auto=null;p.walk=false}
function go(v){
 releaseAll();areas=[];view=v;hover=-1
 if(v!=='field')save()
}
function back(){
 if(view==='quiz'){go('story');return}
 if(view==='reference'||view==='story'){go('detail');return}
 if(view==='detail'){go(returnTo);return}
 if(view==='clock'&&fromDetail){go('map');return}
 if(view==='field')go('pause');else go('field')
}
const umber='#3d2b24',deep='#39261e',toast='#30291f',paper='#fff2cb',light='#fff9df',gold='#ffbf31',brown='#ae6731',wood='#ce8a43',sage='#286049',white='#fffdeb',teal='#24695c',muted='#795635',red='#b5432a'
function box(x,y,w,h,k){ctx.fillStyle=k;ctx.fillRect(R(x),R(y),R(w),R(h))}
function cut(x,y,w,h,k,r=6){
 r=min(r,F(w/2),F(h/2));box(x+r,y,w-r*2,h,k);box(x,y+r,w,h-r*2,k)
 if(r>=4)box(x+F(r*.4),y+F(r*.4),w-F(r*.4)*2,h-F(r*.4)*2,k)
}
function frame(x,y,w,h,col=paper,drop=3){
 cut(x,y+drop+3,w,h,'rgba(51,27,17,.31)',9)
 cut(x,y,w,h+drop,deep,9)
 cut(x+3,y+3,w-6,h-6+drop,col===gold?'#c36922':col===sage?'#143c34':'#aa6932',7)
 cut(x+3,y+3,w-6,h-6,col===sage?'#51906c':col===gold?'#ffe797':'#fffde6',6)
 cut(x+5,y+6,w-10,h-11,col,4)
 box(x+9,y+h-6,w-18,3,col===sage?'#20513d':col===gold?'#efa029':'#f1ce90')
}
function text(str,x,y,n=16,color=umber,align='center',mw=999,strong=true){
 ctx.font=(strong?'bold ':'')+n+'px "Microsoft YaHei","PingFang SC",sans-serif'
 ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle'
 ctx.fillText(String(str),R(x),R(y),mw)
}
function wrap(str,x,y,w,n=16,color=umber,lead=n+8){
 let line=''
 for(let ch of str){
  if(line.length>=F(w/n)&&!'，。！？、'.includes(ch)){text(line,x,y,n,color,'left',w,false);y+=lead;line=''}
  line+=ch
 }
 if(line)text(line,x,y,n,color,'left',w,false)
 return y+lead
}
function zone(x,y,w,h,fn,name=''){areas.push({x,y,w,h,fn,name})}
function button(x,y,w,h,txt,fn,col=paper,n=16){
 frame(x,y,w,h,col,3);text(txt,x+w/2,y+h/2+1,n,col===sage?white:umber,'center',w-14)
 zone(x,y,w,h+4,fn,txt)
}
function pill(x,y,w,h,txt,bg='rgba(42,35,25,.88)',fg=white,n=14){
 cut(x,y,w,h,bg,5);text(txt,x+w/2,y+h/2+1,n,fg,'center',w-10)
}
const stamp={
 cam:['.....kkkkkk.....','....kggggggk....','..kkkkkkkkkkkk..','.kwwwwwwwwwyywk.','kkkkkkcccckkkkkk','knnnkbbwwcbknnnk','knnkbcwwbccbknnk','knnkbcwbbccwknnk','knnkbccccbbcknnk','knnnkbbbbbbknnnk','kkkkkkcccckkkkkk','.kggggkkkkggggk.','..kkkkkkkkkkkk..'],
 book:['..kkkkkkkkkkk..','.kggggggggggrk.','.kyyyyyyyygrrk.','.kyyykkkyygrrk.','.kyykgwgkygrrk.','.kykgwwwkkgrrk.','.kyykkkkyygrrk.','.kyyyyyyyygrrk.','.kkkkkkkkkkrrk.','.kwwwwwwwkrrrk.','.kgggggggkrkrk.','..kkkkkkkkkkkk.'],
 map:['...kk......kk.','.kkggkk..kkggk','kggwwggkkgwwwk','kgwwwwggwwwwgk','kgwsswwrrwwggk','kgsswwgrrwggwk','kgwsswggwggssk','kggwwggggwwssk','kgwwwggkkgwwwk','kgggkkk..kkggk','.kkk.......kk.'],
 paw:['....kk...kk....','...kkkk.kkkk...','kk.kkkk.kkkk.kk','kk..kk...kk..kk','kk....kkk....kk','..kk.kkkkk.kk..','....kkkkkkk....','...kkkkkkkkk...','..kkkkkkkkkkk..','..kkkkkkkkkkk..','...kkk...kkk...'],
 sun:['.....k.....','.k...k...k.','..k.....k..','....yyy....','...yyyyy...','kk.yyyyy.kk','...yyyyy...','....yyy....','..k.....k..','.k...k...k.','.....k.....'],
 close:['kk.....kk','kkk...kkk','.kkk.kkk.','..kkkkk..','...kkk...','..kkkkk..','.kkk.kkk.','kkk...kkk','kk.....kk'],
 pause:['kkk..kkk','kkk..kkk','kkk..kkk','kkk..kkk','kkk..kkk','kkk..kkk','kkk..kkk','kkk..kkk','kkk..kkk'],
 check:['.........kk','........kkk','.......kkk.','......kkk..','kk...kkk...','kkk.kkk....','.kkkkk.....','..kkk......'],
 star:['.....y.....','....yyy....','....yyy....','yyyyyyyyyyy','.yyyyyyyyy.','..yyyyyyy..','...yyyyy...','..yyyyyyy..','..yyy.yyy..','..yy...yy..','.y.......y.'],
 sneak:['.......kkk....','......kkkkk...','.......kkk....','....kkkkkk....','...kkk..kk....','..kkk....kkk..','..kkkkk....kkk','....kkkkkk....','..kkk...kk....','kkkk....kkk...','..........kkk.']
}
function icon(name,x,y,size,col=umber){
 const rows=stamp[name],d=size/rows[0].length,colors={k:col,y:gold,g:'#e49a44',r:'#c84e31',w:white,b:'#245467',c:'#62d6d0',s:'#69ab5e',n:'#58635c'}
 for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
  let q=colors[rows[j][i]]
  if(q){let u=x-size/2+i*d,v=y-rows.length*d/2+j*d;box(u,v,R(u+d)-R(u),R(v+d)-R(v),q)}
 }
}
function tile(name,x,y,size,fn,col=paper,tip=''){
 frame(x,y,size,size,col);icon(name,x+size/2,y+size/2+1,name==='pause'||name==='close'?size*.42:size*.63,col===sage?white:umber)
 if(tip)pill(x+1,y+size+8,size-2,22,tip,undefined,white,14)
 zone(x,y,size,size+4+(tip?25:0),fn,name)
}
const tileAnimal=surface(144,100)
function wildSprite(k,i,x,y,t,act,s,dir=-1,motion=0,young=false){
 const q=tileAnimal.getContext('2d')
 q.clearRect(0,0,144,100)
 if(young&&i===1){q.save();q.scale(1.25,1.25);art.animal(q,i,57.6,68.8,t,act,.8,dir,motion);q.restore()}
 else art.animal(q,i,72,86,t,act,1,dir,motion)
 k.imageSmoothingEnabled=false
 k.drawImage(tileAnimal,R(x-72*s),R(y-86*s),R(144*s),R(100*s))
}
function sprite(i,x,y,size=1,act=0,dir=-1){
 wildSprite(ctx,i,R(x),R(y),1.4+age*.33,act,size,dir)
}
function tint(k,w,h,hour){
 if(!hour)return
 const gradient=k.createLinearGradient(0,0,w*.4,h)
 for(let [d,cc] of [[0,['','#a241707d','#15204fc7','#5664b369'][hour]],[.52,['','#ef62242c','#20265a9c','#ffc3a024'][hour]],[1,['','#702d5578','#1b2659b0','#4158954f'][hour]]])gradient.addColorStop(d,cc)
 k.fillStyle=gradient;k.fillRect(0,0,w,h)
}
const sizeOf=a=>a.young?.48:a.j===1?.86:a.j>2?.8:.77
function paint(){
 follow()
 let k=world.getContext('2d'),t=s.t
 k.imageSmoothingEnabled=false;k.drawImage(land.earth,ax,ay,vw,vh,0,0,vw,vh)
 for(let i=0;i<270;i++){
  let u=F((i*631+93*F(i/12))%817+638),v=F((i*317+F(i/7)*111)%map.H)
  if(i%2===0){u=map.river(v)+i%72-36}
  if(u<ax-20||v<ay||u>ax+vw||v>ay+vh||map.wet(u,v)>-7||map.bridges.some(y=>abs(y-v)<27&&u>1250))continue
  k.fillStyle=i%3?'#c0f9de':'#72ccbe'
  k.fillRect(R(u-ax+sin(t+i)*4),v-ay,3+R(6*abs(sin(t*1.3+i))),1)
 }
 const things=[]
 for(const o of land.nodes){
  if(o.x+o.w/2<ax||o.x-o.w/2>ax+vw||o.y<ay-18||o.y-o.h>ay+vh)continue
  let x=o.x-ax,y=o.y-ay
  if(o.k==='t'){
   map.shadow(k,R(x+21*o.scale),R(y+9*o.scale),R(o.w*.32),R(o.h*.14),.21)
   map.shadow(k,R(x+5),R(y+4),15,5)
  }else if(o.k!=='g')map.shadow(k,x+6,y,R(o.w*.33),R(o.w*.075),.27)
  things.push({o,y:o.y})
 }
 for(let a of run.animals)if(a.visible&&a.x>=ax-80&&a.x<ax+vw+80&&a.y>ay-10&&a.y<ay+vh+72)things.push({a,y:a.y})
 things.push({player:true,y:p.y})
 things.sort((a,b)=>a.y-b.y)
 for(let item of things){
  if(item.player){
   let x=R(p.x)-ax,y=R(p.y)-ay
   map.shadow(k,x+3,y,14,5)
   map.walker(k,art,x,y,p.dx,p.dy,p.step,p.walk,run.hush)
   if(run.cover)map.breeze(k,x,y,t)
  }else if(item.a){
   let a=item.a,u=R(a.x)-ax,v=R(a.y)-ay,sz=sizeOf(a)
   map.shadow(k,u+2,v,R((a.j===1?42:a.j>2?24:31)*sz),R(7*sz))
   wildSprite(k,a.i,u,v-R(abs(sin(a.q*8))*a.motion*1.2),a.q,a.act,sz,a.dir,a.motion,a.young)
   if(a.motion===2)for(let j=0;j<5;j++){k.fillStyle='#ffe1a2';k.fillRect(R(u-a.dir*(23+j*5)),R(v-4+sin(t*10+j)*4),4,2)}
  }else{
   let o=item.o,front=o.y>p.y&&o.y-p.y<o.h-7&&abs(o.x-p.x)<o.w*.46
   let animal=run.near,occlude=animal&&o.y>animal.y&&o.y-animal.y<o.h-9&&abs(o.x-animal.x)<o.w*.45
   map.object(k,o,o.x-ax,o.y-ay,t,(front||occlude)&&o.k!=='g')
  }
 }
 tint(k,vw,vh,s.hour)
 if(s.hour===2||s.hour===1){
  let u=732-ax,v=762-ay,j=k.createRadialGradient(u,v,2,u,v,94+sin(t*4)*4)
  j.addColorStop(0,'rgba(255,179,53,.55)');j.addColorStop(1,'rgba(255,110,35,0)')
  k.fillStyle=j;k.fillRect(u-110,v-110,220,220)
 }
 for(let j=0;j<57;j++){
  let u=R((j*163+sin(t*.7+j)*8+vw*5-ax%vw)%vw),v=R((j*97+sin(t+j*.7)*6+vh*5-ay%vh)%vh)
  if(j%15===1){
   k.fillStyle='#5d341e';k.fillRect(u,v,2,3)
   let n=R(abs(sin(t*9+j))*3)
   k.fillStyle=j%2?'#ffeec7':'#ef5a21';k.fillRect(u-n,v-1,n,3);k.fillRect(u+2,v-1,n,3)
  }else{
   k.globalAlpha=.5+.45*sin(t*2+j*.1);k.fillStyle=s.hour===2?'#dcff66':'#fffadd'
   k.fillRect(u,v,2,j%2?1:2);k.globalAlpha=1
  }
 }
 ctx.imageSmoothingEnabled=false;ctx.drawImage(world,0,0,W,H)
}

function iconBtn(name,x,y,r,col,fn,title){
 cut(x-r-2,y-r+3,2*r+4,2*r+4,'rgba(41,25,15,.31)',r*.54)
 cut(x-r,y-r,2*r,2*r,umber,r*.5)
 cut(x-r+3,y-r+3,2*r-6,2*r-6,col===gold?'#c5671b':'#966335',r*.48)
 cut(x-r+4,y-r+4,2*r-8,2*r-12,col===sage?'#428063':'#fff1ad',r*.45)
 cut(x-r+6,y-r+7,2*r-12,2*r-16,col,r*.39)
 icon(name,x,y-2,r*1.08,col===sage?white:umber)
 pill(x-max(r,33),y+r+4,max(2*r,66),23,title,'rgba(51,38,24,.84)',white,14)
 zone(x-r,y-r,2*r,2*r+27,fn,name)
}
function stickView(l,bot){
 let active=touch&&touch.mode==='stick'
 if(!active&&s.moved&&age>6)return
 const radius=active?touch.radius:wide?49:43,x=active?touch.x:l+radius+24,y=active?touch.y:bot-107
 ctx.save();ctx.globalAlpha=active?.94:.77
 function disk(u,v,r,k){ctx.beginPath();ctx.fillStyle=k;ctx.arc(u,v,r,0,PI*2);ctx.fill()}
 disk(x,y,radius+17,'#533d2d');disk(x,y,radius+13,'#ffedb9');disk(x,y,radius+9,'#956637')
 disk(x,y,radius+7,'#453528')
 for(let j=0;j<4;j++){
  ctx.save();ctx.translate(x,y);ctx.rotate(PI*j/2)
  for(let i=0;i<5;i++)box(-i*2-1,-radius-1+i*2,2+i*4,2,'#ffe8ac')
  ctx.restore()
 }
 let u=x+(active?touch.dx*radius:0),v=y+(active?touch.dy*radius:0)
 disk(u,v,26,umber);disk(u,v,23,'#c08942');disk(u,v-3,21,active?gold:paper);box(u-10,v-16,20,3,light)
 if(!active)pill(x-63,y+radius+21,126,24,'任意位置拖动',undefined,white,14)
 ctx.restore()
}
function showMap(n=s.mission<0?0:s.mission){selected=n;go('map')}
function openClock(){fromDetail=view==='map';go('clock')}
function track(n){run.track(n);go('field');save()}
function toggle(){run.hush=!run.hush;run.say(run.hush?'放轻脚步 · 草丛可以隐蔽身影':'恢复行走',1.1)}
function guide(){
 let target=run.target()
 if(!target)return
 let d=hypot(target.x-p.x,target.y-p.y)
 if(d>47){
  for(let j=1;j<run.way.length;j+=2){
   let v=run.way[j],x=(v.x-ax)*scale,y=(v.y-ay)*scale
   if(x<5||x>W-5||y<8||y>H-7)continue
   cut(x-4,y-4,8,8,'rgba(91,51,20,.73)',3);cut(x-2,y-3,5,5,'#fff7aa',2)
  }
 }
 let x=(target.x-ax)*scale,y=(target.y-ay)*scale
 if(target.step!=null&&x>10&&x<W-10&&y>23&&y<H){
  let v=y-43
  for(let j=0;j<3;j++)icon('paw',x-17+j*16,y-j%2*10,13,umber)
  frame(x-42,v-16,84,32,gold,2)
  text(target.name,x,v,14,deep,'center',76)
  if(run.probe>0)box(x-34,v+9,68*run.probe/.48,4,sage)
  zone(x-44,v-20,88,77,()=>{if(d<25)run.probe=.49;else run.goTo(target.x,target.y)},'clue')
 }
 if(x<5||x>W-5||y<5||y>H-5){
  let aim=run.way[min(6,run.way.length-1)]||target
  let angle=atan2(aim.y-p.y,aim.x-p.x)
  const u=(p.x-ax)*scale+cos(angle)*88,v=(p.y-ay)*scale+sin(angle)*88
  ctx.save();ctx.translate(u,v);ctx.rotate(angle)
  for(let j=0;j<8;j++){box(j*2-6,j*2-15,4,32-j*4,umber);if(j>0&&j<7)box(j*2-6,j*2-11,3,24-j*4,gold)}
  ctx.restore()
 }
}
function nextGoal(){
 if(run.total<5){
  const j=species.findIndex(i=>!run.count(i))
  if(run.near&&!run.count(run.near.i))return ['发现'+animals[run.near.i][0]+' · 点相机取景',()=>cameraOpen()]
  return [run.total?'打开地图 · 选择下一条路线':'去金草浅滩，找斑马的脚印',()=>showMap(j)]
 }
 let n=species.findIndex(i=>run.count(i)<2)
 if(n>=0){
  let i=species[n]
  return ['补拍'+animals[i][0]+' · '+animals[i][s.photos[i*2]?4:3],()=>run.near?.j===n?cameraOpen():showMap(n)]
 }
 n=species.findIndex((i,j)=>!s.seen[j])
 if(n>=0)return ['特别瞬间 · '+titles[n],()=>showMap(n)]
 n=s.notes.findIndex(count=>count<2)
 if(n>=0)return ['调查足迹 · '+map.places[n][2],()=>showMap(n)]
 n=species.findIndex(i=>!s.stamps[stories.books.find(v=>v.ids.includes(i)).name])
 if(n>=0)return ['家族印章 · 翻开'+subjectName(n)+'的故事',()=>{viewCard(n,'field');leaf=0;go('story')}]
 return ['草原考察完成 · 回看全部手记',()=>go('book')]
}
function hud(){
 const left=inset+(wide?23:12),up=wide?21:14,top=max(safe,up),ww=wide?225:201
 guide()
 let a=run.near
 if(a){
  let x=(a.x-ax)*scale,y=(a.y-ay-[63,65,48,33,48][a.j]*sizeOf(a))*scale-25+sin(age*3)*3
  let fresh=!s.photos[a.i*2+a.act],alert=a.fear>.03||a.flee>0
  if(x>12&&x<W-12&&y>30){
   if(alert){
    pill(x-43,y-22,86,31,a.flee?'受惊避让':'正在警觉',red,white,14)
    box(x-35,y+3,70*a.fear,3,gold)
   }else{
    cut(x-21,y-17,42,34,umber,7);cut(x-18,y-14,36,27,fresh?gold:paper,5)
    icon(fresh?'cam':'check',x,y-1,fresh?23:19,fresh?umber:sage)
   }
   box(x-5,y+16,10,3,umber);box(x-2,y+19,4,3,umber)
   zone(x-52,y-21,104,114,()=>cameraOpen(a),'animal')
  }
 }
 if(run.cover||run.hush){
  const y=(p.y-ay)*scale+22
  pill((p.x-ax)*scale-33,y,66,22,run.cover?'隐蔽中':'潜行中',sage)
 }
 frame(left,up,ww,65,paper)
 let u=left+32
 cut(u-22,up+10,45,45,sage,9);icon('map',u,up+32,34)
 text('塞伦盖蒂',left+64,up+22,wide?20:18,deep,'left')
 text(run.location+'  ›',left+65,up+45,14,muted,'left')
 zone(left,up,ww,68,()=>showMap(),'map')
 const y=up+75
 cut(left+2,y,ww-4,33,'rgba(45,38,25,.89)',6)
 icon('sun',left+22,y+16,20,white);text(hours[s.hour],left+39,y+17,15,white,'left')
 box(left+ww*.47,y+7,2,18,'#927d59')
 icon('paw',left+ww*.47+22,y+16,17,paper);text(run.total+' / 5',left+ww-38,y+17,16,white)
 zone(left,y,ww*.47,34,openClock,'clock')
 zone(left+ww*.47,y,ww*.53,34,()=>go('book'),'collection')
 const side=wide?56:47,step=side+(wide?13:9),x=W-left-side
 tile('book',x-step,top,side,()=>go('book'),paper,'图鉴')
 tile('pause',x,top,side,()=>go('pause'),paper,'设置')
 if(wide)tile('map',x-2*step,top,side,()=>showMap(),paper,'地图')
 if(s.mission>=0){
  let n=s.mission,t=run.target(),d=R(hypot(t.x-p.x,t.y-p.y)/6),v=y+40,w=wide?265:221
  cut(left,v,w,59,'rgba(33,52,37,.92)',7)
  text(n===5?'返回营地':'追踪  ·  '+animals[species[n]][0],left+13,v+17,16,'#ffe086','left')
  text(t.name+'   /   '+(d<5?'已到达':d+' 步'),left+13,v+41,14,white,'left')
  icon('close',left+w-22,v+19,14,white)
  zone(left,v,w-40,58,()=>showMap(n),'tracker')
  zone(left+w-41,v,41,52,()=>track(-1),'cancel')
 }
 stickView(left,H)
 const bx=W-left-(wide?56:47),by=H-(wide?95:87)
 iconBtn('sneak',bx-(wide?101:89),by+9,wide?36:33,run.hush?sage:paper,toggle,run.hush?'潜行中':'潜行')
 iconBtn('cam',bx,by,wide?46:42,gold,()=>cameraOpen(),a?'取景':'相机')
 let task=s.mission<0?nextGoal():null
 let cap=run.timer>0?run.message:!ok?'本机存档受限':task?task[0]:routeHint()
 let w=min(wide?W-535:W-36,cap.length*17+66),ty=wide?H-77:H-187
 if(cap){
  cut((W-w)/2,ty,w,39,'rgba(46,36,22,.9)',8)
  icon('star',(W-w)/2+22,ty+19,19)
  text(cap,W/2+13,ty+20,16,'#fff3c9','center',w-45)
  zone((W-w)/2,ty,w,39,()=>{
   if(task)task[1]()
   else if(!run.awake(s.mission))openClock()
   else if(a&&s.mission===a.j)cameraOpen()
   else showMap()
  },'objective')
 }
}
function routeHint(){
 let n=s.mission
 if(n===5)return '沿着引导点返回考察营地'
 if(!run.awake(n))return '点此切换时段 · '+(n===3?'等待日出':'等到黄昏')
 if(run.near&&run.near.j===n)return '发现目标 · 拉近镜头观察'
 return s.notes[n]<2?'在线索旁停步调查   '+s.notes[n]+' / 2':'已查明踪迹 · 潜行靠近'
}

const moments=['等两匹斑马靠近，让母子同框。','留心小象的脚步，拍下亲子合影。','潜伏在狮子岭，等狮子追赶斑马时合拍。','切换到晨曦，等岩蹄兔在石头上晒太阳。','切换到入夜，远远拍下冠豪猪竖刺。']
const heights=[61,65,47,31,54],widths=[73,99,83,48,72]
const subjectName=n=>animals[species[n]][0]
function cameraOpen(a=run.near){
 if(!a||!a.visible){run.say('靠近动物，等相机标记出现');return}
 focus=a
 const dx=a.x-p.x,dy=(a.y-p.y)/.73,n=hypot(dx,dy)||1
 cam={vx:dx/n,vy:dy/n,x:0,y:0,zoom:a.j===3?1.6:1,still:0,factor:4,originX:a.x,originY:a.y}
 run.timer=0
 go('lens');center()
}
function offset(a){
 return {x:((a.x-cam.originX)*cam.vy-(a.y-cam.originY)/.73*cam.vx)*.85,
 y:((a.x-cam.originX)*cam.vx+(a.y-cam.originY)/.73*cam.vy)*.18}
}
function center(){
 let d=offset(focus)
 cam.x=d.x;cam.y=-d.y;cam.still=0
}
function camPan(x,y){
 cam.x=clamp(cam.x+x,-300,300);cam.y=clamp(cam.y+y,-104,104);cam.still=0
}
function zoom(v){cam.zoom=clamp(R((cam.zoom+v)*10)/10,.7,2.1);cam.still=0}
function stats(){
 const a=focus,d=offset(a),j=a.j
 const distance=hypot(p.x-a.x,(p.y-a.y)/.73)
 let sz=clamp(137/(distance+16),.63,1.24)*cam.zoom
 let x=R(124+(d.x-cam.x)*cam.zoom)
 let y=R(78+(heights[j]/2)*sz-(cam.y+d.y)*cam.zoom)
 let dx=abs(x-124)/124,dy=abs(y-heights[j]*sz*.5-78)/78
 const inView=dx<.94&&dy<.94&&distance<240
 const actors=[]
 function pose(a,u,v,r){
  return {i:a.i,q:a.q,a:a.act,d:a.dir,m:a.motion,x:R(u),y:R(v),young:a.young,r}
 }
 for(let other of run.animals){
  if(other===a||!other.visible||!(((a.k===0&&other.k===5)||(a.k===1&&other.k===6))||a.chase&&other.chase))continue
  if(hypot(a.x-other.x,a.y-other.y)>170)continue
  let side=other.x<a.x?-1:1
  const u=x+side*clamp(abs(other.x-a.x)+15,65,110)*sz,v=y+clamp((other.y-a.y)*.22,-15,12)
  if(u>-30&&u<278)actors.push(pose(other,u,v,sz*(other.young?.6:.91)))
 }
 actors.push(pose(a,x,y,sz))
 let calm=a.fear<.2&&!a.flee
 let special=calm&&inView&&dx<.54&&dy<.6&&(j<=2?actors.length===2&&actors[0].x>21&&actors[0].x<227:
  j===3?s.hour===3&&a.act===0:s.hour===2&&a.act===1)
 const cutOff=max(0,dx+widths[j]*sz/248-1,dy+heights[j]*sz/156-1)
 const group=actors.length>1
 const bounds=actors.map(o=>{let id=species.indexOf(o.i);return [o.x-widths[id]*o.r/2,o.x+widths[id]*o.r/2]})
 const lo=min(...bounds.map(v=>v[0])),hi=max(...bounds.map(v=>v[1]))
 const centerError=group?abs(124-(lo+hi)/2)/100:dx
 const edge=max(0,-lo/62,(hi-248)/62,cutOff)
 const framing=clamp(1-centerError*1.34-dy-edge,0,1)
 if(group&&edge>.06)special=false
 let parts=[R(25*min(1,cam.still*1.35)*min(1,sz/.98)),R(20*framing),special?25:a.act?20:12,R(15*clamp(1-edge*2-max(0,sz-1.53),0,1)),calm?15:a.flee?0:7]
 let score=parts.reduce((u,v)=>u+v,0)
 return {j,i:a.i,act:a.act,actors,x,y:R(y-heights[j]*sz/2),hour:s.hour,t:s.t,score,parts,special,inView,cutOff:edge,group,place:run.location}
}
const stages={},plate=surface(248,156)
function renderFilm(f,canvas){
 const k=canvas.getContext('2d')
 let j=f.j
 let key=j+'-'+(f.hour===2)
 if(!stages[key]){
  let a=surface(400,272),v=a.getContext('2d')
  const g=166
  art.background(v,400,272,g,0,f.hour===2)
  art.landscape(v,400,272,g,0,[238,219,445,426,228][j],true,0)
  art.landscape(v,400,272,g,0,162,true,1)
  function scenery(type,x,y,scale,variant=0){
   let im=land.nodes.filter(o=>o.k===type)[variant].im
   v.imageSmoothingEnabled=false
   v.drawImage(im,R(x-im.width*.5*scale),R(y-(im.height-16)*scale),R(im.width*scale),R(im.height*scale))
  }
  if(j===1)art.shallows(v,212,g+29,2,true)
  if(j===2){scenery('r',103,g-9,1.45,2);scenery('g',119,g+7,.7);scenery('g',291,g+7,.9)}
  if(j===3){scenery('r',108,g,.91);scenery('r',299,g,1.2,3);scenery('b',266,g+5,.85)}
  if(j===4){scenery('den',287,g-3,1.51);scenery('g',110,g+8,.86)}
  stages[key]=a
 }
 const subject=f.actors[f.actors.length-1]
 let bgX=clamp(R(76+(124-subject.x)*.62),0,152),bgY=clamp(R(177-subject.y),0,116)
 k.imageSmoothingEnabled=false
 k.drawImage(stages[key],bgX,bgY,248,156,0,0,248,156)
 let list=f.actors.slice().sort((a,b)=>a.y-b.y)
 for(let a of list){
  map.shadow(k,a.x,a.y,max(6,R(28*a.r)),max(1,R(3*a.r)))
  wildSprite(k,a.i,a.x,a.y,a.q,a.a,a.r,a.d,a.m,a.young)
 }
 if(f.hour===2)k.globalAlpha=.75
 tint(k,248,156,f.hour);k.globalAlpha=1
 return canvas
}
function print(f,x,y,w,h){
 const name=f.i+'-'+f.act
 if(!prints[name]||prints[name].shot!==f)prints[name]={shot:f,canvas:renderFilm(f,surface(248,156))}
 ctx.imageSmoothingEnabled=false;ctx.drawImage(prints[name].canvas,x,y,w,h)
}
const stars=n=>'★'.repeat(n>=95?5:n>=83?4:n>=67?3:n>=46?2:1)+'☆'.repeat(n>=95?0:n>=83?1:n>=67?2:n>=46?3:4)
function lens(){
 const f=stats(),w=min(W-inset*2-42,835,(H-203)*248/156),h=w*156/248,x=(W-w)/2,y=(H-h)/2-10
 cam.factor=w/248
 box(0,0,W,H,'rgba(18,33,29,.87)')
 cut(x-9,y-9,w+18,h+18,deep)
 ctx.drawImage(renderFilm(f,plate),x,y,w,h)
 for(let j of [1,2]){
  box(x+w*j/3,y,1,h,'rgba(255,255,255,.27)');box(x,y+h*j/3,w,1,'rgba(255,255,255,.27)')
 }
 const color=!f.inView||focus.flee?'#ff9860':cam.still>.74?'#d0ff79':white
 for(let i of [0,1])for(let j of [0,1]){
  box(x+(w-27)*i,y+(h-4)*j,27,4,color);box(x+(w-4)*i,y+(h-27)*j,4,27,color)
 }
 if(f.inView){
  let u=x+f.x*cam.factor,v=y+f.y*cam.factor
  for(let i of [-1,1]){
   box(u+i*15,v-9,2,18,color)
   box(u+i*12-2,v-9,7,2,color);box(u+i*12-2,v+8,7,2,color)
  }
 }
 let title=f.special?titles[f.j]:focus.flee?'受惊避让':animals[f.i][3+f.act]
 text((run.count(f.i)?animals[f.i][0]:'野外摄影')+'   /   '+title,x,y-36,wide?21:17,white,'left',w-124)
 text(f.inView?stars(f.score):'目标出框',x+w,y-36,wide?23:18,gold,'right')
 let hint=!f.inView?'目标出框 · 点回中重新对准':f.cutOff>.09?'身体出框 · 缩小一点':focus.flee?'先等它平静下来':cam.still<.74?'稳住镜头…':f.group&&f.parts[1]<16?'拖动画面，让两只动物一起居中':f.special?'特别瞬间 · 现在拍！':'拖动构图，等待动作变化'
 let l=min(w-12,hint.length*15+38)
 pill((W-l)/2,y+h-38,l,28,hint,undefined,white,15)
 let row=y+h+31,bw=wide?54:48,gap=wide?16:9,last=wide?107:82,base=(W-4*(bw+gap)-last)/2
 tile('close',base,row,bw,()=>go('field'))
 button(base+bw+gap,row,bw,bw,'−',()=>zoom(-.2),paper,24)
 button(base+2*(bw+gap),row,bw,bw,'＋',()=>zoom(.2),paper,22)
 button(base+3*(bw+gap),row,bw,bw,'回中',center,paper,14)
 let tx=base+4*(bw+gap);frame(tx,row-4,last,bw+8,gold);icon('cam',tx+last/2,row+bw/2,37);zone(tx,row-4,last,bw+10,shutter,'shutter')
 text('× '+cam.zoom.toFixed(1),base+2*bw+gap*1.5,row-14,14,white)
 if(!wide)text('拖动画面调整构图，再点相机拍摄',W/2,row+95,16,paper)
}
function shutter(){
 const f=stats();if(!f.inView){if(hypot(p.x-focus.x,(p.y-focus.y)/.73)>=240){go('field');run.say('目标走远了，重新靠近再取景')}else center();return}
 let key=f.i*2+f.act,old=s.photos[key],fresh=!run.count(f.i),better=!old||f.score>old.score
 if(better)s.photos[key]=f
 if(f.special&&(!s.seen[f.j]||s.seen[f.j].score<f.score))s.seen[f.j]=f
 if(s.mission===f.j)run.track(-1)
 const won=!s.won&&run.total===5
 if(won)s.won=true
 shown={f,fresh,better,won}
 returnTo='field';selected=f.j;activeShot=f.act;showReal=true;screenFlash=.65
 note(1050,280,.06);note(638,900,.18,.11);if(fresh)note(856,1312,.21,.25)
 go('detail')
}
function portrait(i,x,y,w,h,full=false){
 let o=album[i],info=pics[i]
 if(!o){
  let img=wxgame?wx.createImage():new Image()
  o=album[i]={img,ready:false};img.onload=()=>o.ready=true;img.onerror=()=>o.fail=true
  img.src=info.file
 }
 box(x,y,w,h,'#30473c')
 if(!o.ready){text(o.fail?'照片无法载入':'正在载入…',x+w/2,y+h/2,14,paper);return}
 let im=o.img,scale=(full?min:max)(w/im.width,h/im.height)
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.imageSmoothingEnabled=true
 ctx.drawImage(im,x+(w-im.width*scale)/2,y+(h-im.height*scale)/2,im.width*scale,im.height*scale)
 ctx.restore()
}
function viewCard(n,origin='book',photo=null){
 selected=n
 let f=photo||run.best(species[n])
 if(!f){showMap(n);return}
 shown={f};activeShot=f.act;returnTo=origin;go('detail')
}
function link(url){if(!url)return;if(wxgame){if(wx.setClipboardData)wx.setClipboardData({data:url})}else window.open(url,'_blank','noopener,noreferrer')}

let chart=null
function mapPage(x,y,w,h){
 if(!chart){
  chart=surface(736,496)
  let k=chart.getContext('2d')
  k.imageSmoothingEnabled=true;k.drawImage(land.earth,0,0,736,496)
  for(let o of land.nodes){
   if(o.k==='g')continue
   let x=R(o.x*.4),y=R(o.y*.4)
   k.drawImage(o.im,R(x-o.w*.2),R(y-o.h*.4+o.scale*6),R(o.w*.4),R(o.h*.4))
  }
 }
 let mw=wide?min(w*.66,h*map.W/map.H):min(w,(h-291)*map.W/map.H)
 let mh=mw*map.H/map.W,xx=wide?x:x+(w-mw)/2
 const sy=y+2
 box(xx-3,sy-3,mw+6,mh+6,umber)
 ctx.imageSmoothingEnabled=true;ctx.drawImage(chart,xx,sy,mw,mh);ctx.imageSmoothingEnabled=false
 const ux=a=>xx+a/map.W*mw,vy=a=>sy+a/map.H*mh
 let meX=ux(p.x),meY=vy(p.y)
 for(let [j,[a,b,name]] of map.places.entries()){
  let u=ux(a),v=vy(b)
  let dx=[21,5,-22,-10,-9,-32][j],dy=[30,-29,-29,-30,31,30][j]
  if(!wide&&j===5)dx=-49
  if(!wide&&j===0)dx=37
  const bw=wide?108:84,tx=clamp(u+dx,xx+bw/2+4,xx+mw-bw/2-4),ty=v+dy
  ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(tx,ty);ctx.strokeStyle=umber;ctx.lineWidth=2;ctx.stroke()
  cut(u-6,v-6,12,12,umber,3);cut(u-4,v-4,8,8,selected===j?gold:paper,3)
  cut(tx-bw/2-2,ty-16,bw+4,33,umber,6);cut(tx-bw/2,ty-14,bw,29,j===selected?gold:j<5&&run.count(species[j])?sage:paper,5)
  text((j+1)+' '+name,tx,ty+1,wide?15:13,j!==selected&&j<5&&run.count(species[j])?white:umber,'center',bw-8)
  zone(tx-bw/2-3,ty-20,bw+6,40,()=>{selected=j},'pin'+j)
  zone(u-10,v-10,20,20,()=>{selected=j},'pinDot'+j)
 }
 ctx.beginPath();ctx.arc(meX,meY,10+sin(age*4)*2,0,PI*2);ctx.lineWidth=2;ctx.strokeStyle='#fffbd3';ctx.stroke()
 cut(meX-7,meY-7,14,14,umber,4);cut(meX-5,meY-5,10,10,'#eb4e2b',3)
 pill(xx+7,sy+7,53,27,'↑ 北')
 pill(xx+mw-105,sy+mh-33,98,26,'红点 · 你的位置',undefined,white,12)
 let u=wide?xx+mw+24:x,v=wide?y:sy+mh+18,l=x+w-u,room=y+h-v
 let j=selected,i=species[j],current=j===s.mission,short=room<331
 let d=R(hypot(map.places[j][0]-p.x,map.places[j][1]-p.y)/6)
 text(map.places[j][2],u,v+12,21,sage,'left')
 text(d+' 步',u+l,v+13,15,muted,'right')
 const top=v+(short?31:43),hh=short?69:wide?104:90
 cut(u,top,l,hh,'#eed297',6)
 if(j===5){icon('map',u+52,top+hh/2,44);text('考察营地',u+110,top+hh*.33,18,umber,'left');text('篝火与出发地',u+110,top+hh*.68,15,muted,'left')}
 else{
  sprite(i,u+54,top+hh*.88,min(.94,(hh-12)/heights[j]))
  text(subjectName(j),u+110,top+hh*.32,18,umber,'left')
  text('行为 '+run.count(i)+'/2   ·   线索 '+s.notes[j]+'/2',u+110,top+hh*.68,15,muted,'left',l-114)
 }
 let yy=top+hh+20
 wrap(j===5?'回到营地，沿岔路开始下一次探索。':habitats[j],u,yy,l,15,umber,21)
 if(j!==5){
  let spare=y+h-106-yy
  if(spare>=110){
   text('特别瞬间 · '+titles[j]+(s.seen[j]?'  ✓':''),u,yy+49,15,sage,'left')
   wrap(moments[j],u,yy+74,l,14,muted,20)
  }else if(spare>=62)text(moments[j],u,yy+40,14,sage,'left',l)
 }
 let low=y+h-106
 button(u,low,l,39,'时段 · '+hours[s.hour]+(run.awake(j)?'   ›':'   /   点此换时段'),openClock,paper,15)
 button(u,low+52,l,50,current?'取消追踪':j===5?'导航回营地':'追踪'+subjectName(j)+'  →',()=>track(current?-1:j),gold,18)
}
function book(x,y,w,h){
 let tw=(w-10)/2
 for(let j=0;j<2;j++)button(x+j*(tw+10),y,tw,37,j?'特别瞬间  '+Object.keys(s.seen).length+'/5':'物种手记  '+run.total+'/5',()=>{tab=j},j===tab?sage:paper)
 if(wide){
  for(let j=0;j<5;j++){
   let i=species[j],photo=tab?s.seen[j]:run.best(i),l=(w-40)/5,u=x+j*(l+10),v=y+60,th=h-114
   frame(u,v,l,th,'#f3deb0',3)
   let ih=min(th*.41,(l-18)*.85)
   if(photo){
    if(tab)print(photo,u+9,v+11,l-18,(l-18)*156/248)
    else portrait(i,u+9,v+11,l-18,ih)
   }else{
    cut(u+10,v+12,l-20,ih,'#d6b57b')
    sprite(i,u+l/2,v+ih-4,min((l-36)/widths[j],(ih-12)/heights[j]))
   }
   if(photo&&!tab&&s.stamps[stories.books.find(v=>v.ids.includes(i)).name])pill(u+14,v+18,76,23,'★ 家族章',sage,white,13)
   let a=v+ih+36
   text(tab?titles[j]:subjectName(j),u+l/2,a,18,umber,'center',l-12)
   text(photo?stars(photo.score):map.places[j][2],u+l/2,a+30,16,muted,'center',l-12)
   pill(u+11,v+th-49,l-22,34,photo?tab?'查看照片':'行为 '+run.count(i)+'/2  ›':'地图定位  ›',photo?sage:umber,paper,15)
   zone(u,v,l,th,()=>photo?viewCard(j,'book',photo):showMap(j),'card'+j)
  }
 }else{
  let th=(h-95)/5
  for(let j=0;j<5;j++){
   let i=species[j],f=tab?s.seen[j]:run.best(i),v=y+55+j*th
   frame(x,v,w,th-9,'#f4dfaf',2)
   let l=min(115,(th-26)*1.55),hh=th-26
   if(f){if(tab)print(f,x+10,v+8,l,hh);else portrait(i,x+10,v+8,l,hh)}
   else sprite(i,x+15+l/2,v+th-19,min(l/widths[j]*.83,hh/heights[j]))
   if(f&&!tab&&s.stamps[stories.books.find(v=>v.ids.includes(i)).name])pill(x+14,v+12,65,20,'★ 家族章',sage,white,12)
   text(tab?titles[j]:subjectName(j),x+l+26,v+th*.29,18,umber,'left')
   text(f?stars(f.score)+'  '+f.score+' 分':map.places[j][2],x+l+26,v+th*.62,15,muted,'left')
   text(f?tab?'查看 ›':run.count(i)+'/2 ›':'去找 ›',x+w-16,v+th*.46,15,sage,'right')
   zone(x,v,w,th-5,()=>f?viewCard(j,'book',f):showMap(j),'card'+j)
  }
 }
 text('行为 '+Object.keys(s.photos).length+'/10   ·   线索 '+s.notes.reduce((a,b)=>a+b,0)+'/10   ·   家族印章 '+Object.keys(s.stamps).length+'/4',W/2,y+h-14,wide?16:15,sage)
}
function details(x,y,w,h){
 let f=shown.f,n=f.j,i=f.i,a=animals[i],level=bio.status[a[2]]
 let l=wide?w*.48:w,iw=(l-10)/2,ih=iw*156/248
 for(let j=0;j<2;j++){
  let u=x+j*(iw+10)
  box(u-2,y-2,iw+4,ih+4,umber)
  if(j)portrait(i,u,y,iw,ih);else print(f,u,y,iw,ih)
  pill(u+5,y+ih-27,89,23,j?'实拍 · 放大':'我的照片',undefined,white,13)
  zone(u,y,iw,ih,()=>{showReal=!!j;go('reference')},'photo'+j)
 }
 let by=y+ih+12
 for(let j=0;j<2;j++){
  let shot=s.photos[i*2+j]
  button(x+j*(iw+10),by,iw,33,(shot?'':'待拍 · ')+a[3+j],()=>{if(shot){shown={f:shot};activeShot=j}else track(n)},j===activeShot?sage:paper,14)
 }
 const q=by+61
 cut(x,q-14,l,32,'#eed194')
 text(stars(f.score)+'   '+f.score+' 分',x+9,q+2,17,'#81471f','left')
 text(shown.better===false?'保留更高分':f.special?titles[n]:shown.fresh?'新物种':'已收录',x+l-10,q+2,15,sage,'right')
 if(wide){
  text('清晰 '+f.parts[0]+'   构图 '+f.parts[1]+'   行为 '+f.parts[2]+'   环境 '+f.parts[3]+'   无干扰 '+f.parts[4],x+l/2,q+39,14,muted,'center',l)
  text(f.place+'   ·   '+hours[f.hour],x,q+72,15,sage,'left')
  text('实拍  '+pics[i].by+'  /  '+pics[i].lic,x,q+97,14,muted,'left',l,false)
 }
 const u=wide?x+l+24:x,v=wide?y+13:q+48,r=x+w-u
 text(a[0],u,v,22,sage,'left')
 pill(x+w-102,v-15,102,29,level[0]+'  '+a[2],level[1],white,15)
 text(a[1],u,v+26,15,muted,'left',r,false)
 let ty=v+56
 for(let j=0;j<3;j++){
  text(['生态','习性','威胁'][j],u,ty,wide?16:14,sage,'left')
  ty=wrap(a[5+j],u+43,ty,r-43,wide?16:14,umber,wide?23:19)+7
 }
 if(ty<y+h-146){
  cut(u,y+h-152,r,53,'#f3d99f')
  text('特别瞬间 · '+titles[n]+(s.seen[n]?'   ✓ 已收录':''),u+9,y+h-137,14,sage,'left',r-18)
  text(moments[n],u+9,y+h-115,14,umber,'left',r-18)
 }
 text('IUCN 全球等级   ·   '+a[8]+(wxgame?'':' ↗'),u,y+h-80,14,muted,'left',r,false)
 zone(u,y+h-98,r,32,()=>link(a[9]),'source')
 let bw=(w-12)/2
 button(x,y+h-52,bw,48,(s.stamps[family().name]?'✓ ':'')+'阅读家族故事',()=>{leaf=0;go('story')})
 button(x+bw+12,y+h-52,bw,48,returnTo==='book'?'返回图鉴':'继续探索',back,gold)
}
function reference(x,y,w,h){
 let f=shown.f,p=pics[f.i],ih=h-158
 box(x,y,w,ih,'#263d34')
 if(showReal)portrait(f.i,x,y,w,ih,true)
 else{let tw=min(w,ih*248/156),th=tw*156/248;print(f,x+(w-tw)/2,y+(ih-th)/2,tw,th)}
 zone(x,y,w,ih,()=>showReal=!showReal,'toggle')
 let cy=y+ih+24
 text(showReal?p.hint:f.place+'  ·  '+hours[f.hour]+'   /   '+stars(f.score)+' '+f.score+' 分',W/2,cy,16,sage,'center',w)
 if(showReal){
  text('摄影  '+p.by+'   /   '+(f.i===10?'Wikimedia Commons':'iNaturalist')+'   ↗',W/2,cy+29,15,umber,'center',w)
  text('许可  '+p.lic+'  ↗',W/2,cy+56,14,sage)
  zone(x,cy+12,w,29,()=>link(p.url),'by');zone(x,cy+42,w,27,()=>link(p.license),'lic')
 }else{
  text('清晰 '+f.parts[0]+'   构图 '+f.parts[1]+'   行为 '+f.parts[2]+'   环境 '+f.parts[3]+'   无干扰 '+f.parts[4],W/2,cy+36,15,umber,'center',w)
 }
 button(x,y+h-50,(w-10)/2,46,showReal?'看我的照片':'看动物实拍',()=>showReal=!showReal,gold)
 button(x+(w+10)/2,y+h-50,(w-10)/2,46,'返回手记',back)
}

let leaf=0,answer=-1
function family(){return stories.books.find(v=>v.ids.includes(shown.f.i))}
function quiz(x,y,w,h){
 const vol=family(),complete=!!s.stamps[vol.name],mid=W/2
 let v=y+36
 const plaque=min(318,w-6)
 cut(mid-plaque/2,v-28,plaque,54,complete?sage:umber)
 icon('star',mid-plaque/2+33,v-1,23)
 icon('star',mid+plaque/2-33,v-1,23)
 text(vol.name+'  ·  '+(complete?'印章已收录':'野外挑战'),mid,v,19,white)
 const top=y+h*.30
 text(vol.question,mid,top,wide?21:17,umber,'center',w-3)
 let dw=min(522,w),yy=top+38
 for(let i=0;i<2;i++){
  let k=complete&&vol.answer===i?sage:answer===i?gold:paper
  button(mid-dw/2,yy+i*69,dw,53,(complete&&vol.answer===i?'✓  ':'')+vol.choices[i],()=>{
   if(complete)return
   answer=i
   if(i===vol.answer){s.stamps[vol.name]=true;note(740,912,.15);note(910,1350,.21,.13);save()}
   else note(430,206,.18)
  },k,18)
 }
 let message=complete?'家族印章  '+Object.keys(s.stamps).length+' / 4   ·   '+(Object.keys(s.stamps).length===4?'已集齐草原四个家族':'已盖在手记中'):answer===-1?'答对即可获得家族印章':vol.clue
 text(message,mid,yy+163,16,complete?sage:muted,'center',w)
 button(x,y+h-52,(w-12)/2,48,'重读故事',()=>{leaf=0;back()})
 button(x+(w+12)/2,y+h-52,(w-12)/2,48,'继续探索',()=>go('field'),gold)
}
function story(x,y,w,h){
 const f=shown.f,vol=family()
 const [name,para,url]=vol.arc[leaf]
 const chap=['起源','扩散','今天']
 const bw=(w-20)/3
 for(let i=0;i<3;i++)button(x+i*(bw+10),y,bw,39,(i+1)+'  '+chap[i],()=>leaf=i,i===leaf?sage:paper)
 let l=wide?w*.355:w,hh=wide?h-145:159,top=y+61
 cut(x,top,l,hh,'#dab576')
 let k=wide?min(hh-41,l*156/248):hh,sw=k*248/156
 print(f,x+(l-sw)/2,top+(hh-k)/2,sw,k)
 pill(x+9,top+9,107,27,vol.name)
 let u=wide?x+l+27:x,r=x+w-u,v=wide?top+28:top+hh+28
 text(vol.title,u,v,16,sage,'left',r)
 text(name,u,v+38,22,umber,'left',r)
 wrap(para,u,v+81,r,wide?19:17,umber,wide?32:27)
 text(url?(wxgame?'复制资料链接':'查阅资料 ↗'):(wxgame?'复制物种资料链接':'物种资料 ↗'),x+w,y+h-81,15,sage,'right')
 zone(x+w-165,y+h-103,165,37,()=>link(url||animals[f.i][9]),'storySource')
 button(x,y+h-53,(w-12)/2,48,'返回手记',back)
 button(x+(w+12)/2,y+h-53,(w-12)/2,48,leaf===2?'家族挑战  →':'下一章  →',()=>{if(leaf===2){answer=-1;go('quiz')}else leaf++},gold)
}
function clock(x,y,w,h){
 text('在原地休息，醒来时留意周围的动物。',W/2,y+15,16,umber,'center',w)
 let bh=(h-70)/4
 for(let j=0;j<4;j++){
  let u=y+44+j*bh,active=j===s.hour
  frame(x,u,w,bh-11,active?sage:paper)
  let k=active?white:umber
  text((j+1)+'  '+hours[j],x+19,u+(bh-10)/2,18,k,'left')
  text(['去石坡看岩蹄兔','寻找出洞的冠豪猪','等候月下竖刺','拍下岩蹄兔晒太阳'][j],x+w-17,u+(bh-10)/2,16,k,'right',w-116)
  zone(x,u,w,bh-5,()=>{run.change(j);save();back()},'time'+j)
 }
 text('每个时段约 115 秒，取景时暂停时段切换。',W/2,y+h-7,14,muted,'center',w)
}
function pause(x,y,w,h){
 const items=wide?[
 ['移动','拖动任意空地，或用 WASD / 方向键。点地面短距离寻路。'],
 ['追踪','M 选地点，在线索旁停步。T 可休息到指定时段。'],
 ['潜行','Shift 或 Q 放轻脚步，也可以躲进高草。'],
 ['摄影','按 F 取景，拖动构图，滚轮变焦，再按 F 拍摄。'],
 ['图鉴','B 查看物种和特别瞬间。点击实拍照片可放大。']
 ]:[
 ['移动','在空白处按住拖动，或轻点地面短距离行走。'],
 ['追踪','点左上角地图，选地点追踪。在线索旁停步调查。'],
 ['潜行','靠近动物时点潜行，或躲进高草。点左上角时段可休息。'],
 ['摄影','点相机取景，拖动画面构图，稳住后再点一次拍照。'],
 ['图鉴','查看实拍照片和家族故事，收集 10 种行为与 5 个特别瞬间。']
 ]
 let v=y+9
 for(let [name,desc] of items){
  text(name,x,v,16,sage,'left')
  wrap(desc,x+55,v,w-55,wide?15:16,umber,23)
  v+=(h-157)/5
 }
 text(ok?'已保存在本机 · 草原试玩版独立进度':'存档受限 · 请勿关闭游戏',W/2,y+h-138,15,ok?muted:red)
 button(x,y+h-108,w,41,'音效   '+(s.sound?'开':'关'),()=>{s.sound=!s.sound;enable();note(520,780);save()},s.sound?sage:paper)
 button(x,y+h-52,(w-12)/2,48,'打开地图',()=>showMap())
 button(x+(w+12)/2,y+h-52,(w-12)/2,48,'继续探索',back,gold)
}
function overlay(){
 const pages={
  map:['map','草原地图',mapPage],book:['book','野外图鉴',book],story:['book','家族故事',story],quiz:['star','家族印章',quiz],
  clock:['sun','选择时段',clock],pause:['pause','设置与玩法',pause],
  detail:['cam',shown&&shown.won?'草原五种动物已集齐':shown&&shown.fresh?'新物种入册':'观察手记',details],
  reference:['cam',showReal?'真实影像':'野外摄影',reference]
 }
 const [ic,title,page]=pages[view],compact=view==='pause'||view==='clock'
 const ww=wide?min(W-inset*2-34,compact?610:998):min(W-24,458)
 const hh=min(H-26,view==='clock'?468:wide?(compact?513:550):(compact?618:735))
 const L=(W-ww)/2,T=(H-hh)/2,x=L+(wide?24:16),y=T+(wide?76:67),w=W-2*x,h=T+hh-y-(wide?26:23)
 box(0,0,W,H,'rgba(23,34,27,.66)');frame(L,T,ww,hh)
 icon(ic,x+17,T+34,32)
 text(title,x+45,T+34,wide?23:20,deep,'left',w-100)
 if(wide&&view==='map')text('选择标记后追踪   /   数字键 1–6  +  回车',x+w-60,T+34,15,muted,'right')
 if(wide&&view==='book')text('塞伦盖蒂   /   收集进度  '+run.total+'  /  5',x+w-60,T+34,15,muted,'right')
 tile('close',x+w-37,T+14,37,back)
 page(x,y,w,h)
}
function hit(u,v){for(let j=areas.length-1;j>=0;j--){let a=areas[j];if(u>=a.x&&v>=a.y&&u<a.x+a.w&&v<a.y+a.h)return a}}
function press(x,y,id){
 x/=unit;y/=unit
 enable()
 let b=hit(x,y)
 if(b&&b.name!=='animal'&&b.name!=='clue'){note(480,630,.04);b.fn();return}
 if(touch)return
 if(view==='field'){
  run.auto=null
  touch={mode:'stick',id,x,y,startX:x,startY:y,dx:0,dy:0,radius:clamp(44/unit,40,65),tap:b&&b.fn,drag:false,at:age}
 }else if(view==='lens')touch={mode:'lens',id,x,y}
}
function move(x,y,id){
 x/=unit;y/=unit
 const a=touch
 if(!a||a.id!==id)return
 if(a.mode==='lens'){camPan((a.x-x)/cam.factor,(a.y-y)/cam.factor);a.x=x;a.y=y;return}
 let dx=x-a.x,dy=y-a.y,n=hypot(dx,dy)
 if(n>7){a.drag=true;s.moved=true}
 const f=clamp((n-7)/(a.radius-7),0,1)/max(1,n)
 a.dx=dx*f;a.dy=dy*f
 if(n>a.radius){a.x=x-dx*a.radius/n;a.y=y-dy*a.radius/n}
}
function lift(id,cancel=false){
 let a=touch
 if(!a||a.id!==id)return
 touch=null
 if(!cancel&&a.mode==='stick'&&!a.drag&&age-a.at<.5&&view==='field'){
  if(a.tap)a.tap()
  else run.goTo(ax+a.startX/scale,ay+a.startY/scale)
 }
}
function suspend(){releaseAll();save()}
if(wxgame){
 wx.onTouchStart(z=>z.changedTouches.forEach(e=>press(e.clientX,e.clientY,e.identifier)))
 wx.onTouchMove(z=>(z.changedTouches||z.touches).forEach(e=>move(e.clientX,e.clientY,e.identifier)))
 wx.onTouchEnd(z=>z.changedTouches.forEach(e=>lift(e.identifier)))
 wx.onTouchCancel(releaseAll)
 wx.onHide(suspend)
 if(wx.onWindowResize)wx.onWindowResize(resize)
}else{
 addEventListener('resize',resize)
 addEventListener('blur',suspend);addEventListener('pagehide',suspend)
 screen.addEventListener('pointerdown',e=>{screen.setPointerCapture(e.pointerId);press(e.clientX,e.clientY,e.pointerId)})
 screen.addEventListener('pointermove',e=>{
  move(e.clientX,e.clientY,e.pointerId)
  screen.style.cursor=hit(e.clientX/unit,e.clientY/unit)?'pointer':touch?'grabbing':view==='field'||view==='lens'?'grab':'default'
 })
 screen.addEventListener('pointerup',e=>lift(e.pointerId))
 for(let type of ['lostpointercapture','pointercancel'])screen.addEventListener(type,e=>lift(e.pointerId,true))
 screen.addEventListener('wheel',e=>{if(view==='lens'){e.preventDefault();zoom(e.deltaY<0?.2:-.2)}},{passive:false})
 addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
  let key=e.code;enable()
  if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(key))e.preventDefault()
  if(key==='Escape'){back();return}
  if(view==='field'){
   if(key==='KeyB')go('book')
   else if(key==='KeyM')showMap()
   else if(key==='KeyT')openClock()
   else if(key==='ShiftLeft'||key==='ShiftRight'||key==='KeyQ')toggle()
   else if(key==='KeyF'||key==='Space')cameraOpen()
   else held[key]=true
  }else if(view==='lens'){
   if(['Enter','KeyF','Space'].includes(key))shutter()
   else if(key==='KeyR')center()
   else if(key==='Equal'||key==='NumpadAdd')zoom(.2)
   else if(key==='Minus'||key==='NumpadSubtract')zoom(-.2)
   else held[key]=true
  }else if(view==='map'){
   if(/^Digit[1-6]$/.test(key))selected=Number(key.slice(-1))-1
   else if(key==='Enter')track(selected)
   else if(key==='KeyM')go('field')
   else if(key==='KeyT')openClock()
  }else if(view==='clock'&&/^Digit[1-4]$/.test(key)){run.change(Number(key.slice(-1))-1);save();back()}
  else if(view==='book'&&key==='KeyB')go('field')
 })
 addEventListener('keyup',e=>{held[e.code]=false})
}
let last=0,nextSave=0
function loop(ms){
 ms=ms||Date.now()
 let dt=clamp((ms-last)*.001,.001,.05);last=ms;age+=dt
 let dx=Number(!!(held.KeyD||held.ArrowRight))-Number(!!(held.KeyA||held.ArrowLeft))
 let dy=Number(!!(held.KeyS||held.ArrowDown))-Number(!!(held.KeyW||held.ArrowUp))
 if(touch&&touch.mode==='stick'){dx=touch.dx;dy=touch.dy}
 if(dx||dy||run.auto)s.moved=true
 if(view==='field'){
  run.update(dt,dx,dy)
  if(run.signal){note(680,810,.17);note(880,1050,.14,.13);run.signal=null;save()}
 }else if(view==='lens'){
  s.t+=dt;run.wild(dt)
  if(dx||dy)camPan(dx*dt*67,dy*dt*67)
  cam.still+=dt
 }
 areas=[]
 ctx.setTransform(dpr*unit,0,0,dpr*unit,0,0)
 paint()
 if(view==='field')hud()
 else if(view==='lens')lens()
 else overlay()
 if(screenFlash>0){box(0,0,W,H,'rgba(255,255,220,'+screenFlash+')');screenFlash-=dt*3}
 if(age>nextSave){nextSave=age+4;save()}
 requestAnimationFrame(loop)
}
resize();requestAnimationFrame(loop)
})()
