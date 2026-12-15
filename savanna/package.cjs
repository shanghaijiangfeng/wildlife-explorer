const fs=require('node:fs'),path=require('node:path'),run=require('node:child_process').execFileSync,assert=require('node:assert/strict')
const here=path.dirname(__dirname),archive='Savanna-Explorer.zip',html='荒野探险家·斜俯视草原.html'
const files=['README.md','资料来源.md','index.html','game.js','simulation.js','terrain.js','project.config.json','test.cjs','build.cjs','package.cjs','start.png','detail.png','small.png','map.png','wx']
process.chdir(here)
run('tar',['-a','-cf',archive,html,...files.map(f=>'savanna/'+f)])
const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'savanna-archive-'))
try{
 run('tar',['-xf',archive,'-C',temp])
 const names=fs.readdirSync(temp,{recursive:true}).filter(file=>fs.statSync(path.join(temp,file)).isFile())
 for(let file of names)assert.ok(fs.readFileSync(file).equals(fs.readFileSync(path.join(temp,file))),file)
 run(process.execPath,['savanna/build.cjs'],{cwd:temp})
 assert.ok(fs.readFileSync(html).equals(fs.readFileSync(path.join(temp,html))))
 run(process.execPath,['savanna/test.cjs'],{cwd:temp})
 console.log('Archive roundtrip verified, including standalone rebuild:',names.length,fs.statSync(archive).size)
}finally{
 const contents=fs.readdirSync(temp,{recursive:true}).sort((a,b)=>b.length-a.length)
 for(const rel of contents){
  const file=path.resolve(temp,rel)
  if(!file.startsWith(temp+path.sep))throw Error('invalid path')
  if(fs.lstatSync(file).isDirectory())fs.rmdirSync(file);else fs.unlinkSync(file)
 }
 fs.rmdirSync(temp)
}
