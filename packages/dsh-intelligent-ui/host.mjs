import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dirname} from 'node:path'

export const inject=['systemPrompt']
export function apply(ctx) {
  const path=fileURLToPath(new URL('./SKILL.md',import.meta.url))
  const content=readFileSync(path,'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/,'')
  const skill={
    name:'dsh-intelligent-ui',provider:'dsh-intelligent-ui',source:'bundled',
    description:'DeepSeek Harness 原生交互图解、参数、曲线、滑窗、连线和占比。Intelligent UI inline diagrams.',
    invocation:{modelInvocable:true,userInvocable:true},path,resourceBase:{kind:'directory',path:dirname(path)}
  }
  ctx.systemPrompt.section({
    name:'intelligent-ui:fence',order:ctx.systemPrompt.getSectionOrder('STRUCTURED_OUTPUT'),
    text:content.split('## ')[0].trim()
  })
  ctx.inject(['skills'],scope=>scope.skills.registerProvider(()=>({
    name:skill.provider,
    list:async()=>[{...skill,rank:600,locator:path}],
    get:async()=>({...skill,content:content.replaceAll('{{library}}',()=>fileURLToPath(new URL('./library.mjs',import.meta.url)))})
  })))
}
