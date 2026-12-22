import {exportTools} from '../intelligent-ui/engine/export.mjs'
import {files} from '../deploy.mjs'
import {aliases} from '../intelligent-ui/engine/library.mjs'
import {dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {client} from './client.mjs'
import {registerUpdates} from './updates.mjs'
import {compile} from '../intelligent-ui/engine/compiler.mjs'
import {arity,expression,evaluate} from '../intelligent-ui/engine/expressions.mjs'
import {mount} from '../intelligent-ui/engine/runtime.mjs'
import {drawPlot} from '../intelligent-ui/engine/plot.mjs'
import {drawRelation} from '../intelligent-ui/engine/relations.mjs'

const dest=new URL('../dist/dsh-intelligent-ui/',import.meta.url)
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8').replaceAll('\r\n','\n')
const write=(file,data)=>writeFileSync(new URL(file,dest),data)
const docs=read('../intelligent-ui/references/jsx.md')
const templates={}
const demos={}
const catalog=[]
for(const file of files.filter(f=>f.startsWith('basic/'))) {
  const source=read('../intelligent-ui/'+file)
  const id=file.slice(6,-4)
  const {ui,defaults}=compile(source)
  assert(Object.keys(defaults).length,file+' needs reusable parameters')
  templates[id]=source
  catalog.push('- '+ui.p.title+' '+JSON.stringify({use:id,params:defaults}))
}
for(const name of JSON.parse(read('../orca-plugin.json')).contributes.settings.find(s=>s.key==='sample').enum) {
  demos[name]=read('../examples/'+name+'.jsx')
  compile(demos[name])
}
const css=read('../intelligent-ui/engine/theme.css').replace('body{',':host{').replace('main,','section,').replace('@media(', '@container (')+`
  :host{display:block;width:100%;container-type:inline-size;--background:transparent;--foreground:var(--dsw-alias-label-primary,inherit);
    --muted-foreground:var(--dsw-alias-label-secondary,currentColor);
    --muted:color-mix(in srgb,currentColor 7%,transparent);--border:color-mix(in srgb,currentColor 24%,transparent)}
  button[aria-pressed=true]{background:#15645f;color:white;border-color:#15645f}
  section{width:min(100%,65% + 220px,960px);margin-inline:auto;padding:clamp(8px,1.5cqi,16px);
    gap:clamp(10px,1.2cqi,14px);font-size:clamp(14px,1.4cqi,16px)}
  section>h2{font-size:1.2em}
  section:has(>.iui-export[hidden])>h2{padding-inline-end:0}
  section:has(.flow,.network){max-width:840px}
  .flow,.network,figcaption{font-size:.9375em}
  figure:has(>svg,>.plane){width:min(100%,640px);margin-inline:auto}
`
// Bundle only the declarative compiler and the two vendored parsers. No Node APIs in chat.
const compiler=read('../intelligent-ui/engine/compiler.mjs')
const declarations=compiler.match(/const parser = [^]*?(?=export function compile\()/)?.[0]
assert(declarations)
const vendor=name=>`(function(module,require){const exports=module.exports;
${read('../intelligent-ui/vendor/'+name+'.cjs')}
return module.exports})({exports:{}},id=>modules[id])`
const manifest=JSON.parse(read('package.json'))
const bundle=`window.__ModuleLoader__.load({id:"dsh-intelligent-ui",factory:require=>{
const modules=Object.create(null)
const acorn=modules['./acorn.cjs']=${vendor('acorn')}
modules['./xhtml.cjs']=${vendor('xhtml')}
const jsx=${vendor('jsx')}
const arity=${JSON.stringify(arity)}
const templates=${JSON.stringify(templates)}
const basicSource=id=>Object.hasOwn(templates,id)?templates[id]:undefined
${declarations}
${expression}
${evaluate}
${compile.toString().replace('Buffer.byteLength(source)','new TextEncoder().encode(source).length')}
${exportTools}
${drawPlot}
${drawRelation}
${mount}
return (${client})(require('react'),compile,templates,${JSON.stringify(demos)},${JSON.stringify(aliases)},${JSON.stringify(css)},mount,evaluate,drawPlot,drawRelation,${registerUpdates},${JSON.stringify(manifest.version)})
}});`
mkdirSync(dest,{recursive:true})
for(const f of files.filter(f=>/^(basic|engine|vendor|references\/(?:use-cases|workspace-checkup))\//.test(f))) {
  mkdirSync(dirname(fileURLToPath(new URL(f,dest))),{recursive:true})
  write(f,read('../intelligent-ui/'+f))
}
delete manifest.private
write('package.json',JSON.stringify(manifest,null,2)+'\n')
for(const f of ['host.mjs','cordis.patch.yml','library.mjs']) write(f,read(f))
for(const f of ['LICENSE-acorn','LICENSE-jsx']) write(f,read('../intelligent-ui/vendor/'+f))
write('LICENSE',read('../LICENSE'))
const reference=docs.slice(docs.indexOf('- Diagram 中'),docs.indexOf('- 在用户允许'))+docs.slice(docs.indexOf('## 组合基础组件'))
write('SKILL.md',read('SKILL.md').replace('## 基础组件',()=>['## 基础组件','',...catalog].join('\n'))+'\n'+read('../intelligent-ui/references/jsx.en.md')+'\n'+reference.replace('跟随 Orca 主题','在同一图中保持一致').replace('，最终页面小于 512000 字节',''))
write('client.js',bundle)
