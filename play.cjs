// Run against the offline release, using a deterministic game clock.
const assert = require('node:assert/strict')
const path = require('node:path')
const url = require('node:url')
const { chromium } = require('playwright')
async function main() {
  const b = await chromium.launch({ channel:process.env.BROWSER_CHANNEL || undefined, headless:true })
  try {
    const p = await b.newPage({viewport:{width:1200,height:690},hasTouch:true})
    const errors = []
    p.on('pageerror', error => { console.error(error); errors.push(error) })
    await p.addInitScript(() => {
      if(sessionStorage.getItem('reset')){
        sessionStorage.removeItem('reset')
        localStorage.removeItem('wild-notes-v1')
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
    if(process.env.SNAPSHOT)await p.screenshot({path:'open.png'})
    // Use a real two-touch sequence. Let each game frame advance by 50 ms.
    const session=await p.context().newCDPSession(p)
    const touch=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
    const finger=(id,x,y)=>({id,x,y})
    const stopAndRead=async()=>{
      await key('Escape')
      const pos=(await data()).positions[0]
      await key('Escape')
      return pos
    }
    const fresh=async()=>{
      await p.evaluate(()=>sessionStorage.setItem('reset','1'))
      await p.reload(); await tick();await key('Enter')
    }
    const track=async i=>{
      await tap(940,625)
      assert.equal((await data()).target,i)
      for(let [step,frames] of [[1,16],[2,19]]){
        await p.keyboard.down('ArrowRight');await tick(frames);await p.keyboard.up('ArrowRight')
        await tick(18)
        assert.equal((await data()).hunt.step,step,'track animal '+i)
      }
    }
    const a=finger(1,260,470)
    await touch('touchStart',a)
    await touch('touchMove',finger(1,263,466));await tick(7)
    await touch('touchEnd')
    assert.equal(await stopAndRead(),216,'Finger jitter should not move the ranger')
    await touch('touchStart',a)
    await touch('touchMove',finger(1,283,470));await tick(10)
    await touch('touchCancel')
    await tick(15)
    const slow=await stopAndRead()
    assert(slow>218 && slow<240,'Small drag should walk slowly and stop on cancel')
    await p.mouse.move(700,330);await p.mouse.down()
    await p.mouse.move(890,330);await tick(10)
    await p.mouse.move(780,330);await tick(22)
    await p.mouse.up();await tick(10)
    assert((await stopAndRead())<slow-24,'Drag reversal should turn around')
    await fresh()
    const move=finger(1,215,596),jump=finger(2,1030,625)
    await touch('touchStart',finger(1,135,595))
    await touch('touchMove',move);await tick(52)
    await touch('touchStart',move,jump);await tick(2)
    await touch('touchEnd',jump);await tick(12)
    await touch('touchEnd')
    await tap(600,372)
    assert((await data()).notes[0],'A second finger can jump without stopping movement')
    await fresh()
    await touch('touchStart',finger(1,200,310))
    await touch('touchMove',finger(1,300,310));await tick(5)
    await touch('touchStart',finger(1,300,310),finger(2,1120,625));await tick(4)
    await touch('touchEnd')
    assert.equal(Object.keys((await data()).photos).length,0,'Open viewfinder before recording')
    await tap(740,635)
    assert.equal(Object.keys((await data()).photos).length,1,'Photograph while moving')
    await fresh()
    console.log('PASS: drag, jitter, cancel, reverse, multitouch jump and camera')
    await tap(1120,626); await tick(13); await tap(740,635);await tick(5); await tap(1015,174)
    await tap(600,538); await tap(800,565)
    const answers = [1,0,0,1,0,1]
    const cardX = [348,601,865]
    for(let i=0;i<6;i++){
      if(i && i%2===0){await key('m');await key(''+(1+i/2));await key('Enter')}
      await p.keyboard.down('ArrowRight')
      await tick(i%2===0?52:62)
      await p.keyboard.down('Space');await tick(14)
      await p.keyboard.up('Space');await p.keyboard.up('ArrowRight')
      await tap(cardX[answers[i]],372)
      assert((await data()).notes[i], 'Missing field note '+i)
      await tap(818,539)
    }
    for(let r=0;r<3;r++){
      await key('m'); await key(''+(1+r));await key('Enter')
      for(let j=0;j<3;j++){
        let i=r*3+j
        await key('b');await tap(cardX[j],320)
        if(i===0){
          await tap(486,320)
          await tick(3)
          if((await data()).positions[0]>350)throw Error('Guide navigation failed')
        }else await track(i)
        for(let z=0;z<8;z++){
          const q=(await data()).photos
          if(q[2*i]&&q[2*i+1])break
          await tick(38)
          await key('f')
          await tick(12)
          await key('f')
          await key('Escape')
        }
        const q=(await data()).photos
        assert(q[2*i]&&q[2*i+1],'Missing behaviour for '+i)
      }
      await key('c')
      await tap(610,[420,485,420][r]);assert(!(await data()).restore[r])
      await tap(610,[485,420,485][r]);assert((await data()).restore[r])
      await tap(610,520);await key('f');await tick(12);await key('f');await key('Escape')
      assert((await data()).revisit[r])
    }
    await p.reload();await tick();await key('b')
    const q=await data()
    assert.equal(Object.keys(q.notes).length,6)
    assert.equal(Object.keys(q.photos).length,18)
    assert(q.restore.every(Boolean)&&q.revisit.every(Boolean))
    // This save contains all nine original species and no family seals.
    await key('Escape')
    const volumeAt=async n=>{
      await key('g')
      await tap(301+197*(n%4),248+165*Math.floor(n/4))
    }
    for(const [n,id,hour] of [[0,11,1],[1,9,2],[3,13,2],[4,12,0],[5,10,1],[6,14,0]]){
      await volumeAt(n)
      await tap(314,323)
      await track(id)
      assert.equal((await data()).hour,hour)
      if((await data()).hour!==hour){
        await tick(32)
        assert(!(await data()).photos[id*2])
        await tap(600,629)
        assert.equal((await data()).hour,hour)
      }
      await tick(31)
      if(process.env.SNAPSHOT)await p.screenshot({path:'rare'+id+'.png'})
      await key('f');await tick(12);await key('f')
      let seen=(await data()).photos
      assert(seen[id*2]||seen[id*2+1],'Hidden species '+id)
      await key('Escape')
      await tick(85);await key('f');await tick(12);await key('f')
      seen=(await data()).photos
      assert(seen[id*2]&&seen[id*2+1],'Both behaviours for '+id)
      await key('Escape')
    }
    const solutions=[0,1,1,0,1,0,1]
    for(let n=0;n<7;n++){
      await volumeAt(n)
      await tap(877,199)
      await tap(678,362+(1-solutions[n])*55)
      assert(!(await data()).seals[n])
      await tap(678,362+solutions[n]*55)
      assert((await data()).seals[n],'Story '+n)
      await key('Escape');await key('Escape')
    }
    await p.reload();await tick();await key('g')
    const finalSave=await data()
    assert.equal(Object.keys(finalSave.photos).length,30)
    assert.equal(Object.keys(finalSave.seals).length,7)
    assert.equal(Object.keys(finalSave.surveys).length,14)
    if(process.env.SNAPSHOT)await p.screenshot({path:'collection.png'})
    console.log('PASS: 15 species, 30 behaviours, 7 family seals with reload')
    assert.equal(errors.length,0)
    console.log('PASS: 6 research notes, 18 behaviours, 3 restorations, 3 visits, save and reload')
  } finally { await b.close() }
}
main().catch(e=>{console.error(e);process.exitCode=1})
