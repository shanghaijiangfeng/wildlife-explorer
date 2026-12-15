const assert=require('node:assert/strict')
const map=require('./terrain'),sim=require('./simulation')
const nop=()=>{}
const land=map.create(()=>({getContext:()=>new Proxy({},{get:()=>nop})}))
const dist=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)/.73)
const trip=[]
for(let j=0;j<6;j++){
 const g=new sim.Game(map,land,j===5?{x:1570,y:844}:null)
 g.change([0,0,0,3,2,2][j]);g.track(j)
 let result=false
 for(let t=0;t<1200;t++){
  const target=g.target(),d=target?dist(target,g.p):0
  if(!target||j!==5&&g.s.notes[j]===2&&g.near&&g.near.j===j){
   trip.push([j,g.s.notes[j],Math.round(t*.05),g.s.x,g.s.y])
   result=true;break
  }
  if(d>22&&!g.auto)g.goTo(target.x,target.y)
  g.update(.05,0,0)
  assert.ok(land.legal(g.p.x,g.p.y))
  }
 assert.ok(result,'Failed at route '+j)
}
console.log('Reached each station from camp and returned from the east bank',trip)
const g=new sim.Game(map,land)
const seen=new Set()
let chase=false
for(let i=0;i<470*20;i++){
 g.update(.05,0,0)
 for(let a of g.animals){
  if(!a.visible)continue
  assert.ok(land.legal(a.x,a.y))
  seen.add(a.j*2+a.act)
 }
 if(g.animals[2].chase&&dist(g.animals[2],g.animals[7])<160)chase=true
}
assert.equal(seen.size,10)
assert.ok(chase)
assert.equal(g.s.hour,0)
const gamePath=require('node:path').resolve(__dirname,'..','荒野探险家·斜俯视草原.html')
const html=require('node:fs').readFileSync(gamePath,'utf8')
assert.equal(html.match(/data:image\/jpeg;base64,/g).length,5)
assert.ok(!html.includes('src="http'))
console.log('All ten behaviours, four phases, pursuit event and embedded photos passed')
// Check the isolated minigame entry point with a minimal WeChat-style runtime.
function checkMiniGame(){
 const listeners={},storage={},labels=[]
 const brush=new Proxy({
  createLinearGradient:()=>({addColorStop:nop}),createRadialGradient:()=>({addColorStop:nop}),
  fillText:str=>labels.push(str)
 },{get:(o,k)=>k in o?o[k]:nop})
 global.wx={
  createCanvas:()=>({getContext:()=>brush}),createImage:()=>({}),
  getStorageSync:k=>storage[k],setStorageSync:(k,v)=>storage[k]=v,
  getWindowInfo:()=>({windowWidth:1120,windowHeight:644,pixelRatio:1}),
  getMenuButtonBoundingClientRect:()=>({bottom:35})
 }
 for(let k of ['TouchStart','TouchMove','TouchEnd','TouchCancel','Hide','WindowResize'])wx['on'+k]=fn=>listeners[k]=fn
 let raf,time=0
 global.requestAnimationFrame=fn=>{raf=fn}
 function tick(){labels.length=0;raf(time+=50)}
 function touch(x,y,t='TouchStart',id=0){
  listeners[t]({changedTouches:[{clientX:x,clientY:y,identifier:id}]})
  tick()
 }
 try{
  require('./wx/game.js');tick()
  assert.ok(labels.includes('取景'))
  touch(107,472);touch(152,472,'TouchMove')
  touch(940,554,'TouchStart',1);touch(940,554,'TouchEnd',1)
  assert.ok(labels.includes('潜行中'))
  touch(152,472,'TouchEnd')
  touch(1040,539);touch(1040,539,'TouchEnd')
  assert.ok(labels.some(q=>q.includes('野外摄影')))
  touch(700,590);tick()
  listeners.Hide()
  assert.equal(JSON.parse(storage['savanna-roam-v1']).photos[0].i,0)
  console.log('WeChat API mock: independent launch, two-finger walk and sneak, photography and saving passed')
 }finally{delete global.wx;delete global.requestAnimationFrame}
}
checkMiniGame()
if(process.argv.includes('--browser'))checkBrowser().catch(e=>{console.error(e);process.exitCode=1})
async function checkBrowser(){
 const browser=await require('playwright').chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined})
 try{
  const errors=[]
  const p=await browser.newPage({viewport:{width:1200,height:690},hasTouch:true})
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
   let cb,ms=0
   window.requestAnimationFrame=f=>{cb=f}
   window.tick=(n=1)=>{while(n-->0)cb(ms+=50)}
   window.labels=[]
   const orig=CanvasRenderingContext2D.prototype.fillText
   CanvasRenderingContext2D.prototype.fillText=function(t,...rest){
    if(this.canvas.id==='game')labels.push(String(t))
    return orig.call(this,t,...rest)
   }
  })
  const tick=async(n=1)=>p.evaluate(n=>{labels.length=0;tick(n)},n)
  const key=async k=>{await p.keyboard.press(k);await tick()}
  const tap=async(x,y)=>{await p.touchscreen.tap(x,y);await tick(2)}
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('savanna-roam-v1')))
  const expectLabel=async(str)=>{
   const labels=await p.evaluate(()=>window.labels.slice(-55))
   assert.ok(labels.some(s=>s.includes(str)),str+' missing '+labels.join(','))
  }
  const url=require('node:url').pathToFileURL(gamePath).href
  await p.goto(url);await tick(4);await expectLabel('取景')
  await key('f');await tick(17);await expectLabel('母子同行')
  await p.mouse.move(598,288);await p.mouse.down();await p.mouse.move(502,289);await p.mouse.up()
  await tick(16);await key('f');await tick(6);await expectLabel('新物种')
  assert.ok((await state()).photos[0].score>=95)
  await tap(466,177);await expectLabel('真实影像')
  await p.waitForTimeout(140);await tick();await expectLabel('iNaturalist')
  await key('Escape');await tap(320,580)
  for(let i=0;i<3;i++)await tap(792,581)
  await expectLabel('家族印章')
  await tap(600,452);await tick()
  assert.equal(Object.keys((await state()).stamps).length,0)
  await tap(598,338);await tick()
  assert.equal(Object.keys((await state()).stamps).length,1)
  await p.reload();await tick(5);await expectLabel('1 / 5')
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(70);await tick(4)
  await tap(62,41);await expectLabel('草原地图');await tap(303,336);await expectLabel('追踪冠豪猪')
  await tap(158,650);await expectLabel('选择时段')
  await tap(190,455);await expectLabel('草原地图');await tap(201,705)
  let data=await state()
  assert.equal(data.hour,2);assert.equal(data.mission,4)
  await p.mouse.move(101,502);await p.mouse.down();await p.mouse.move(151,542)
  await tick(12);await p.mouse.up();await key('Escape')
  data=await state()
  assert.ok(data.x>800&&data.y>750)
  assert.deepEqual(errors,[])
  console.log('HTML passed desktop camera, touch controls, story, quiz, save/load and mobile map',data.x,data.y)
  await p.setViewportSize({width:1000,height:570});await p.waitForTimeout(50)
  // Only the test document exposes state. The packaged page has no debug interface.
  const code=html.replace('resize();requestAnimationFrame(loop)',`
   window.inspectField=()=>({run,s,p,view,stats,album,portrait,shown,areas,unit,cam,ax,ay,scale,land,sample:a=>{cameraOpen(a);return stats()}})
   resize();requestAnimationFrame(loop)`)
  assert.notEqual(code,html)
  const fs=require('node:fs'),path=require('node:path')
  const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'savanna-check-')),file=path.join(temp,'check.html')
  await p.evaluate(()=>localStorage.removeItem('savanna-roam-v1'))
  try{
   fs.writeFileSync(file,code)
   await p.goto(require('node:url').pathToFileURL(file).href)
  }finally{fs.unlinkSync(file);fs.rmdirSync(temp)}
  await tick()
  const visited=[]
  for(let j of [0,1,3,2,4]){
   await key('t');await key(['1','1','1','4','3'][j])
   await key('m');await key(String(j+1));await key('Enter')
   const route=await p.evaluate(j=>{
    let {p,run,s}=inspectField(),steps=0
    run.hush=true
    while(++steps<1200){
     const a=run.target()
     if(s.notes[j]===2&&run.near?.j===j)break
     if(!run.auto&&Math.hypot(a.x-p.x,(a.y-p.y)/.73)>22)run.goTo(a.x,a.y)
     run.update(.05,0,0)
    }
    run.auto=null
    return [s.notes[j],run.near?.j,steps,s.x,s.y]
   },j)
   assert.deepEqual(route.slice(0,2),[2,j])
   visited.push(route)
   await tick(4)
   if(process.env.SHOTS)await p.screenshot({path:__dirname+'/track'+j+'.png'})
   await key('f');await tick(17)
   assert.equal(await p.evaluate(()=>inspectField().view),'lens')
   if(process.env.SHOTS)await p.screenshot({path:__dirname+'/lens'+j+'.png'})
   await key('f');await tick(7)
   await p.waitForFunction(i=>window.inspectField().album[i]?.ready,sim.species[j],{polling:60,timeout:2500})
   await tick()
   assert.equal(await p.evaluate(()=>inspectField().shown.f.j),j)
   if(process.env.SHOTS)await p.screenshot({path:__dirname+'/card'+j+'.png'})
   await key('Escape')
  }
  await key('b');await expectLabel('5/5')
  assert.equal((await state()).won,true)
  assert.deepEqual((await state()).notes,[2,2,2,2,2]);assert.deepEqual(errors,[])
  console.log('Complete field run, photos decoded and five species collected',visited)
  const coverage=await p.evaluate(()=>{
   const result=[]
   for(let j=0;j<5;j++){
    const {run,s,p,land}=inspectField()
    run.change([0,0,0,3,2][j])
    run.track(j)
    let moments=0,acts=new Set()
    for(let k=0;k<2000;k++){
     let a=run.animals[j]
     // Hold the viewing distance fixed to check for reachable moments across the day.
     p.x=a.x-129;p.y=a.y;p.walk=false
     run.update(.05,0,0)
     if(k%5===0){
      const f=inspectField().sample(a)
      if(f.special)moments++
      if(f.inView)acts.add(f.act)
     }
    }
    result.push([j,moments,acts.size])
   }
   return result
  })
  console.log('Photographic opportunities by species',coverage)
  for(let [j,moments,acts] of coverage){
   assert.ok(moments>0,'No moment for species '+j)
   assert.equal(acts,2)
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
