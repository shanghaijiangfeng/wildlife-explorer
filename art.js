// Pixel drawing and scrolling scenery. All dimensions here are in world pixels.
const WildArt = (function(){
let c, seed=42
const F=Math.floor, R=Math.round, sin=Math.sin, cos=Math.cos, TAU=2*Math.PI
function rand(n=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*n}
const ri=(n)=>F(rand(n)), pick=a=>a[ri(a.length)]
function box(x,y,w,h,k){if(k)c.fillStyle=k;c.fillRect(R(x),R(y),R(w),R(h))}
function line(x,y,u,v,k,w=1){
 const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))))
 c.fillStyle=k;for(let i=0;i<=n;i++)box(x+(u-x)*i/n,y+(v-y)*i/n,w,w)
}
function path(p,k,w=1){for(let i=2;i<p.length;i+=2)line(p[i-2],p[i-1],p[i],p[i+1],k,w)}
function poly(p,k){
 let top=1e4,bot=-1e4
 for(let i=1;i<p.length;i+=2){top=Math.min(top,p[i]);bot=Math.max(bot,p[i])}
 c.fillStyle=k
 for(let y=F(top);y<=bot;y++){
  let a=[];for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
   if((p[i+1]>y)!=(p[j+1]>y))a.push(R(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])))
  }
  a.sort((a,b)=>a-b);for(let j=1;j<a.length;j+=2)box(a[j-1],y,a[j]-a[j-1]+1,1)
 }
}
function oval(x,y,w,h,k){
 c.fillStyle=k;for(let i=-F(h);i<=F(h);i++){let r=R(w*Math.sqrt(1-(i/(h+.32))**2));box(x-r,y+i,r*2+1,1)}
}
function grad(y,h,cols,w){for(let j=0;j<h;j+=2){
 let p=j/h*(cols.length-1),i=F(p),a=parseInt(cols[i],16),b=parseInt(cols[i+1],16)
 let co=[16,8,0].map(s=>R(((a>>s)&255)*(1-(p-i))+((b>>s)&255)*(p-i)))
 box(0,y+j,w,2,'rgb('+co.join(',')+')')
}}
function at(x,y,s,t,fn){c.save();c.translate(R(x),R(y));c.scale(s,t);fn();c.restore()}
function cloud(x,y,s){
 at(x,y,s,s,()=>{
 let list=[[-56,0,14,4],[-36,-4,18,9],[-17,-9,15,15],[0,-15,18,18],[20,-7,17,13],[37,-3,18,7],[52,0,13,3]]
 for(let j=0;j<2;j++)for(let [u,v,w,h] of list)oval(u+j*2,v-j*3,w,h-j*2,j?'#fff9de':'#ffdfb2')
 box(-72,1,146,3,'#fff1cc');box(-78,4,126,2,'#ffdfb2');box(-41,7,62,1);box(48,6,32,1,'#fff9de')
 })
}
function leaves(x,y,rx,ry,pal,d=0){
 oval(x,y,rx,ry,pal[0])
 for(let i=0;i<rx*.95;i++){
  let f=rand()*2-1,t=Math.sqrt(1-f*f),w=2+ri(rx*.27)
  oval(x+rx*f,y+(rand()*1.75-1)*ry*t,w,1+ri(ry*.55),pal[0])
 }
 for(let j=1;j<pal.length;j++){
  for(let i=0;i<rx*1.1;i++){
   let f=rand()*2-1,t=Math.sqrt(1-f*f),u=x+rx*f,v=y+ry*t*(rand()*.85-j*.44)-j+1
   let w=1+ri(rx*(d?.11:.18)),h=1+ri(ry*(d?.20:.34))
   oval(u,v,w,h,pal[j]);box(u+2,v-h-2,2,1)
  }
 }
}
function acacia(x,y,s,far=false){
 at(x,y,s,s,()=>{
 const wood=far?'#7d7748':'#49362d', sun='#ae6437'
 let branches=[[0,0,-3,-39,-15,-60,-44,-70,-70,-91],[-1,-33,14,-57,47,-69,67,-85],[-13,-56,-20,-82,-5,-107],[14,-57,16,-75,40,-94],[-44,-69,-47,-90],[-3,-33,-38,-51,-64,-55,-78,-65],[36,-65,76,-64,90,-74],[-26,-64,-4,-83],[41,-66,42,-75]]
 for(let b of branches){path(b,wood,3);if(!far)path(b.map((v,i)=>v+(i%2?0:2)),'#805035',1)}
 poly([-14,0,-6,-9,-7,-42,-24,-65,-63,-82,-60,-83,-14,-65,-2,-51,1,-39,18,-60,51,-71,17,-55,4,-31,6,-10,15,0],wood)
 if(!far){poly([0,-42,-3,-12,-6,-2,8,0,3,-13,3,-31,14,-54],'#805037');path([13,-2,4,-9,2,-30,7,-42],sun,2);path([-5,-31,-4,-15,-9,-6],'#362c2b',2)}
 let colors=far?['#77753e','#9a9345','#c5ad4b']:['#263f31','#47602e','#839429','#bdba30']
 for(let [a,b,w,h] of [[-78,-65,23,6],[77,-77,27,7],[43,-83,32,8],[-61,-87,38,9],[-29,-98,36,9],[22,-99,39,8],[-4,-107,38,9]]){
  leaves(a,b,w,h,colors)
  if(!far)for(let i=0;i<30;i++)box(a+ri(w*1.5)-w*.75,b-h-2-ri(4),1+ri(3),1,pick(['#e7d940','#d7c331','#899c2a']))
 }
 })
}
function rainTree(x,y,s){
 at(x,y,s,s,()=>{
 poly([-42,0,-17,-15,-12,-52,-22,-101,-28,-208,16,-208,8,-138,49,-172,61,-180,16,-121,11,-60,16,-19,41,0],'#223638')
 poly([-7,-10,-8,-67,-17,-102,-16,-190,12,-181,1,-111,9,-55,5,-18,19,-3],'#604238')
 for(let i=0;i<24;i++){let v=-ri(150);path([ri(15)-9,v,ri(11)-6,v-15,ri(12)-10,v-32],pick(['#825136','#473637','#3d4335']),1+ri(3))}
 for(let j of [-1,1]){path([0,-70,j*27,-105,j*71,-117,j*93,-142],'#314238',8);path([0,-67,j*27,-102,j*71,-114,j*93,-139],'#72503a',3)}
 for(let i=0;i<13;i++){let a=ri(200)-100,v=-110-ri(65),h=ri(100)+32
  path([a,v,a-4,v+h*.55,a,v+h],'#24543d',1+ri(2))
  for(let k=0;k<h;k+=7)oval(a-2+ri(6),v+k,2,3,pick(['#629234','#397841','#1a4936']))
 }
 for(let i=0;i<17;i++)leaves(ri(190)-95,-130-ri(84),26+ri(27),11+ri(14),['#103e35','#145c40','#388547','#72ac3b'])
 })
}
function hills(w,y,k,amp,sz){
 let a=y;for(let x=0;x<w;x+=sz){
 let b=y+rand(amp)-amp*.5
 for(let j=0;j<sz;j+=2){let z=a+(b-a)*j/sz+ri(3);box(x+j,z,2,y+amp-z+3,k)}
 a=b}
}
function background(k,w,h,g,r,night=false){
 c=k;seed=454+r;let horizon=g-55
 grad(0,horizon,r===0?['43afe2','75d8f3','b0ebef','ffe6a2']:r===1?['409fc7','86dece','fff7af']:['409fe8','8edff8','ffe5aa'],w)
 let sy=Math.min(horizon-64,R(g*.36)),sx=w*.633
 for(let i=0;i<7;i++){c.globalAlpha=.065;oval(sx,sy,28+i*8,28+i*8,'#fff8bd')}c.globalAlpha=1
 if(night){
  oval(sx,sy,14,14,'#fffbcc');oval(sx-6,sy-4,12,12,'#94d7ed')
 }else{oval(sx,sy,18,18,'#fff3b0');oval(sx,sy,16,16,'#fffede')}
 for(let i=0;i<12;i++){let x=ri(w),y=sy-52+ri(97);if(Math.abs(x-sx)>45)box(x,y,8+ri(18),1,'#fff1c5')}
 cloud(.31*w,sy+13,1);cloud(.88*w,sy-6,1.17);cloud(.06*w,sy+38,.82);cloud(.54*w,sy+37,.6);cloud(.76*w,sy+48,.86)
 if(r===0){
  let x=R(w*.405),y=horizon-76
  at(x,y,1,1,()=>{
   let ridge=[-155,76,-104,49,-92,48,-71,37,-52,32,-36,22,-17,16,-5,4,9,3,12,0,26,1,43,17,57,22,82,40,116,52,153,80]
   poly([...ridge,160,84,-155,84],'#aa9fa3')
   poly([14,3,24,2,44,20,60,24,80,41,110,51,144,75,66,60,28,28,44,52,8,10,-28,38,-14,15],'#e8beb0')
   poly([-139,75,-74,41,-37,30,-12,16,1,12,-43,49,-18,37,6,24,-17,60,25,36,58,66,105,78],'#968fa1')
   poly([-48,29,-30,20,-21,15,-15,15,-3,3,10,2,12,0,26,0,44,17,57,22,66,30,44,23,33,16,38,23,20,13,20,20,12,9,0,19,-3,15,-27,29,-20,21],'#fff6df')
   poly([-30,24,-4,4,10,3,3,10,-14,25,-6,14],'#c9d1d7')
   for(let i=0;i<21;i++){let u=ri(86)-52;box(u,31+ri(15),5+ri(16),1,'#e7c1ac')}
  })
  c.globalAlpha=.5;box(0,horizon-27,w,32,'#ffdfaa');c.globalAlpha=1
  hills(w,horizon-18,'#d09b75',20,32);hills(w,horizon-11,'#b68b61',12,26)
  box(0,horizon-4,w,58,'#f5bb4e')
  for(let j=0;j<45;j++){
   let u=ri(w),v=horizon-1-ri(8);oval(u,v,ri(12)+2,ri(5)+2,'#948349')
  }
  for(let i=0;i<11;i++){let u=ri(w),v=horizon-5+ri(12),a=ri(10)+6
   path([u,v,u,v-a*.5,u-a*.42,v-a*.76],'#866338',2);line(u,v-a*.5,u+a*.44,v-a*.77,'#866338')
   oval(u,v-a,a,3,'#847439');oval(u-a*.67,v-a+2,a*.65,2,'#847439')
  }
  for(let j=0;j<130;j++)box(ri(w),horizon+ri(13),ri(26)+3,1,pick(['#e79939','#ffda63','#ffe28a']))
 }else{
  hills(w,horizon-45,'#68afa6',44,38);hills(w,horizon-25,'#3c9085',33,24);box(0,horizon-23,w,96,'#3d8572')
  for(let i=0;i<55;i++){
   let x=ri(w),y=horizon-ri(30);box(x,y,3,45,'#297061')
   leaves(x,y,11+ri(12),6+ri(10),['#21685c','#328969','#64a75a'])
  }
 }
 let wy=horizon+(r===0?9:0)
 grad(wy,h-wy,['66b9b7','a4e1cf','5bbbba','329797'],w)
 for(let i=0;i<300;i++){let x=ri(w),y=ri(64)
 box(x,wy+y,2+ri(22),1,Math.abs(x-sx)<(40-y*.33)?pick(['#fff9c8','#fce39d']):pick(['#a8e3d2','#79cbc6','#419c9e','#eff6c9']))}
 if(r===0){
  poly([0,wy-3,54,wy,141,wy+8,78,wy+10,126,wy+17,204,wy+20,124,wy+26,0,wy+30],'#e5ac35')
  poly([w,wy-3,w-89,wy+3,w-128,wy+8,w-66,wy+10,w-145,wy+24,w,wy+29],'#e5ac35')
 }
}
function rock(x,y,s,r=0){
 at(x,y,s,s,()=>{
  poly([-16,0,-14,-9,-7,-15,6,-16,14,-10,17,0],'#53413b')
  poly([-14,-2,-13,-8,-6,-14,6,-14,13,-10,15,-3],r?'#5d7771':'#a66741')
  poly([-12,-8,-6,-15,6,-15,12,-10,5,-9,1,-7],r?'#aab390':'#e8ab67')
  poly([-12,-8,1,-7,6,-9,1,-3,-13,-3],r?'#778d76':'#c58851')
  box(8,-5,3,2,'#69473a')
 })
}
function tuft(x,y,s,p){
 for(let j=0;j<3;j++){
 let color=p[j];for(let i=0;i<8;i++){
  let u=ri(14)-7,l=(3+rand(11))*s*(1-j*.18),a=u*(.5+rand()*.8)*s
  poly([x+u-2,y,x+u+a*.45-1,y-l*.72,x+u+a,y-l,x+u+a*.6+1,y-l*.65,x+u+2,y],color)
 }}
}
function flower(x,y,k){
 line(x,y,x-1,y-6,'#52812d');box(x-3,y-3,3,1);box(x-3,y-8,5,2,k);box(x-2,y-9,3,4);box(x-1,y-8,1,2,'#ffae2b')
}
function landscape(ctx,w,h,g,r,start,fix,part){
 c=ctx;seed=567+r*38;let a=r===0
 let p=a?['#857329','#c0a425','#f6cc35']:['#156044','#439943','#8fc738']
 if(part===0){
 for(let j=0;j<9;j++){
  let x=start-131+j*318
  if(a)acacia(x+43,g-22,.55+rand(.25),true)
  else if(r===1)rainTree(x+119,g-6,1.32)
  else if(j%2===0)rainTree(x-39,g-7,1.03)
 }
 for(let i=0;i<w;i+=2){
  let b=F(g-(a?21:8)+(a?sin((i-start)*.014)*6:sin(i*.06)*2)+ri(3))
  box(i,b,2,g-b+9,a?'#ebb12d':'#69a047')
  box(i,b-ri(6),2,6,a?pick(['#ffdd4b','#f3b930','#ffcf35']):'#9ace56')
  box(i,b+ri(7),2+ri(12),1,a?'#ffe870':'#a6d458')
 }
 for(let i=0;i<w;i+=3+ri(7)){tuft(i,g-ri(12),rand(.7)+.35,p)}
 for(let j=0;j<8;j++){
  let x=start-124+j*442
  if(a)acacia(x,g-5,j===0?1.38:1.05+rand(.45))
  else if(r===1)rainTree(x-38,g,1.55)
  else if(j%2===0)rainTree(x-56,g,1.04)
 }
 for(let i=0;i<w;i+=6+ri(19)){
  let y=g+ri(8)
  if(ri(4)===0)rock(i,y-1,rand(.65)+.22,r)
  tuft(i,y,rand(.83)+.54,p)
  if(ri(3)===1)for(let b=0;b<3;b++)flower(i+ri(12),y-ri(6),pick(['#fffdf1','#ed6037','#fff0a4']))
 }
 // Branches and lookout rocks
 if(r===1)for(let [x,y] of [[start+131,g-28],[start+480,g-95]]){
   let branch=x===start+131?[x-147,y-32,x-110,y+5,x-78,y+12]:[x-173,y+22,x-130,y+18,x-78,y+12]
   path(branch,'#382e27',8);path(branch,'#74502e',4)
   path([x-78,y+12,x-40,y,x+29,y,x+51,y-9],'#332a26',7)
   path([x-78,y+12,x-40,y,x+29,y,x+51,y-9],'#906039',3)
   leaves(x+52,y-11,14,6,['#315833','#668929','#a8cf43'])
 }

 if(r===1){
  for(let u=1385;u<1440;u+=9)oval(u,g+4-ri(3),3,3,'#e07b2a')
  poly([1687,g+8,1698,g-11,1703,g-13,1706,g-30,1714,g-29,1726,g+7],'#ac643e')
  box(1704,g-10,4,6,'#603c2b')
 }
 if(r===2){
  path([1333,g+3,1342,g-31,1368,g-55,1450,g-55],'#4a372c',6)
  path([1333,g+3,1342,g-31,1368,g-55,1450,g-55],'#9e623e',3)
  leaves(1451,g-59,14,7,['#255d35','#59963b','#98bc47'])
 }
 // Field signs mark the last two observation sites on each trail.
 if(r===0){
  for(let u of [1582,1645,1697]){
   line(u,g+6,u+13,g-4,ink,2)
   for(let k of [0,6,11])line(u+k,g+6-k*.75,u+k+2,g+4-k*.75,cream)
  }
 }else if(r===1){
  for(let i=0;i<16;i++){let u=1597+i*7,v=g+5+R(2*sin(i*.9))
   box(u,v,2,1,ink);box(u+2,v-1,1,2,ink)
  }
 }else{
  for(let u of [1255,1307,1355]){
   poly([u,g+5,u+4,g-1,u+12,g-5,u+11,g,u+5,g+5],'#1666ac')
   line(u-2,g+6,u+10,g-3,'#59c7ef')
  }
  for(let u of [1621,1669,1702]){oval(u,g-26,13,2,'#a1dcc6');oval(u,g-26,9,1,'#3fa4a6')}
 }
 for(let x of [start+291,start+637]){
   rock(x+6,g+4,1.65,r);rock(x-22,g+4,.93,r)
   if(!a)tuft(x-10,g-19,.6,p)
 }
 let x=start+392
 if(!fix){
   if(r===0){
    for(let y of [g-11,g-20]){box(x-26,y,52,4,'#68452f');box(x-26,y,52,1,'#e49e54')}
    for(let a of [x-24,x+20]){box(a,g-26,5,30,'#68452f');box(a,g-26,2,29,'#b47441');box(a,g-26,5,2,'#e8b666')}
   }else if(r===1){box(x-13,g-14,27,17,'#74472e');oval(x,g-14,13,4,'#dbb574');oval(x,g-14,8,2,'#a47044')}
   else for(let a of [-12,0,10]){box(x+a,g-6,6,9,a?'#9ca4ae':'#ae5833');box(x+a,g-7,6,2,'#ebeee3')}
 }else{
   if(r===1)rainTree(x,g,1.1)
   for(let i=0;i<38;i++)flower(x-48+ri(97),g-ri(8),pick(['#fff1ad','#ef7543','#fbf5e9']))
   if(r===2)for(let i=0;i<14;i++){let u=x-66+ri(140),v=g-ri(25)-14;oval(u,v,7,2,'#488944');flower(u,v,'#ffcbdc')}
 }
 }else{
 let floor=g+5
 box(0,floor,w,h-floor,a?'#e69837':'#926137')
 for(let j=0;j<w;j+=3){let y=floor+ri(4);box(j,y,4,16+ri(4),a?'#fac565':'#d69d54')
 box(j,y+1,4,3,a?'#ffd97c':'#eebf6e');box(j,y+18,4,5,'#aa5428')}
 for(let i=0;i<w*.7;i++){
  let x=ri(w),y=floor+4+ri(17);box(x,y,1+ri(6),1+ri(2),pick(a?['#e7a042','#ffe08b','#f2b74e']:['#b57846','#f2bc71','#cca061']))
 }
 let p2=a?['#5b5729','#89932a','#d2bc27']:['#153e35','#256539','#5ea13b']
 for(let i=0;i<w;i+=5)tuft(i,g+38,rand()*1.3+.43,p2)
 for(let i=0;i<w;i+=8){let v=g+42+sin(i*.046)*4
  box(i,v,9,h-v,'#1e3b30')
  if(ri(7)===0)rock(i,v+9,.8+rand(.6),r)
  leaves(i,v,9+ri(14),6+ri(8),a?['#263b25','#445522','#6a781f']:['#133b34','#1a5538','#247a41'],1)
  if(!ri(3))tuft(i,v,1+rand(),p2)
  if(!ri(5))for(let j=0;j<4;j++)flower(i+ri(17),v-ri(10),pick(['#fa7743','#fff6d6','#ffcd2e']))
 }
 for(let i=0;i<w;i+=8)leaves(i,g+57+sin(i*.029)*7,10+ri(15),11+ri(5),['#162f2a','#203f2c','#324c27'])
 }
}
// Raised route above the savanna trail. The same tuples drive collision and drawing.
const ledges=[[1176,21,24],[1229,42,22],[1284,63,29]]
function ridge(ctx,g){
 c=ctx
 for(const [x,h,d] of ledges){
  const y=g+11-h
  poly([x-d-4,g+6,x-d,y+6,x-d+4,y,x+d-4,y,x+d,y+4,x+d+6,g+6],'#65412e')
  poly([x-d,g+4,x-d+2,y+6,x+d-2,y+5,x+d+3,g+4],'#a55d39')
  poly([x-d+1,y+8,x+d-3,y+4,x+d-8,y+13,x-5,y+9,x-8,y+14,x-d+3,y+13],'#d58042')
  box(x-d+4,y,2*d-8,3,'#ffe48e')
  box(x-d+2,y+3,2*d-4,3,'#e5a057')
  path([x+1,y+6,x-4,y+12,x+3,y+15,x-3,y+19],'#743e31',2)
  for(let i=19;i<h;i+=9){box(x-d+4,i+y,9,2,'#d8824c');box(x+5,i+y-2,15,2,'#794730')}
  tuft(x-d+7,y,.55,['#6b712d','#b3a028','#ffe450'])
 }
 // Split basalt outcrop beyond the gap. The hyrax group rests on its sunlit shelf.
 let shelf=g-59
 poly([1332,g+6,1340,g-23,1347,g-32,1342,g-41,1354,shelf,1419,shelf,1435,g-38,1433,g-26,1447,g+6],'#623d2f')
 poly([1335,g+6,1343,g-21,1357,g-27,1346,g-40,1355,shelf+2,1417,shelf+2,1431,g-38,1428,g-25,1441,g+6],'#a2603d')
 poly([1346,g-41,1356,shelf+1,1416,shelf+1,1427,g-42,1400,g-39,1383,g-43,1374,g-34],'#e39a4e')
 poly([1350,g-40,1374,g-34,1368,g-13,1341,g-10,1344,g-21,1357,g-27],'#c67d45')
 poly([1374,g-33,1381,g-41,1394,g-38,1390,g-30,1399,g-19,1389,g-10,1378,g-11,1370,g-18],'#72402f')
 path([1352,shelf+3,1381,shelf+1,1391,shelf+2,1419,shelf+1],'#ffe196',4)
 path([1399,shelf+4,1391,g-48,1401,g-38,1396,g-30],'#935132',2)
 for(let n=0;n<9;n++){let ax=1351+n*9;box(ax,g-27+R(5*sin(n)),6,2,'#d58648')}
 for(let ax of [1354,1360,1416])tuft(ax,shelf+1,.9,['#657732','#9ca137','#d7d040'])
 rock(1408,g+6,1.36,0);rock(1380,g+5,.8,0)
 // Recess and a hanging vine at the end of the high path.
 poly([1261,g+6,1266,g-17,1279,g-26,1296,g-24,1308,g+6],'#6b4030')
 poly([1265,g+6,1270,g-14,1280,g-22,1293,g-20,1303,g+6],'#402e29')
 path([1301,g-52,1306,g-43,1303,g-31,1308,g-22],'#476536',2)
 for(let i=0;i<6;i++)oval(1304+i%2*5-2,g-49+i*5,3,2,i%2?'#8ea436':'#69852c')
 for(let i of [1260,1305])rock(i,g+5,.48)
 box(1283,g-81,3,29,ink)
 poly([1286,g-81,1304,g-78,1298,g-74,1304,g-70,1286,g-70],'#b73f27')
 box(1286,g-80,7,3,'#ff9555')
}
function bank(ctx,offset,g,t){
 c=ctx
 let x=433-offset
 oval(x,g+10,59,7,'#a56932')
 oval(x,g+9,56,6,'#fef6b4')
 oval(x,g+9,54,5,'#56bbba')
 for(let j=0;j<9;j++){
  let a=x-43+j*10+sin(t+j)*3
  box(a,g+6+(j%4)*2,4+j%5,1,j%3?'#c0f7d3':'#2d8c94')
 }
 tuft(x+51,g+9,.92,['#546433','#91962b','#efc336'])
}
// Ranger facing right. Hat, boots, shoulder strap and field camera are separate layers.
function ranger(ctx,x,y,t,dir,walk,air,snap,quiet=false){
 c=ctx
 at(x,y,dir,1,()=>{
 const ink='#30262b', boot='#74412d',tan='#eea44e',skin='#ffbd7a', shade='#ce7048'
 for(let j of [-1,1]){
  let u=R(j*(air?6:walk?6*sin(t*15):4)),v=air?-3+(j+1):walk?Math.min(0,R(j*4*cos(t*15))):0
  line(j*3-2,-11,u-2,v-4,ink,6);line(j*3-1,-11,u-1,v-4,'#656040',4)
  box(u-3,v-6,7,6,ink);box(u+3,v-4,2,4,ink);box(u-2,v-5,5,4,boot);box(u-2,v-5,5,1,tan);box(u+2,v-3,2,2,'#b77738')
 }
 let b=air?-2:walk?R(Math.abs(sin(t*15))*2):R(sin(t*3)*.65)
 c.translate(quiet&&!air?2:0,b+(quiet&&!air?7:0))
 box(-13,-23,10,14,ink);box(-14,-20,2,9,ink);box(-12,-22,9,10,'#a24f26');box(-11,-21,6,6,'#e38933');box(-13,-18,4,6,'#e39242');box(-12,-17,3,1,'#ffe396');box(-10,-22,4,1,tan)
 box(-7,-23,15,15,ink);box(-6,-19,12,8,'#237673');box(-4,-18,9,6,'#44ac91');box(-6,-11,12,2,boot);box(0,-11,3,2,'#ffc455')
 box(-9,-39,17,16,ink);box(-7,-36,18,13,ink);box(-6,-35,16,11,shade);box(-2,-34,12,9,skin);box(2,-30,2,4,ink);box(8,-30,2,4,ink);box(2,-30,1,1,'#fff8ed')
 box(-8,-35,7,9,'#563225');box(-4,-33,4,5,'#472d28');box(-6,-28,4,3,skin);box(-8,-26,2,3,ink);box(0,-26,2,1,'#ef8356');box(5,-25,2,1,boot)
 path([-6,-22,0,-20,6,-21],ink,3);path([-6,-22,0,-20,6,-21],'#e94c25',2);box(-6,-22,8,1,'#ffae49')
 path([-5,-21,-11,-23,-17,-21,-20,-22+R(sin(t*4))],ink,3);path([-5,-21,-11,-23,-17,-21,-20,-22+R(sin(t*4))],'#e9502b',2)
 // Pith helmet
 oval(0,-38,11,7,ink);box(-11,-39,22,6,ink);oval(0,-38,10,6,'#c47a37');oval(-2,-39,8,5,'#ffd578')
 box(-7,-42,8,2,'#fff1ad');box(-9,-40,3,2,'#fff1ad');box(-10,-37,20,3,'#87482e');box(-9,-37,13,1,'#c1662e')
 box(-14,-35,30,4,ink);box(-12,-32,23,1,ink);box(-13,-34,28,2,'#efaf50');box(-11,-34,19,1,'#ffeb9d')
 box(3,-39,6,5,ink);box(4,-38,4,3,'#32906f');box(5,-38,2,2,'#b7e79a')
 let h=snap?-28:-18
 box(snap?6:3,h-3,10,8,ink);box(snap?14:10,h-2,4,6,'#22272b');box(snap?16:12,h-1,1,4,'#81cfd2')
 box(snap?7:4,h-2,6,2,'#82909a')
 line(-5,-18,snap?7:0,h-1,ink,6);line(-4,-17,snap?6:1,h,'#5fc2a1',4)
 box(snap?5:0,h,5,5,ink);box(snap?6:1,h+1,3,3,skin)
 })
}
const ink='#32262a', cream='#fff3da', wh='#fffaf0',black='#2c2930'
function eye(x,y){box(x-2,y-2,4,4,ink);box(x-2,y-2,2,1,wh)}
function leg(x,y,h,w,color,edge=ink){
 poly([x-w,y,x+w,y,x+w-1,y+h*.55,x+1,y+h-4,x+4,y+h-1,x+3,y+h,x-3,y+h,x-3,y+h-5,x-w,y+h*.42],edge)
 poly([x-w+1,y,x+w-1,y,x+w-2,y+h*.54,x,y+h-3,x-2,y+h-3,x-2,y+h*.46,x-w+1,y+h*.39],color)
}
function zebra(t,e,stride=0){
 const gray='#bcafaa',blue='#56515c'
 path([-22,-31,-28,-26,-31,-15+sin(t*4)*3],ink,2);oval(-31,-13+sin(t*4)*3,2,4,black)
 for(let x of [-11,16]){at(x,-26,1,1,()=>{c.rotate((x<0?-1:1)*stride);leg(0,0,26,5,gray);box(-3,15,5,2,black);box(-3,10,6,2)})}
 oval(-4,-29,23,12,ink);oval(-4,-29,22,11,gray);oval(-5,-31,21,8,wh)
 for(let x of [-19,10])at(x,-30,1,1,()=>{
  c.rotate((x<0?1:-1)*stride)
  leg(0,0,30,5,wh)
  for(let y=0;y<4;y++)box(-3,11+y*4,y<2?7:5,2,black)
  box(-4,27,8,3,ink)
 })
 for(let i=-22;i<15;i+=6){
  let v=i< -17?-37:-40
  poly([i,v,i+3,v,i+4,-33,i<0?i+8:i+1,-22,i<0?i+5:i-2,-24,i,-33],black)
 }
 path([-25,-27,-20,-31,-14,-32],black,2);line(-24,-24,-19,-26,black,2)
 at(10,-29,1,1,()=>{
  c.rotate(e?1.64+sin(t*4)*.065:-.03+sin(t*3)*.03)
  poly([-8,-7,4,-23,9,-27,17,-27,23,-23,29,-13,28,-7,23,-6,15,-12,8,5,0,9,-6,3],ink)
  poly([-6,-5,6,-22,14,-26,22,-21,27,-13,26,-8,23,-8,16,-14,13,-14,7,4,0,7],wh)
  for(let j=0;j<5;j++){let x=j*3-7,y=1-j*5;poly([x,y-7,x+1,y-10,x+15,y-4,x+13,y-1],black)}
  path([14,-24,12,-31,15,-30,17,-25],ink,2);path([19,-23,21,-29,23,-30,22,-24],ink,2)
  line(11,-26,5,-23,blue,2);line(20,-18,24,-14,black,2)
  oval(25,-10,5,4,ink);box(25,-12,3,1,blue);eye(18,-20)
 })
}
function elephant(t,e,calf=false,splash=false){
 let dark='#43404b',p='#837e89',light='#b7b1b1',mid='#98949e'
 path([-30,-40,-39,-31,-41+3*sin(t*2),-15],dark,2);oval(-40+3*sin(t*2),-13,2,4,ink)
 for(let x of [-15,16])leg(x,-37,37,8,'#675f6c',dark)
 oval(-7,-38,29,23,dark);oval(-7,-38,28,22,p);oval(-10,-44,23,15,mid)
 for(let x of [-26,5]){
  box(x,-31,13,31,dark);box(x+1,-32,11,30,p);box(x+7,-29,5,24,mid)
  for(let i=0;i<3;i++)box(x+3+i*3,-3,2,2,light)
  box(x+4,-13,7,1,'#6b6774')
 }
 oval(25,-42,18,18,dark);oval(25,-42,17,17,mid);oval(29,-48,12,9,light)
 let q=e?.5+.46*sin(t*3):.06
 let endX=splash?61:49+8*sin(t*2)-q*11,endY=splash?-39:-5-24*q
 for(let i=0;i<3;i++){
 path(splash?[36,-42,40,-34,43,-19,54,-19,61,-29,61,-39]:[36,-42,40,-34,41,-18,44,-10-10*q,endX,endY],[dark,mid,light][i],9-i*3)
 }
 if(!calf){
 poly([27,-33,37,-28,48,-28,54,-35,51,-25,43,-21,36,-21,27,-26],dark)
 poly([27,-31,37,-26,49,-27,52,-31,49,-25,42,-22,35,-23,27,-27],cream)
 }
 if(e)tuft(endX+5,endY+6,.75,['#637d29','#9abe31','#ccdb51'])
 eye(32,-41)
 at(11,-45,1,1,()=>{
 c.rotate(.08*sin(t*3));oval(-1,0,15,20,dark);oval(-1,0,14,19,p);oval(-6,-4,10,14,'#a69ba0');oval(-5,-5,8,12,'#b08b84');box(-4,4,5,3,'#916f76')
 })
}
function cat(t,e,lion,stride=0){
 let a=lion?'#dc8e27':'#eda332',b='#f9bf59',dark='#582f23',spot='#3e2a23',u=e?9:0
 path([-19,-23+u,-34,-16+u,-44,-23+u,-42+sin(t*3)*4,-29+u],dark,4)
 path([-20,-22+u,-34,-15+u,-43,-22+u,-41+sin(t*3)*4,-28+u],a,2)
 oval(-41+sin(t*3)*4,-28+u,2,3,spot)
 for(let x of [-11,18,-20,9]){
 if(e){oval(x+6,-4,10,4,ink);oval(x+6,-4,9,3,a)}
 else at(x,-22,1,1,()=>{let far=x===18||x===-11;c.rotate((far?1:-1)*(x>0?1:-1)*stride);leg(0,0,22,4,far?'#9c5121':a);box(-3,17,9,5,ink);box(-2,18,7,3,b)})
 }
 at(0,u,1,1,()=>{
 oval(-3,-22,25,11,ink);oval(-3,-22,24,10,a);oval(-2,-18,18,5,cream);oval(-3,-25,21,6,b)
 if(!lion) for(let i=0;i<18;i++){let x=-22+(i%6)*7+(F(i/6)%2)*3,y=-28+F(i/6)*6;oval(x,y,2,2,spot);box(x-1,y-1,2,2,a)}
 else{oval(16,-28,16,18,ink);oval(16,-28,15,17,'#803a20');oval(19,-31,13,13,'#ac5120');poly([3,-26,14,-6,19,-16,23,-10,29,-26],dark)}
 at(23,e?-24:-30+sin(t*2),1,1,()=>{
 for(let x of [-6,6]){oval(x,-7,4,4,ink);oval(x,-7,3,3,'#ce7f45')}
 oval(1,0,11,10,ink);oval(1,0,10,9,a);oval(3,-2,8,6,b);oval(7,5,7,5,ink);oval(7,5,6,4,cream)
 if(!lion)for(let x of [-6,0,5]){box(x,-6,2,2,spot);box(x-3,3,2,2)}
 if(e)box(1,-1,4,1,ink);else eye(3,-2);box(9,2,5,3,ink)
 })
 })
}
function macaw(t,e,blue=false){
 line(-4,-16,-3,0,ink,3);line(3,-16,5,0,ink,3)
 path([-5,-8,-19,11,-27,15],ink,5);path([-5,-9,-18,11,-27,15],'#2863ad',3)
 line(-7,-8,-19,18,blue?'#1e80bb':'#cf3523',3)
 oval(-1,-16,10,14,ink);oval(-1,-16,9,13,blue?'#ffba27':'#fa422b')
 at(3,-23,1,1,()=>{
 c.rotate(e?.95+.15*sin(t*6):.06*sin(t*3))
 oval(1,-6,10,10,ink);oval(1,-6,9,9,blue?'#13a79d':'#ff4033');oval(4,-5,6,6,cream)
 poly([9,-10,15,-9,19,-3,18,3,13,1,9,-2],ink)
 poly([10,-9,14,-8,17,-3,17,0,10,-4],cream);eye(5,-6)
 })
 poly([-5,-24,1,-19,-1,-6,-16,5,-14,-14],ink)
 for(let [i,k] of (blue?['#163a78','#2151a6','#127fc9','#13a4d4']:['#216fc4','#23b8ba','#ffcf28','#e42c1d']).entries()){
 let v=-i*5;poly([-12,-18,-6,-23,0,-18+v*.3,-2,-7+v*.58,-15,3+v],k)}
 if(e){oval(16,-7,4,4,'#e16525');box(14,-12,5,2,'#a7d942')}
}
function sloth(t,e){
 for(let x of [-14,10]){
 path([x,-15,x-6,-30,x,-41,x+4,-40],ink,6);path([x,-14,x-5,-29,x+1,-40,x+4,-39],'#8d694e',4)
 }
 oval(-4,-16,18,12,ink);oval(-4,-16,17,11,'#8a6f58');oval(-6,-15,14,9,'#af9369')
 at(13,e?-21+sin(t*2)*2:-13,1,1,()=>{
 oval(0,0,12,11,ink);oval(0,0,11,10,'#9e8566');oval(1,0,10,8,'#f8da9e')
 for(let x of [-4,6]){oval(x,0,4,3,'#654335');eye(x,-1)}
 box(0,1,3,2,ink);path([-2,4,1,5,5,4],ink);if(e)oval(11,4,6,3,'#a1cf37')
 })
}
function rodent(t,e,ot){
 let h=ot?'#884f34':'#b87c43',l=ot?'#b17746':'#db9a52'
 if(ot){path([-14,-11,-32,-5,-42,-5,-47,-6],ink,5);path([-14,-11,-32,-5,-41,-5],h,4)}
 for(let x of [-13,-8,8,14]){box(x,-12,5,12,ink);box(x+1,-6,3,4,h)}
 oval(-3,-15,19,ot?9:13,ink);oval(-3,-15,18,ot?8:12,h);oval(-5,-18,15,ot?5:8,l)
 at(11,e?-14+sin(t*4):-23,1,1,()=>{
 c.rotate(e?.56:0)
 if(ot){oval(1,4,7,11,ink);oval(1,4,6,11,h);oval(4,5,4,9,cream)}
 oval(3,-2,12,10,ink);oval(3,-2,11,9,l);oval(-4,-10,3,4,ink);oval(-4,-10,2,3,h)
 oval(11,0,6,6,ink);oval(11,0,5,5,ot?cream:'#966042');box(14,-4,4,4,ink);eye(4,-5);line(10,3,14,3,ink)
 if(e){if(ot){oval(17,7,8,3,'#99ccd1');poly([22,6,28,3,28,11],'#4a9898');box(12,6,2,2,ink)}else line(15,4,23,11,'#9dcd33',2)}
 })
}
function dolphin(t,e){
 at(0,-9+sin(t*3)*3,1,1,()=>{
 c.rotate(e?.35:-.22)
 poly([-42,6,-32,4,-18,-8,-8,-13,-4,-18,3,-13,19,-12,27,-4,42,-3,40,2,24,4,17,10,8,11,0,16,0,9,-27,5,-37,13],ink)
 poly([-39,7,-31,5,-17,-7,-7,-12,-4,-16,2,-12,18,-11,26,-3,40,-2,39,1,22,3,17,9,8,10,1,14,1,8,-27,4,-36,11],'#d6898e')
 oval(8,-1,18,9,'#f3abac');oval(8,4,14,4,'#ffd8c9');eye(19,-4);line(21,0,37,0,'#914961')
 poly([1,1,12,5,-3,14],'#ad637c')
 })
 for(let i=0;i<12;i++)box(i*8-53,4+sin(t*2+i)*2,8,2,'#b9f3e1')
}
function hyrax(t,e){
 for(let x of [-9,5]){oval(x,-3,5,3,ink);box(x-3,-3,7,2,'#a47145')}
 oval(-2,-12,16,11,ink);oval(-2,-12,15,10,'#956445');oval(-3,-15,13,7,'#bd8c54')
 oval(2,-8,10,4,'#edc485')
 for(let x=-14;x<6;x+=4)line(x,-18+sin(x)*2,x+3,-17+sin(x)*2,'#e6b26e')
 at(11,e?-10+sin(t*5):-19,1,1,()=>{
  c.rotate(e?.55:-.19)
  oval(2,0,10,8,ink);oval(2,0,9,7,'#bc875a')
  oval(-3,-6,4,4,ink);oval(-3,-6,3,3,'#c88965')
  oval(9,2,5,4,ink);oval(9,2,4,3,'#ffdea0');eye(5,-3);box(11,-1,4,3,ink)
  if(e)line(12,5,18,3,'#71982b',2)
 })
}
function porcupine(t,e){
 let q=e?.74:.22
 for(let x of [-14,9])oval(x,-4,6,4,ink)
 oval(-3,-15,24,13,'#332830')
 for(let j=0;j<4;j++)for(let i=0;i<9;i++){
  let a=(j*9+i)*2.39,v=-15+i*2.4,u=9-i*3,len=24+6*sin(a*3)
  let xx=u-len*cos(q+j*.16+.16*sin(i)),yy=v-len*sin(q+j*.16+.16*sin(i))
  line(u,v,xx,yy,ink,3);line(u,v,xx,yy,j%2?'#ccc3a6':'#655c58',2)
  for(let f of [.32,.72])line(u+(xx-u)*f,v+(yy-v)*f,u+(xx-u)*(f+.14),v+(yy-v)*(f+.14),ink,2)
  box(xx,yy,2,2,'#fff2d4')
 }
 oval(10,-13,11,10,ink);oval(13,-14,9,8,'#685046')
 oval(21,-10,8,5,ink);oval(21,-11,7,4,'#926d4f');eye(16,-15)
 oval(8,-19,3,3,ink);box(26,-11,5,3,ink)
}
function tapir(t,e){
 for(let x of [-13,15])leg(x,-24,24,5,'#4a3430')
 oval(-5,-25,28,17,ink);oval(-5,-25,27,16,'#654d43');oval(-6,-29,25,11,'#856a59')
 for(let x of [-24,8])leg(x,-23,23,6,'#705546')
 path([6,-39,13,-45,24,-44,28,-39],ink,4)
 at(20,e?-23:-32,1,1,()=>{
 c.rotate(e?.52:sin(t*3)*.08)
 oval(0,0,13,12,ink);oval(1,0,12,11,'#9a7e65')
 for(let x of [-7,2]){oval(x,-10,4,6,ink);oval(x,-12,3,3,cream);oval(x,-11,2,3,'#6f5149')}
 for(let j=0;j<2;j++)path([8,-2,15,2,18,9,18,14],j?'#74574d':ink,j?6:8)
 box(18,12,6,3,'#bc8e73');eye(6,-4)
 if(e)oval(21,16,4,4,'#e5782d')
 })
}
function anteater(t,e){
 poly([-12,-30,-34,-32,-48,-20,-55,-6,-40,-9,-47,-4,-25,-7,-12,-14],ink)
 poly([-17,-28,-35,-29,-46,-17,-29,-24,-34,-17,-19,-19],'#67605c')
 for(let x of [-17,-10,8,15])leg(x,-19,19,4,x<0?'#544644':'#ded6c0')
 oval(-3,-23,24,13,ink);oval(-3,-23,23,12,'#a6a09a')
 poly([-12,-33,11,-27,20,-20,9,-10,0,-13],cream)
 poly([-10,-32,14,-24,9,-13,1,-15],ink)
 at(16,-24,1,1,()=>{
  c.rotate(e?.6+sin(t*3)*.03:.12)
  poly([-3,-8,10,-7,32,3,32,7,7,4,-2,1],ink)
  poly([-3,-7,9,-6,31,4,30,6,8,3,-2,0],'#786866')
  eye(6,-3);oval(0,-5,3,3,ink);oval(0,-5,2,2,'#bc9380')
  if(e)line(32,6,38,3+sin(t*9)*2,'#ed8b84')
 })
}
function tucuxi(t,e){
 at(0,e?-13+sin(t*4)*4:-6,1,1,()=>{
 c.rotate(e?-.41+sin(t*4)*.23:.1)
 poly([-41,7,-35,0,-29,1,-12,-7,-6,-17,1,-10,16,-10,27,-4,36,-2,36,2,26,2,15,8,-13,5,-29,4,-39,13],ink)
 poly([-39,7,-34,1,-28,2,-11,-6,-6,-15,0,-9,16,-9,26,-3,35,-1,35,1,24,1,13,7,-11,4,-29,3,-37,11],'#5c7f97')
 poly([-20,1,4,0,25,1,13,7,-11,4],'#d0e8ed')
 poly([-3,0,8,3,-6,12],'#35516b');eye(19,-4)
 })
 for(let i=0;i<9;i++)box(i*10-48,3+sin(t*3+i)*2,8,2,'#dcffff')
}
function animal(ctx,id,x,y,t,mode,s=1,dir=-1,pace=0,splash=false){
 let stride=sin(t*(pace===2?14:7))*pace*.24
 c=ctx; seed=120
 at(x,y,dir*s,s,()=>[()=>zebra(t,mode,stride),()=>elephant(t,mode,s<.9,splash),()=>cat(t,mode,true,stride),macaw,sloth,()=>cat(t,mode,false),()=>rodent(t,mode,false),()=>rodent(t,mode,true),dolphin,hyrax,porcupine,tapir,anteater,()=>macaw(t,mode,true),tucuxi][id](t,mode))
}
function accents(ctx,r,w,g,t,offset){
 c=ctx
 for(let i=0;i<6;i++){
 let x=((w*.52+i*12+t*3-offset*.07+2000*w)%w),y=g-128+sin(i*8+t*.4)*6-i*1.9,q=R(sin(t*3+i)*2)
 path([x-3,y-q,x,y+1,x+3,y-q],'#636463')
 }
 for(let j=0;j<18;j++){let a=(j*67+F(t*2+j*6)*31+F(offset*.25))%w
 if(r===0&&Math.abs(a-w*.56)>w*.22)continue
 let v=g-41+(j*13)%20;box(a,v,4+ri(2),1,'#fffee1')}
}
function flecks(ctx,w,g,t,offset){
 c=ctx;for(let i=0;i<35;i++){let x=(i*141+t*5+w*30-offset*.9)%w,y=g-6-i*23%93+sin(i+t)*6
 if(i%9===2){
 x+=sin(i+t*.8)*14;y+=sin(i+t*3)*3;let a=R(2*sin(t*11+i))+2
 oval(x-a,y,Math.max(1,a*.65),2,'#ff9539');oval(x+a,y,Math.max(1,a*.6),2,'#fff6ac');box(x,y,1,3,ink)
 }else{c.globalAlpha=.6+sin(t*3+i)*.4;box(x,y,1+(i%4===1),1,'#fffac3');c.globalAlpha=1}
 }
}
function shallows(ctx,x,g,t,deep){
 c=ctx
 let radius=deep?142:67,y=deep?g-21:g+7
 oval(x,y+3,radius+4,deep?22:10,'#7f7039')
 oval(x,y+2,radius+2,deep?21:9,'#f6d280')
 oval(x,y,radius,deep?22:8,'#4caaab')
 oval(x-2,y-2,radius-8,deep?16:5,'#328c98')
 for(let j=0;j<40;j++){
  let u=x-radius*.78+(j*37)%(radius*1.44)+R(3*sin(t*2+j))
  let v=y+(j*17)%(deep?25:9)-(deep?13:4)
  box(u,v,3+j%9,1,j%3?'#76c3b9':'#c7f2d7')
 }
 for(let dx of [-1,1])tuft(x+dx*(radius-5),y+4,.96,['#437532','#a8ba31','#f1cf58'])
}
return {animal,ranger,bank,shallows,ridge,ledges,landscape,background,accents,flecks}
})()
if(typeof module!=='undefined')module.exports=WildArt
