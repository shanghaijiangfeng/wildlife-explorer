// Build a separate offline HTML plus a WeChat game folder without changing the side-scroller.
const fs=require('node:fs'),path=require('node:path')
const dir=__dirname,root=path.dirname(dir),dest=path.join(dir,'wx')
const source=path.join(root,'minigame'),base=fs.existsSync(path.join(source,'art.js'))?source:dest
const read=(...parts)=>fs.readFileSync(path.join(...parts),'utf8')
const local=['terrain.js','simulation.js','game.js']
const shared=['art.js','nature.js','stories.js']
const pics=require(path.join(base,'portraits.js'))
const keep=[0,1,2,9,10]
fs.mkdirSync(path.join(dest,'photos'),{recursive:true})
if(base!==dest)for(let i of keep)fs.copyFileSync(path.join(base,pics[i].file),path.join(dest,pics[i].file))
const names=shared.concat('portraits.js',local),modules=[]
for(let name of names){
 let code=name==='portraits.js'?'const Portraits='+JSON.stringify(pics.map((p,i)=>keep.includes(i)?p:null))+"\nif(typeof module!=='undefined')module.exports=Portraits":read(shared.includes(name)?base:dir,name)
 fs.writeFileSync(path.join(dest,name),code)
 if(name==='portraits.js')code=code.replace(/"photos\/\d+\.jpg"/g,ref=>'"data:image/jpeg;base64,'+fs.readFileSync(path.join(base,JSON.parse(ref))).toString('base64')+'"')
 modules.push('<script>\n'+code+'\n</script>')
}
fs.writeFileSync(path.join(dest,'game.json'),JSON.stringify({deviceOrientation:'landscape',showStatusBar:false}))
fs.writeFileSync(path.join(root,'荒野探险家·斜俯视草原.html'),read(dir,'index.html').replace('<!-- bundle -->',()=>modules.join('\n')))
