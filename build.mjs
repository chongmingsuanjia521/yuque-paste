import {build} from 'esbuild'
import fs from 'node:fs'
const test=process.argv.includes('--test')
const result=await build({entryPoints:[test?'test.mjs':'app.mjs'],bundle:true,minify:true,write:false})
const page=fs.readFileSync('index.html','utf8').replace('/*bundle*/',()=>result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
fs.writeFileSync(test?'test.html':'yuque-paste.html',page)
const notices=['markdown-it','highlight.js','entities','linkify-it','mdurl','punycode.js','uc.micro'].map(name=>{
  const dir='node_modules/'+name+'/'
  const file=fs.readdirSync(dir).find(f=>f.startsWith('LICENSE'))
  return name+'\n'+fs.readFileSync(dir+file,'utf8')
})
if(!test) fs.appendFileSync('yuque-paste.html','\n<!--\n'+notices.join('\n').replaceAll('-->', '-- >')+'\n-->')
