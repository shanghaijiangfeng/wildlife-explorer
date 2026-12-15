// Photography, optional grassland scenes, and offline field guide checks.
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
      if(sessionStorage.getItem('legacy')){
        localStorage.setItem('wild-notes-v1',sessionStorage.getItem('legacy'))
        sessionStorage.removeItem('legacy')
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
    await tick();await key("Enter")

    const snap=async name=>{
      if(process.env.SNAPSHOT)await p.screenshot({path:name+'.png'})
    }
    const fresh=async()=>{
      await p.evaluate(()=>sessionStorage.setItem('reset','1'))
      await p.reload();await tick();await key("Enter")
    }
    const walk=async n=>{
      await p.keyboard.down('ArrowRight');await tick(n);await p.keyboard.up('ArrowRight')
    }
    // Noisy approach and a quiet approach from the same starting spot.
    await walk(21);await snap('alarm');await key('f');await tick(12);await key('f')
    let first=(await data()).photos[0]
    assert(first&&first.values[4]===0&&first.actors[0].flee,'Player must be able to frighten a zebra')
    await fresh()
    await key('s');await walk(52);await key('f');await tick(12);await key('f')
    assert.equal((await data()).photos[0].values[4],15)
    await fresh()
    await key('f')
    await p.mouse.move(484,340);await p.mouse.down();await p.mouse.move(415,328);await p.mouse.up()
    await key('w');await tick(14);await key('f')
    first=(await data()).photos[0]
    assert(first.w===183&&first.l>289&&first.values.length===5,'Zoom, drag, shutter')
    await key('Escape');await key('f');await key('r');await tick(14);await key('f')
    const best=(await data()).photos[0]
    assert(best.score>=first.score)
    await key('Escape');await key('f');await key('f')
    assert.deepEqual((await data()).photos[0],best,'A rushed shot must not replace a stronger one')
    await key('Escape');await key('f')
    await tick(85);await key('r');await tick(12);await snap('drinking');await key('f')
    assert((await data()).scenes[0],'Drinking at the shallows')
    await key('Escape');await key('f')
    await key('s')
    await p.keyboard.down('ArrowRight');await tick(11);await p.keyboard.up('ArrowRight')
    const until=async second=>{await tick(Math.max(0,Math.round((second-(await data()).t)*20)-12))}
    // Time since entering the lens is not saved until the next autosave.
    await until(13.65)
    await snap('lion');await key('f')
    assert((await data()).scenes[1],'Lion and zebras together')
    await key('Escape');await key('b');await tap(486,134);await tap(824,283)
    await snap('steps')
    await p.keyboard.down('ArrowRight')
    for(let i=0;i<3;i++){await key('Space');await tick(11)}
    await p.keyboard.up('ArrowRight')
    await tick(8);await snap('summit')
    assert((await data()).ridge,'Three jumps to the lookout')
    await tap(601,628);await tick(33);await snap('hyrax');await key('f');await tick(14);await snap('hyraxcam')
    await key('f')
    assert((await data()).scenes[2],'Hyrax family at dawn')
    await p.reload();await tick()
    assert.equal(Object.keys((await data()).scenes).length,3)
    await key('b');await tap(486,134);await snap('album')
    await tap(608,315);await snap('archive')
    const paths=await p.evaluate(async()=>{
      const species=Nature.animals.concat(WildStories.extra)
      return await Promise.all(Portraits.map(async(row,i)=>{
        if(!row.file.startsWith('data:image/jpeg;base64,'))throw Error('External reference '+i)
        let img=new Image();img.src=row.file;await img.decode()
        if(img.width<300||img.height<220||!row.by||!row.lic||!row.url||!row.license)throw Error(species[i][0])
        return row.url
      }))
    })
    assert.equal(new Set(paths).size,15)
    await fresh()
    await p.setViewportSize({width:390,height:844})
    await p.waitForTimeout(100);await tick()
    await tap(329,787);await tick(13);await tap(298,586);await tick(6)
    assert.equal(Object.keys((await data()).photos).length,1)
    await tap(268,235);await p.waitForTimeout(100);await tick()
    await snap('portrait-real')
    await key('Escape');await key('Escape');await key('b');await tap(105,311)
    await snap('portrait-detail')
    // Preserve the original v1 format. Opening a legacy entry must not mutate its photo.
    const legacy={t:2,h:0,f:false}
    await p.evaluate(shot=>{
      let q=JSON.parse(localStorage.getItem('wild-notes-v1'))
      q.photos={0:shot}
      delete q.scenes
      sessionStorage.setItem('legacy',JSON.stringify(q))
    },legacy)
    await p.reload();await tick();await key('b');await tap(98,310)
    await p.waitForTimeout(80);await tick();await tap(278,230)
    await p.waitForTimeout(80);await tick()
    assert.deepEqual((await data()).photos[0],legacy)
    assert.equal(errors.length,0)
    console.log('PASS: alertness, stealth, framing, scoring, best photo, 3 special scenes, 15 offline images, portrait controls')
  }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
