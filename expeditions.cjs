// Run against the offline release, using a deterministic game clock.
const assert = require('node:assert/strict')
const path = require('node:path')
const url = require('node:url')
const { chromium } = require('playwright')
async function main() {
  const b = await chromium.launch({ channel:process.env.BROWSER_CHANNEL || undefined, headless:true })
  try {
    const p = await b.newPage({viewport:{width:1200,height:690},hasTouch:true})
    await p.context().setOffline(true)
    const errors = []
    p.on('pageerror', error => { console.error(error); errors.push(error) })
    await p.addInitScript(() => {
      if(sessionStorage.getItem('reset')){
        sessionStorage.removeItem('reset')
        localStorage.removeItem('wild-notes-v1')
      }
      if(sessionStorage.fixture){
        localStorage.setItem('wild-notes-v1',sessionStorage.fixture)
        sessionStorage.removeItem('fixture')
      }
      let ts=0, cb
      window.requestAnimationFrame = f => { cb=f }
      window.tick = (frames=1) => { for(let i=0;i<frames;i++) cb(ts+=50) }
    })
    const tick = n => p.evaluate(n=>tick(n),n)
    const tap = async(x,y) => {await p.touchscreen.tap(x,y); await tick()}
    const key = async name => {await p.keyboard.press(name); await tick()}
    const data = () => p.evaluate(()=>JSON.parse(localStorage.getItem('wild-notes-v1')))
    await p.goto(url.pathToFileURL(path.join(__dirname,'../荒野探险家.html')).href)
    await tick()

    const snap=async name=>{
      await p.waitForTimeout(45);await tick()
      if(process.env.SNAPSHOT)await p.screenshot({path:name+'.png'})
    }
    const fixture=async q=>{
      await p.evaluate(q=>{sessionStorage.fixture=JSON.stringify(q)},q)
      await p.reload();await tick()
    }
    await snap('map')
    await tap(192,370);await snap('peru')
    await tap(691,122);await tap(691,122)
    await p.mouse.move(332,312);await p.mouse.down();await p.mouse.move(359,351);await p.mouse.up()
    await tick();await snap('zoom')
    // Select a jaguar by its row, then a weather regime and time period.
    await tap(938,369);await tap(1034,562);await tap(840,563);await tap(956,621)
    let q=await data()
    assert.equal(q.zone,1);assert.equal(q.target,5)
    assert.equal(q.seasons[1].kind,1);assert.equal(q.hour,1)
    await snap('trail')
    for(let n of [16,19]){
      await p.keyboard.down('ArrowRight');await tick(n);await p.keyboard.up('ArrowRight')
      await tick(18);await snap('sign'+n)
    }
    assert.equal((await data()).hunt.step,2)
    await key('f');await tick(15);await snap('jaguar');await key('f')
    assert((await data()).surveys[5]);await key('Escape')
    await key('m');await tap(345,281);await tap(946,626)
    assert.equal((await data()).zone,2)
    await key('e');await snap('starterKit');await key('Escape')
    // A returning player with a legacy collection. The user profile is never accessed.
    q=await data()
    q.photos={};q.scenes={};q.dial=81.8;q.hour=1;q.t=2
    q.seasons[2]={kind:0,elapsed:54.8}
    for(const i of [0,1,2,3,4,6,7,8,9,11,12,13,14])q.photos[i*2]={t:1,h:0,f:false}
    await fixture(q)
    await tick(9);await key('e')
    q=await data()
    assert.equal(q.hour,3,'Automatic nightfall')
    assert.equal(q.seasons[2].kind,1,'Rain arrives')
    await snap('proKit')
    await tap(926,596);assert.equal((await data()).trap.i,6)
    await snap('night')
    await key('f');for(let j=0;j<12;j++)await key('w')
    await tick(14);await key('f')
    let best=(await data()).photos[12]
    assert(best.infrared&&best.w===69,'Night vision and telephoto lens')
    await key('Escape')
    await tick(469);await key('e');await snap('ready')
    assert((await data()).trap.shot.remote);await tap(586,596)
    assert(!(await data()).trap);await key('Escape')
    await key('v');await snap('museum')
    await tap(599,115);await snap('gallery')
    await tap(952,115);await snap('cases')
    await key('Escape')
    // Test all additional ecological encounters via the album shortcuts.
    for(let j=3;j<9;j++){
      await key('b');await tap(470,130)
      for(let k=0;k<Math.floor(j/3);k++)await tap(912,535)
      await tap([340,600,845][j%3],298)
      const left=(await data()).t%15
      await tick(Math.round(((5.2-left+15)%15)*20))
      await key('f');await key('s');await tick(14)
      await snap('event'+j);await key('f')
      assert((await data()).scenes[j],'Missing ecological moment '+j)
      await key('Escape')
    }
    await p.reload();await tick()
    assert.equal(Object.keys((await data()).scenes).length,6)
    await p.setViewportSize({width:390,height:844});await p.waitForTimeout(90)
    await key('m');await snap('mobileMap')
    await tap(164,207);await tap(197,743)
    assert.equal((await data()).zone,2)
    await key('v');await snap('mobileMuseum')
    assert.equal(errors.length,0)
    console.log('PASS: real map, pan, clues, weather, night, gear, remote camera, museum and all 6 new moments')
  }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
