// Region anchors locate broad teaching areas, never individuals or nesting sites.
const Fieldwork=(()=>{
const regions=[
 {name:'塞伦盖蒂',country:'坦桑尼亚',place:'东非草原',lon:34.8,lat:-2.3,reason:'金合欢树间的草地、岩丘和季节性水塘。'},
 {name:'马努',country:'秘鲁',place:'亚马孙雨林',lon:-71.4,lat:-12.2,reason:'安第斯山东麓的低地雨林，沿林缘寻找落果和羽毛。'},
 {name:'内格罗河下游',country:'巴西',place:'亚马孙河流域',lon:-60.9,lat:-2.7,reason:'亚马孙河支流的岛屿、沙洲和季节性淹水森林。'}
]
const signs=[
 ['蹄印','一串单蹄印通向浅滩。','草尖被齐齐咬短，看看水边有没有条纹。'],
 ['足迹','泥里留下一排宽大的圆印。','树枝折断了，草叶被卷在一起。'],
 ['足迹','沙土上有一枚大猫的爪垫印。','草丛突然安静，留意狮岩旁的动静。'],
 ['飞羽','低枝下落着一片鲜红的长羽。','果壳被硬喙啄开，声音来自头顶。'],
 ['树叶','头顶的枝叶在轻轻摇动。','透过叶缝，找倒挂在树枝下的弯爪。'],
 ['足迹','湿泥里有一排圆形爪印，走向小溪。','水边的树叶刚动过，放轻脚步看斑纹。'],
 ['草叶','河岸的草茎留下了门齿痕迹。','一串小脚印跟着大脚印，通向水边。'],
 ['鱼鳞','水边的石头上闪着银亮的鱼鳞。','沙洲旁冒出一串气泡，留意浅色喉斑。'],
 ['涟漪','深水处泛起一圈很大的波纹。','长吻从水面一掠而过，看看它背部的颜色。'],
 ['岩缝','温暖的岩缝里有细小的脚印。','小石头滚下来了，清晨等它爬到石面上。'],
 ['长刺','草尖挂着一根黑白相间的刺。','洞口有翻过的土，黄昏时再看看。'],
 ['蹄印','落叶间留下几枚分趾的脚印。','树下的果子少了一半，黄昏来等它。'],
 ['蚁土','蚁丘外有挖开的松土。','小路上拂过一条长尾巴，白天在蚁丘边等。'],
 ['飞羽','棕榈叶下有一根蓝色长羽。','硬果壳裂开了，晨曦时抬头看树梢。'],
 ['涟漪','两股河水交汇，鱼群忽然散开。','水面闪过三角形的背鳍，白天留意浪尖。']
]
const tools=[
 ['双筒望远镜',2,'扩大观察范围，在远处标出下一处线索。'],
 ['长焦镜头',5,'取景变焦上限从 2.3 倍提升到 3.2 倍。'],
 ['夜视镜',9,'入夜后自动提亮画面，恢复夜间视距。'],
 ['红外相机',14,'选择本站物种，布设后在野外活动 24 秒即可查看记录。']
]
const weather=['晴朗','阵雨','浓雾','干季']
const day=[2,0,1,3]
// Pixel map with coastline shading, graticule, river networks and relief colours.
function geography(k,earth,w,h,scale,cx,cy){
 const sx=w/2-cx*scale,sy=h/2+cy*scale
 let grad=k.createLinearGradient(0,0,0,h)
 grad.addColorStop(0,'#337784');grad.addColorStop(.5,'#399da0');grad.addColorStop(1,'#1d6379')
 k.fillStyle=grad;k.fillRect(0,0,w,h)
 function stroke(col,sz=1){k.strokeStyle=col;k.lineWidth=sz;k.stroke()}
 const path=(a,b,c,d)=>{k.moveTo(a,b);k.lineTo(c,d)}
 let step=scale>6?10:30
 k.beginPath()
 for(let a=-180;a<=180;a+=step)path(sx+a*scale,0,sx+a*scale,h)
 for(let b=-90;b<=90;b+=step)path(0,sy+b*scale,w,sy+b*scale)
 stroke('rgba(226,252,222,.17)')
 let land=k.createLinearGradient(0,sy-90*scale,0,sy+90*scale)
 for(let [v,col] of [[0,'#f6f4d4'],[.095,'#d7e5c7'],[.22,'#77ad72'],[.35,'#dfba68'],[.42,'#dccc6d'],[.5,'#6aaf59'],[.59,'#a9bc5e'],[.66,'#d9b567'],[.79,'#90a66e'],[.89,'#d5dcc2'],[1,'#f8f5de']])land.addColorStop(v,col)
 for(let j of [0,1,2]){
  k.beginPath()
  for(let a of earth[j]){
   k.moveTo(sx+a[0]*scale*.01,sy-a[1]*scale*.01)
   for(let i=2;i<a.length;i+=2)k.lineTo(sx+a[i]*scale*.01,sy-a[i+1]*scale*.01)
   if(j!==2)k.closePath()
  }
  if(j===0){stroke('#55b4ad',6);stroke('#224f4c',2.6);k.fillStyle=land;k.fill();stroke('#f5df92',.72)}
  if(j===1){k.fillStyle='#368995';k.fill()}
  if(j===2)stroke('#358390',Math.min(1.3,.28+scale*.07))
 }
 k.beginPath()
 for(let i=0;i<w;i+=10)path(i,sy,i+5,sy)
 stroke('rgba(252,250,208,.73)')
}
function climate(k,w,h,time,period,kind,infrared,ground){
 const box=(x,y,d,f,col)=>{k.fillStyle=col;k.fillRect(Math.round(x),Math.round(y),d,f)}
 k.save()
 if(period===3){
  box(0,0,w,h,infrared?'rgba(0,67,51,.49)':'rgba(11,19,68,.68)')
  if(ground>h*.65){
   for(let i=0;i<49;i++){
    let y=ground-(i*39%105)-105
    if(y>0)box(i*67%w,y,1+(i%13===0),1,'rgba(255,251,194,'+(.6+.34*Math.sin(time*2+i))+')')
   }

  }
 }
 if(kind===1){
  box(0,0,w,h,'rgba(26,65,92,.23)')
  for(let i=0;i<w*.55;i++){
   let y=((i*113+i*i*17)%4871+time*(175+i%4*22))%(h+10)-8,x=((i*157+i*i*9)%3907+4*w-y*.31)%w
   box(x,y,1,4,'rgba(179,226,233,.59)');box(x-1,y+4,1,3,'rgba(218,255,255,.46)')
  }
  for(let j=0;j<w*.13;j++){
   let z=ground+6+j%9,u=(j*97+Math.floor(time*3)*17)%w
   box(u,z,3,1,'rgba(214,247,239,.6)')
  }
 }else if(kind===2){
  const mist=k.createLinearGradient(0,0,0,h)
  for(let [f,a] of [[0,.57],[.44,.64],[.8,.25],[1,.45]])mist.addColorStop(f,'rgba(213,229,210,'+a+')')
  box(0,0,w,h,mist)
  for(let i=0;i<19;i++)box((i*123+time*10)%(w+95)-95,(i*33+ground*.3)%h,76,4,'rgba(255,255,236,.13)')
 }else if(kind===3){
  box(0,0,w,h,'rgba(218,128,34,.16)')
  for(let i=0;i<w*.17;i++)box((i*77+time*(36+i%4*5))%w,ground-(i*13)%61+Math.sin(time+i)*4,i%5+1,1,'rgba(255,231,170,.66)')
 }
 k.restore()
}
function encounterArt(k,pan,g,t,scene,animal){
 if(!scene)return
 k.save()
 const x=scene.x-pan,y=g+10
 const rect=(x,y,w,h,c)=>{k.fillStyle=c;k.fillRect(Math.round(x),Math.round(y),w,h)}
 if(scene.id===3){
  let u=x-30
  for(let i=0;i<4;i++){
   let z=Math.min(1,(scene.phase*1.9+i*.21)%2)
   rect(u+i*9,y-49+46*z*z,5,5,'#bd3923');rect(u+i*9,y-49+46*z*z,3,2,'#ffbe39')
  }
  animal(k,11,x+46+Math.round(27*Math.max(0,6-scene.phase)/3),y,t,scene.phase>5?1:0,.77,-1,scene.phase<5?1:0)
 }else if(scene.id===4){
  for(let i=0;i<5;i++){
   let u=x+43+i*8+Math.round(6*Math.sin(t*2)),v=y-6-Math.abs(Math.sin(t*3+i*.47))*12
   rect(u,v,8,3,'#377480');rect(u+2,v,5,1,'#f8ee9b');rect(u+8,v-1,2,5,'#b16635')
   rect(u,y-4,7,1,'#a5fafb')
  }
 }else if(scene.id===5){
  for(let i=0;i<19;i++){
   let z=(scene.phase*1.8+i*.069)%1
   let u=x+scene.side*(61+z*32),v=y-40-98*z+136*z*z
   rect(u,v,3,4,'#4aabbf');rect(u,v,1,3,'#c1ffff')
   rect(u+Math.sin(t+i)*6,v+4+i%6,1,2,'#efffff')
  }
 }else if(scene.id===6){
  animal(k,2,x+78,y,t,1,.63,-1)
 }else if(scene.id===7){
  animal(k,11,x+70+Math.round(Math.min(1,(scene.phase-3)/6)*27),y,t,0,.64,1,1)
 }else if(scene.id===8){
  animal(k,14,x+81,y-41,t,1,.77,-1)
 }
 k.restore()
}
return {regions,signs,tools,weather,day,geography,climate,encounterArt}
})()
if(typeof module!=='undefined')module.exports=Fieldwork
