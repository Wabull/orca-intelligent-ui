import {copyFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {files} from '../deploy.mjs'
import {keywords} from '../intelligent-ui/engine/library.mjs'
import {html} from './widget.mjs'

const dest=new URL('../dist/antigravity-intelligent-ui/',import.meta.url)
function copy(source,target=source){
  const file=fileURLToPath(new URL(target,dest))
  mkdirSync(dirname(file),{recursive:true})
  copyFileSync(new URL(source,import.meta.url),file)
}
for(const file of ['plugin.json','mcp_config.json','server.mjs','README.md','skills/inline-figures/SKILL.md'])copy(file)
for(const file of ['LICENSE','assets/icon.png'])copy('../'+file,file)
for(const file of files){
  if(/^(basic|vendor)\//.test(file) || /^engine\/(compiler|expressions|plot|relations|runtime|export)\.mjs$/.test(file))
    copy('../intelligent-ui/'+file,file)
}
for(const file of ['jsx.md','jsx.en.md'])copy('../intelligent-ui/references/'+file,'skills/inline-figures/'+file)
for(const file of files.filter(f=>f.startsWith('references/workspace-checkup/')))
  copy('../intelligent-ui/'+file,'skills/inline-figures/'+file.slice('references/'.length))
writeFileSync(new URL('keywords.json',dest),JSON.stringify(keywords,null,2)+'\n')
writeFileSync(new URL('figure.html',dest),html)
