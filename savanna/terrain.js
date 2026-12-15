// Hand-crafted pixels and depth-sorted sprites for the independent savanna prototype.
const Veld=(()=>{
'use strict'
const W=1840,H=1240,S=3,nx=Math.ceil(W/S),ny=Math.ceil(H/S)
const {sin,cos,round:R,floor:F,abs,min,max,hypot}=Math
const clamp=(v,l,h)=>max(l,min(h,v))
let seed=1874,c
const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
const ri=n=>F(rand()*n),choice=l=>l[ri(l.length)]
const ink='#422d26',yellow='#ffd15e'
function b(x,y,w,h,col){if(col)c.fillStyle=col;c.fillRect(R(x),R(y),R(w),R(h))}
function l(x,y,u,v,k,w=1){
 let n=max(1,R(max(abs(x-u),abs(y-v))))
 c.fillStyle=k
 for(let j=0;j<=n;j++)b(x+(u-x)*j/n,y+(v-y)*j/n,w,w)
}
function lines(arr,k,w=1){for(let i=2;i<arr.length;i+=2)l(arr[i-2],arr[i-1],arr[i],arr[i+1],k,w)}
function e(x,y,rx,ry,col){
 c.fillStyle=col
 for(let v=-F(ry);v<=F(ry);v++){let d=R(rx*Math.sqrt(max(0,1-v*v/((ry+.35)*(ry+.35)))));b(x-d,y+v,2*d+1,1)}
}
function p(a,k){
 let t=9999,f=-9999;c.fillStyle=k
 for(let i=1;i<a.length;i+=2){t=min(t,a[i]);f=max(f,a[i])}
 for(let y=F(t);y<=f;y++){
  let q=[]
  for(let j=0,h=a.length-2;j<a.length;h=j,j+=2){
   if((a[j+1]>y)!==(a[h+1]>y))q.push(R(a[j]+(a[h]-a[j])*(y-a[j+1])/(a[h+1]-a[j+1])))
  }
  q.sort((u,v)=>u-v);for(let j=1;j<q.length;j+=2)b(q[j-1],y,q[j]-q[j-1]+1,1)
 }
}
const river=y=>1360+R(45*sin(y*.012)+18*sin(y*.027))
const span=y=>R(49+9*cos(y*.022))
const bridges=[330,766]
const lake=(x,y)=>hypot((x-1090)*.86,(y-550)*1.1)-155-6*sin(x*.056+y*.04)-7*cos(y*.069)-4*cos(x*.07)
function wet(x,y){return min(lake(x,y),abs(x-river(y))-span(y))}
const paths=[
 [33,676,713,767,762,820,754,866,779,959,813,1100,817,1217,750,1355,766,1490,766,1550,806,1620,853,1724,887],
 [26,806,757,806,680,764,592,807,509,879,471,937,393,1080,354,1203,322,1410,330,1570,315,1668,244],
 [22,763,594,653,562,553,476,502,340,424,249,352,219],
 [26,781,756,694,816,526,852,412,819,295,879,168,852],
 [19,525,851,515,693,588,626,658,561],
 [19,412,819,346,706,294,625,312,476,431,389,506,339],
 [22,812,757,823,846,748,949,645,1015,486,1033,305,930,294,879],
 [24,751,950,907,1002,1106,991,1208,933,1217,730],
 [18,1218,726,1284,603,1282,445,1206,322],
 [17,1549,802,1589,668,1510,514,1574,315],
 [18,934,397,824,308,714,236,559,259,502,337],
 [15,939,807,968,743,1000,696]
]
const camp=[800,750],places=[
 [925,726,'金草浅滩'],[1078,346,'象群水湾'],[376,770,'狮子岭'],[508,316,'暖石坡'],[1584,810,'东岸洞穴'],[693,741,'考察营地']]
function grid(x,y){return clamp(F(y/S),0,ny-1)*nx+clamp(F(x/S),0,nx-1)}
function stamp(dist,x,y,r){
 for(let j=max(0,F((y-r)/S));j<=min(ny-1,(y+r)/S);j++)for(let i=max(0,F((x-r)/S));i<=min(nx-1,(x+r)/S);i++){
  const d=1-hypot(x-i*S,y-j*S)/r
  if(d>dist[j*nx+i])dist[j*nx+i]=d
 }
}
function roads(){
 let dist=new Float32Array(nx*ny)
 for(let route of paths){
  for(let j=1;j<route.length-2;j+=2){
   const x=route[j],y=route[j+1],u=route[j+2]-x,v=route[j+3]-y,n=Math.ceil(hypot(u,v)/5)
   for(let i=0;i<=n;i++){
    let q=i/n,g=sin(q*Math.PI)*sin(j*23+x)*8
    stamp(dist,x+u*q+g,y+v*q+g,route[0]*.77+sin(i*.43)*1.1)
   }
  }
 }
 stamp(dist,696,751,68)
 stamp(dist,682,718,44)
 return dist
}
const greens=[['#254934','#37622e','#5d842d','#91ad32','#c9cf52'],['#2c502e','#49722a','#71942c','#a2b739','#dfdc5e'],['#274837','#3a6637','#59883c','#85ae4a','#b8d65e'],['#5c5128','#80621f','#b68c2c','#d6ac34','#f4c449']]
function tuft(x,y,r,k){
 let col=greens[k]
 for(let i=0;i<r*1.6+1;i++){
  let u=x+ri(r*2+1)-r,h=ri(r+1)+2
  l(u,y,u+ri(5)-2,y-h,col[1+ri(3)])
  if(i%2)b(u,y-h,1,2,col[4])
 }
}
function bunch(x,y,w,h,pal){
 e(x,y,w,h,pal[0])
 for(let i=0;i<w*1.2;i++){
  let dx=ri(w*2)-w,z=R(Math.sqrt(1-dx*dx/(w*w))*h)
  e(x+dx,y+ri(2*z+1)-z,ri(5)+2,ri(3)+2,pal[0])
 }
 e(x-1,y-2,w,h,pal[1])
 for(let level=2;level<=4;level++){
  for(let i=0;i<w*(level===4?.75:1.4);i++){
   let dx=ri(w*2)-w,dy=R(Math.sqrt(1-dx*dx/(w*w))*h)
   let cy=y-dy-2+ri(level===4?3:level===3?6:10)
   if(level===4&&rand()>.73)continue
   let q=ri(5)+2;e(x+dx-2,cy,q,level===4?1:2+ri(3),pal[level])
   b(x+dx+ri(4)-1,cy-2,2,1,pal[level])
  }
 }
 for(let j=0;j<w*1.4;j++)b(x+ri(w*2)-w,y+ri(h+3)-h,ri(4)+1,2,pal[ri(4)])
}
function tree(k){
 let pal=greens[k%3],flip=k%2?1:-1
 c.save();c.scale(flip,1)
 let bend=ri(18)-9
 const bark='#3f3022'
 for(let a of [[-4,-18,-18,-37,-39,-43,-53,-60],[1,-26,23,-41,39,-52,45,-63],[0,-25,bend,-56,1,-70],[-9,-36,-24,-58,-23,-78],[14,-41,31,-62,22,-74]]){
  lines(a,bark,6);lines(a,'#81502b',4);lines(a,'#ad6531',1)
 }
 p([-17,1,-9,-6,-6,-28,-14,-47,-7,-49,0,-35,7,-39,9,-35,4,-22,7,-7,15,0,4,-2,1,3,-6,-1],bark)
 p([-11,-1,-5,-10,-3,-30,-9,-43,0,-31,2,-16,6,-4,-1,-9,-4,-3],'#87552c')
 l(-6,-8,-4,-26,'#df9450',2)
 l(-5,-29,-10,-40,'#c38143')
 for(let t of [[-48,-55,27,9],[49,-59,22,9],[-22,-66,30,10],[24,-70,32,12],[1,-78,32,10]]){
  bunch(t[0]+ri(7)-3,t[1]+ri(6)-3,t[2],t[3],pal)
 }
 for(let i=0;i<4;i++)tuft(ri(27)-14,1,4,1)
 c.restore()
}
function rock(x,y,s){
 c.save();c.translate(x,y);c.scale(s,s)
 p([-23,0,-29,-6,-27,-21,-18,-32,-3,-36,13,-31,26,-18,28,-6,22,-2,4,2],'#59402f')
 p([-21,-3,-26,-8,-24,-22,-14,-29,6,-32,21,-19,25,-7,8,-3],'#91533c')
 p([-25,-7,-24,-20,-17,-29,5,-32,4,-18,-6,-14,-9,-5],'#bd7651')
 p([-25,-20,-16,-31,-4,-34,12,-29,22,-18,1,-16,-8,-20],'#e7a669')
 p([-24,-21,-15,-30,-6,-33,7,-30,-4,-30,-9,-25],'#ffe09a')
 p([4,-14,21,-16,24,-9,13,-10,10,-7,0,-5],'#784232')
 lines([-12,-20,-1,-17,-5,-11,1,-8],'#8d5235',2)
 b(-19,-13,6,1,'#e2a56d');b(-18,-12,3,1)
 c.restore()
}
function tent(){
 for(let d of [-1,1]){
  let u=d<0?-65:58
  l(-12,-56,u,5,'#fff2c2',1);b(u-1,-2,3,9,ink)
 }
 // Ridge tent viewed obliquely, with a rolled awning and canvas seams.
 p([-57,1,-21,-61,11,-66,52,-13,19,7,-20,10],ink)
 p([-54,0,-21,-59,10,-64,48,-14,16,3,-20,8],'#b25929')
 p([-53,-2,-21,-59,9,-63,47,-15,14,-6,-20,5],'#ef9234')
 p([-20,-59,10,-62,46,-16,17,-5],'#cd6527')
 p([-18,-58,7,-62,39,-19,13,-9],'#f8a835')
 p([-18,-58,-12,-59,20,-13,14,-11],'#ffd45a')
 p([-52,-4,-20,-59,13,3,-23,6],'#ffcb52')
 p([-43,1,-20,-46,3,4,-28,8],'#653422')
 p([-40,2,-20,-41,-1,4,-27,6],'#341f21')
 p([-45,-1,-20,-52,-29,-18,-32,2],'#ffdf74')
 p([-20,-52,-9,-33,5,4,-14,-12],'#ffed94')
 lines([-55,2,-20,-60,14,5,49,-13],ink,3)
 lines([-53,0,-20,-58,13,2,47,-15],'#fff2b6',2)
 lines([-20,-61,9,-65,51,-14],ink,2)
 lines([-20,-59,8,-63,43,-18],'#ffe594',2)
 b(-21,-66,3,11,ink);b(-21,-66,2,3,'#ffedaa')
 b(-28,4,22,6,ink);b(-27,4,20,4,'#e05b32');b(-25,5,16,1,'#f7ba65')
 for(let d=0;d<3;d++){
  let x=18+d*13,y=8-6*d
  b(x,y-14,14,15,ink);b(x+1,y-13,12,12,'#9b5628')
  b(x+1,y-13,12,4,'#ffcd68');b(x+2,y-9,10,8,'#c1823d')
  b(x+6,y-12,2,11,ink);b(x+6,y-8,2,2,yellow)
 }
 b(-52,-74,3,68,ink);b(-51,-73,1,66,'#c48a47')
 p([-49,-73,-35,-70,-28,-71,-33,-63,-26,-56,-38,-55,-49,-59],ink)
 p([-49,-71,-36,-68,-32,-69,-36,-63,-31,-57,-38,-57,-49,-61],'#ed5830')
 b(-48,-69,4,8,'#ffc33a')
}
function post(){
 b(-3,-34,6,36,ink);b(-2,-32,3,31,'#a56428')
 for(let [d,y] of [[1,-30],[-1,-18]]){
  c.save();c.scale(d,1);c.translate(0,y)
  p([-13,-2,10,-2,17,4,10,10,-13,10],ink)
  p([-12,0,9,0,14,4,9,8,-12,8],'#ce8233')
  b(-11,0,20,2,'#ffce6e');b(-9,4,2,2,ink)
  b(2,4,9,1,'#fff3c5');lines([7,2,10,4,7,6],'#fff3c5')
  c.restore()
 }
 tuft(-6,2,5,1)
}
function bridge(x,y){
 const w=span(y)+41
 for(let j=-w;j<w;j+=8){
  const step=R(3*sin(j*.11))
  b(x+j,y-22,9,49,'#643921');b(x+j,y-22,7,42,j%3?'#ac6333':'#9b512e')
  b(x+j,y-21,7,37,choice(['#f0b25e','#e9a051','#e39952']))
  b(x+j+1,y-16,2,18+step,'#c68144');b(x+j+6,y-20,1,34,'#ffd77d')
  b(x+j+3,y+17,2,3,ink);b(x+j+3,y-19,2,2,ink)
 }
 for(let d of [-1,1]){
  let v=y+d*20
  b(x-w,v-7,w*2,4,ink);b(x-w,v-7,w*2,1,'#f7bd5a')
  for(let j=-w;j<=w;j+=24){
   b(x+j-3,v-14,8,19,ink);b(x+j-2,v-13,5,15,'#ab6430');b(x+j-2,v-14,5,4,'#ffe293')
   b(x+j-3,v-7,7,2,'#ffc14d')
  }
 }
}
function patch(x,y,r,k){
 for(let i=0;i<85;i++){
  let u=x+ri(r*2)-r,v=y+ri(r)-r/2
  if((u-x)**2+4*(v-y)**2>r*r)continue
  let d=ri(4)-2,h=4+ri(9)
  l(u,v,u+d,v-h,greens[k][1+ri(2)],2)
  l(u-1,v-1,u+d-1,v-h,greens[k][3],1)
  b(u+d-1,v-h,2,2,greens[k][4])
 }
}
function create(surface){
 seed=1874
 const earth=surface(W,H),road=roads(),biome=new Uint8Array(nx*ny),nodes=[],barriers=[],hides=[],trees=[]
 c=earth.getContext('2d')
 const deep=['#156e80','#198497','#2397a2','#36adb0','#5dcabb','#8ae3c8','#ffefa9','#cb9146']
 const sand=['#cf863e','#df9b4a','#edae58','#f6be6a','#ffc972']
 const brush=['#849638','#94a037','#abb345','#b9bb46','#d2bc44','#deba3a','#e8ba3f','#f0bd45','#f5c54b','#f5ca52']
 const noise=(x,y)=>sin(.034*x+.014*y)+cos(.052*y-.018*x)+.6*sin(x*.092+y*.079)+.55*cos(x*.152-y*.095)
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  let x=i*S,y=j*S,idx=nx*j+i,v=noise(x,y),d=wet(x,y)+v*.84
  let q=road[idx]+v*.045+rand()*.16,co
  if(d<8){
   co=deep[d< -48?0:d< -31?1:d< -18?2:d< -10?3:d< -5?4:d<0?5:d<5?6:7]
   biome[idx]=d<1?1:2
  }else if(q>.27){
   co=sand[q<.38?1:q<.52?2:q<.72?3:4];biome[idx]=3
  }else{
   let z=F(5.6+v*.77+cos(x*.012-y*.014)+sin(x*.017+y*.006)*1.1+rand()*.65-(d<44?3:0)-(x<485?1:0)-(y<332?1.6:0))
   co=brush[clamp(z,0,9)];biome[idx]=z<4?4:5
  }
  b(x,y,S,S,co)
 }
 for(let j=0;j<88000;j++){
  let x=ri(W),y=ri(H),t=biome[grid(x,y)]
  if(t===1){if(!ri(9))b(x,y,ri(10)+2,1,choice(['#66d5c797','#99eac785','#227d9299']));continue}
  if(t===2){if(!ri(3))b(x,y,2+ri(6),1,'#fff1b5');continue}
  if(t===3){
   if(!ri(4))b(x,y,2+ri(6),1,choice(['#d9883f','#f09d41','#ffe093']))
   if(!ri(17)){b(x,y,4,2,'#d48d42');b(x,y,3,1,'#ffe89e')}
   continue
  }
  let g=t===4
  let col=choice(g?['#87902b','#e7d85e','#a7b43e','#c2c940']:['#dd9b2f','#f2af38','#ffe058','#ffe073'])
  b(x,y,1+ri(5),1+ri(2),col)
  if(!ri(3)){
   let h=ri(4)+1;b(x,y-h,1,h,col);b(x+1,y-h-1,1,2,g?'#ded45a':'#fff294')
   if(ri(2))b(x+3,y-2,1,3,col)
  }
  if(!ri(21))tuft(x,y,2+ri(4),g?0:3)
  if(!ri(91)){
   for(let h=0;h<3;h++){let dx=x+ri(9),dy=y+ri(6);b(dx,dy,1,4,'#689134');b(dx-1,dy-1,3,2,choice(['#fffcdb','#ff8139','#fd4f27']));b(dx,dy-2,1,1,'#fff399')}
  }
 }
 for(let j=0;j<440;j++){
  let x=ri(W),y=ri(H)
  if(biome[grid(x,y)]>3)rock(x,y,.1+rand()*.23)
 }
 for(let z of bridges)bridge(river(z),z)
 for(let i=0;i<500;i++){
  let x=ri(W),y=ri(H)
  if(wet(x,y)>7&&wet(x,y)<23&&road[grid(x,y)]<.2)tuft(x,y,5+ri(7),1)
 }
 for(let j=0;j<45;j++){
  let x=980+ri(235),y=426+ri(226)
  if(wet(x,y)<-13){
   e(x,y,6,3,'#247468');e(x-1,y-1,5,2,'#81b048');b(x-3,y-3,4,1,'#c8df63')
   if(!ri(4)){b(x-3,y-5,5,3,'#fff6e9');b(x-2,y-6,3,3,'#ffafae')}
  }
 }
 const sprites={}
 function sprite(name,w,h,fn){
  const prev=c,im=surface(w,h)
  c=im.getContext('2d');c.translate(F(w/2),h-16);fn();c=prev
  sprites[name]=im
 }
 for(let j=0;j<9;j++){
  sprite('t'+j,174,128,()=>tree(j))
  sprite('b'+j,80,61,()=>{bunch(0,-10,18+ri(7),9+ri(5),greens[j%3]);tuft(-14,2,6,1);tuft(13,1,4,2)})
  sprite('g'+j,80,59,()=>patch(0,-9,28,j%2?1:3))
  sprite('r'+j,130,98,()=>{rock(-6,0,1+rand()*.8);rock(29,2,.43+rand()*.49);tuft(-26,1,5,1)})
 }
 sprite('home',160,103,tent)
 sprite('post',52,60,post)
 sprite('pit',64,40,()=>{e(0,-3,17,8,ink);for(let j=0;j<9;j++)rock(R(cos(j*.7)*16),R(sin(j*.7)*6),.15);lines([-8,-6,6,-2],'#a55b2b',3);lines([8,-7,-8,-1],'#834123',3)})
 sprite('den',130,92,()=>{rock(0,0,1.5);e(0,-1,16,16,'#4e2f24');e(0,-1,12,13,'#241c23');rock(26,2,.74);rock(-26,3,.52);tuft(-19,5,8,1)})
 function add(k,x,y,scale=1){
  let name=k.length===1?k+ri(9):k
  let im=sprites[name],radius=({home:44,den:31,r:26,t:9,post:5,pit:12})[k]||0
  let o={k,x,y,im,scale,w:R(im.width*scale),h:R(im.height*scale)}
  nodes.push(o)
  if(radius)barriers.push({x,y:y-(k==='home'?14:k==='r'?11:3),rx:radius*scale+6,ry:radius*scale*.57+5})
  if(k==='g'||k==='b')hides.push(o)
  if(k==='t')trees.push(o)
 }
 add('home',682,731,1.05);add('pit',732,767);add('post',853,788)
 add('den',1618,786)
 for(let [x,y,s] of [[572,723,1.28],[711,637,.88],[582,898,1.3],[977,921,1.32],[1088,823,.98],[846,558,1.02],[517,546,1.12],[655,983,1.25],[1148,305,1.1],[433,735,1.2],[1172,713,.77],[1509,731,1.08],[282,847,1.3],[872,379,.84],[603,385,.92],[1613,891,.98],[1054,1064,1.32]] )add('t',x,y,s)
 for(let [x,y] of [[548,297],[493,273],[457,307],[546,341],[403,736],[383,701],[335,738],[322,763],[1004,793],[1028,789],[672,849],[588,629],[1231,391],[1500,619],[1544,642],[1450,884],[943,541],[934,611],[1164,290]])if(wet(x,y)>0)add('r',x,y,.55+rand()*.69)
 for(let [x,y] of [[882,661],[644,784],[785,838],[991,844],[603,730],[1034,757],[833,587],[721,703],[416,790],[354,821],[372,834],[759,669],[978,312],[1085,267],[1571,845]])add('g',x,y,1)
 for(let [x,y,s] of [[622,738,1],[676,857,1.21],[795,882,.98],[870,836,.7],[935,868,1],[1018,863,1.34],[1006,683,.81],[781,620,.79],[719,642,1.21],[567,817,1],[589,844,1.36],[832,634,.68],[625,706,.88],[1245,700,.9]])add('b',x,y,s)
 function clear(x,y,space){
  return biome[grid(x,y)]>3&&road[grid(x,y)]<.14&&wet(x,y)>21&&
   !places.some(q=>hypot(q[0]-x,q[1]-y)<56)&&
   !nodes.some(q=>hypot(q.x-x,q.y-y)<space)&&!(x>557&&x<1070&&y>573&&y<897)
 }
 for(let i=0;i<840;i++){
  let x=ri(W),y=ri(H)
  if(!clear(x,y,81))continue
  add(y<225&&x<680||x<314&&y<660?'r':'t',x,y,.72+rand()*.61)
 }
 for(let i=0;i<1580;i++){
  let x=ri(W),y=ri(H)
  if(clear(x,y,34))add(ri(3)===0?'b':'g',x,y,.67+rand()*.66)
 }
 nodes.sort((a,b)=>a.y-b.y)
 function legal(x,y,margin=0){
  if(x<38||y<45||x>W-38||y>H-32)return false
  if(wet(x,y)<4+margin&&!bridges.some(v=>abs(y-v)<17-margin&&abs(x-river(v))<span(v)+36))return false
  for(let z of barriers){
   const rx=z.rx+margin,ry=z.ry+margin
   if(abs(x-z.x)>rx||abs(y-z.y)>ry)continue
   if(((x-z.x)/rx)**2+((y-z.y)/ry)**2<1)return false
  }
  return true
 }
 return {earth,nodes,barriers,hides,legal}
}
function shadow(k,x,y,w,h,alpha=.26){
 c=k;c.save();c.globalAlpha=alpha;e(x,y,w,h,'#503925');c.restore()
}
function object(k,o,x,y,t,fade){
 c=k
 let l=R(x-o.w/2),v=R(y-o.h+16*o.scale)
 if(fade)c.globalAlpha=.36
 c.drawImage(o.im,l,v,o.w,o.h)
 c.globalAlpha=1
 if(o.k==='pit'){
  for(let j=0;j<7;j++){
   let d=(t*2.6+j*.39)%1,dx=R(x+4*sin(j*2+t*4)+2*sin(t*3)*d)
   b(dx-2,y-7-d*11,4,6,d<.7?'#ee5723':'#ff9d21')
   b(dx-1,y-5-d*11,2,4,'#ffe459')
   b(x+j*2-6+sin(t+j)*4,y-32*d,1,2,'#fff481')
  }
 }
}
function walker(k,art,x,y,dirX,dirY,pace,walk,low){
 c=k
 const side=dirX<0?-1:1
 if(abs(dirY)<.3){
  art.ranger(k,x,y,pace/15,side,walk,false,false,low);return
 }
 const away=dirY<0,s=walk?sin(pace):0,diagonal=abs(dirX)>.3
 c.save();c.translate(R(x),R(y));c.scale(side,1)
 let dx=diagonal?3:0
 for(let j of [-1,1]){
  let u=j*5+R(s*j*(diagonal?3:1)),v=R(-max(0,j*s)*4)
  b(u-3,-14,7,13+v,'#322833');b(u-2,-13,5,9+v,'#6c6545')
  b(u-4,v-5,9,6,ink);b(u-3,v-4,7,4,'#a65e32');b(u-3,v-4,7,1,'#f4b256')
 }
 c.translate(0,(low?6:0)+R(abs(s)*2))
 for(let j of [-1,1]){
  let u=j*10,v=-20+R(s*j*4)
  b(u-3,v,7,10,ink);b(u-2,v+1,5,6,'#3c9b7f')
  b(u-2,v+6,5,3,'#ffa456')
 }
 b(-10,-24,21,16,ink);b(-8,-22,17,11,'#28736b');b(-5,-23,10,11,'#56b49a')
 b(-9,-12,19,2,'#8b4d30')
 b(-9,-27,19,6,ink);b(-8,-25,17,3,'#ed4329')
 b(-11,-39,23,16,ink);b(-9,-36,19,11,'#64341f')
 if(away){
  b(-9-dx,-23,19,16,ink);b(-8-dx,-22,17,14,'#a95829')
  b(-7-dx,-21,15,6,'#ee9436');b(-7-dx,-20,15,2,'#ffc562')
  b(-5-dx,-14,11,5,'#e0802c');b(-2-dx,-17,5,3,ink);b(-1-dx,-17,3,2,'#ffcb5e')
  b(8,-28,3,3,diagonal?'#e49a58':'#573326')
 }else{
  b(-8+dx,-34,17,10,'#e88c4c');b(-7+dx,-33,15,8,'#ffc080')
  for(let j of [-1,1]){b(dx+4*j-1,-31,3,4,'#38242a');b(dx+4*j-1,-31,1,1,'#fff9e5')}
  b(dx-1,-26,3,1,'#ac513c')
  b(-6+dx,-21,14,9,ink);b(-5+dx,-20,12,6,'#485759');b(dx-2,-19,6,5,'#263034');b(dx,-18,3,2,'#90e9ed')
 }
 e(0,-39,12,8,ink);e(0,-39,11,7,'#d58a39');e(-2,-40,9,5,'#ffdb75')
 b(-8,-43,9,2,'#fff3b0');b(-11,-39,23,4,'#954b2a');b(-10,-38,21,1,'#bd682b')
 b(-15,-36,31,4,ink);b(-13,-35,27,2,'#f4aa48');b(-11,-35,18,1,'#ffe598')
 if(!away){b(-3+dx,-40,7,6,ink);b(-2+dx,-39,5,4,'#2b9780');b(-1+dx,-39,2,2,'#82eabd')}
 c.restore()
}
function breeze(k,x,y,t){
 c=k
 for(let i=0;i<10;i++){
  const dx=R(riFixed(i)*38-19),h=riFixed(i+20)*6
  l(x+dx,y,x+dx+sin(i+t*3)*2,y-4-h,'#8e9623',2)
  b(x+dx-1,y-5-h,2,2,'#ffe673')
 }
}
const riFixed=i=>abs(sin(62.8+i*784.1))
return {W,H,camp,places,river,bridges,lake,span,paths,wet,create,object,walker,shadow,breeze}
})()
if(typeof module!=='undefined')module.exports=Veld
