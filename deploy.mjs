import { copyFileSync,lstatSync,mkdirSync,mkdtempSync,readdirSync,readFileSync,renameSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname,join } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

import {enableBoards} from './intelligent-ui/scripts/orca-boards.mjs'

const source=fileURLToPath(new URL('./intelligent-ui/',import.meta.url))
const legacy={
  'SKILL.md':'99a6eb9c131a4caa9a09825343b40cb00d6f4d8f750c41c5c5770d77067de26a',
  'agents/openai.yaml':'3364ee40796ae46d4c9ade90ebf2625b3645e21b7ae51e7988295aaa6411a963',
  'scripts/page.html':'d11e5a7933a810a2ba4d4d2f4e04c058cb7a2833fb927a3f3f9934d92773dbd9',
  'scripts/render.mjs':'f293f67c577bdd72cef649fcacda3bb5585c57e711e069fe2340f55a95166e13'
}
const guide="references/use-cases"
const intents=readdirSync(join(source,guide,"intents")).filter(f=>/^[a-z][a-z-]*\.md$/.test(f)).sort()
const checkup="references/workspace-checkup"
const checkupDocs=readdirSync(join(source,checkup)).filter(f=>/^(?:README|[a-z][a-z-]*)\.md$/.test(f)).sort()
export const files=[...Object.keys(legacy),
  guide+"/README.md",...intents.map(f=>guide+"/intents/"+f),
  ...checkupDocs.map(f=>checkup+"/"+f),
  ...readdirSync(join(source,'basic')).filter(f=>/^[a-z][a-z0-9-]{0,47}\.jsx$/.test(f)).sort().map(f=>'basic/'+f),
  'package.json','package-lock.json','references/jsx.md','references/jsx.en.md','references/reply.md',
  ...['compiler.mjs','export.mjs','runtime.mjs','expressions.mjs','plot.mjs','relations.mjs','library.mjs','theme.css'].map(f=>'engine/'+f),
  'scripts/mcp.mjs','scripts/mcp-app.mjs','scripts/chat-download.mjs','scripts/orca-boards.mjs','scripts/orca-preferences.mjs','engine/reply.mjs',...['acorn.cjs','jsx.cjs','xhtml.cjs','LICENSE-acorn','LICENSE-jsx'].map(f=>'vendor/'+f)]
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
// Fingerprints include the bundled parsers. Do not trust a version number alone.
export const releases={
  '4.9.1-rc.3':'30f1a34324c0065ea760c89a49b8cf7c238b3528a4fb604aaf68ab080e96ffc7',
  '4.9.1-rc.1':'70fb6c45055b8db425d38fc71cfd68900a35992c251f43f7650d06678f002bb7',
  '4.9.0':'cc9513fdff346667751ed87b324d6e325d56fa0c6aa5167c8626424c47dc626f',
  '4.9.0-rc.1':'76278df9a715ea441bf400bcbddf99829e29f655414c8b291c5264af17af9e0b',
  '4.8.2-rc.1':'ecc1c1832732e229389c1efd0bcc6aa3591a5f1eb031f4ee16a0517564cb3a3f',
  '4.8.1':'c54823bf5055ac27de590cf4da10a391b9c79221ce7838d605359d5d7effdbec',
  '4.8.1-rc.7':'0b2a34ffe6f17b4636b4f0337b7761a5b14a182d0e1b0cf35ada4ad775dcab5e',
  '4.8.1-rc.6':'1685fc084d1d16d86024cb882a8416acdd92db8f3736d3971900bac27b0538b9',
  '4.8.1-rc.5':'47daa2548a7bcd19beff8345fe206576c3419a325e5851a5bf26a8cd974cf619',
  '4.8.1-rc.4':'0caacd7b5a0b80e70b3976c5c7be00dedbb539e5ced1ade59fbc3323a6c921dc',
  '4.8.1-rc.3':'d67937e233f88374c445d970f789ae4264b4185276182f1ca0a114a9bfa52a5c',
  '4.8.1-rc.2':'35195431b3a4f20991f16760fb9d6f43d045942a1f44ee643f7522939e586753',
  '4.8.1-rc.1':'1eaff0f30f77e1a6d9dd17c39b32de588b83f20532fdcc7a1b4623acfab17f9f',
  '4.8.0':'599cfc4291efc8d65ebc0637fc666c47e6f35642cb9fb7d454f27de45ca29823',
  '4.8.0-rc.3':'b7a91ceb3b3f45fb0cdb60e8c5e918de26a49caed48e98518e728309d69f4cb0',
  '4.8.0-rc.2':'1339b0e603305978dba10e00e489b2007b9e54617924da76b72488e8fe47093a',
  '4.8.0-rc.1':'29bbf09c16e389e16ec9b945e8493f3439b6f9117f33227288df6846123c39b3',
  '4.6.1-local.58cab9d':'853eeebbd3b047eb065a733fe9e2a06118b6a392c17a3ca5dd6b66c8f0f82d65',
  '4.6.1':'2e21f658c3a8ec21d361117c3ca13376f8c99d4f2cf1c3da819273c613189999',
  '4.6.0':'88c8480c04e8da7242ff61ca980d6bcc7a86256fd7c2fd7e5642e7e813b57f97',
  '4.6.0-rc.2':'0968b333b5680d39cb02caf39fd9f7231936a5a03e4b2ccecd814db9fb3b247a',
  '4.6.0-rc.1':'3a20cac8620b2a73ba2d72604f4ad2e1ee18f70ea31b529d4903157bbbd82d8b',
  '4.5.2':'7992c525a717c4bfcfe54509306eddf786d87886f9e94b035852758c3e7c02ee',
  '4.5.2-rc.2':'937e50a71e9f9b4a4e57b1074100775cd6ae9019740f2a6ede67b5a38a668bf7',
  '4.5.2-rc.1':'b0322de360fb6987cc9bc0af7c0f1ff5304999f265a020f76cddb83068639349',
  '4.5.1':'cef2a3967064fc55bc652c458d476cf8431e45f81664619f9cc64ad1a638c9ac',
  '4.5.0':'fee0d23ff067759fb512c41dd2f41d0408e5300d79bff6047ce5c21823fc3739',
  '4.5.0-rc.3':'b2c77223798fb43cb9921a947aaf9f56b010c8d6c950b1c66891e9c4d95e33f4',
  '4.4.0':'b4d27e4d1bf600b1f7b919e540afba22d82fc29ce877751f5058221c7c5703a6',
  '4.3.2':'b5980ad08ffda3020e92d66387b000dfeba98f4500f023f472cfa006f954d83f',
  '4.3.1':'e9355b4d8860a22249108e891b267101920c8309fbe2c3e73ade64a84e0a767f',
  '4.3.0':'25b17d345a92274954fce2d1e7439c3f946309acfcdf42162fd3e50c8522a262',
  '4.2.4':'478985990af11a9236cd7b9ec53a915b086e091ef1fd623f8235fc6fedb41792',
  '4.2.3':'e3a1cb3d609f385393850559b2a6e21a452750378c4ca3108899fc60a6771027',
  '4.2.2':'584a719c87fdf250b993fcaf36889d351de0e39bfabf589dda706ed603ce1aa6',
  '4.2.1':'11a6ea072e99d9f4c82fda1a4915c5a682890fe30ecb999d7edc40a7e482441f',
  '4.2.0-panel':'d031a4945e22099a3c7a5c0f48e34e8a3ea9559771ef29e76baba969f8772fe2',
  '4.2.0':'bba10627caa249df0fed94278f3253119d82fb3b27566db80c168a119d21b846',
  '4.1.0-compose':'ef832f483cd98f45ad8f9d2b89c1d4ce564e65617b2b9b7d162ad64b190001a4',
  '4.1.0-library':'f26ad1d794e61ba8de39f0a14e0e29c5b02dbbe6587c191707749f912d1ee19e',
  '4.1.0-legend':'c32d8755e124ddad82bc6ffa435f26fe54a7f2cf9771ececc62aa5abbac840c0',
  '4.1.0':'64d5522e7b9fab3907fc6e3112abc17ed296f7bc6c1c6290b1218e00beb6169c',
  '4.0.1':'29fa86dc430cdfcaa55661f4d86def08a81e9ecf284d330f62873153da46c76b',
  '4.0':'f16e81d119490e022068e8ad03556edb4bb54016c3942f5de6dd52b8e0972ac6',
  '3.0':'355455d10b837b438bc4b664e1717ec4d33e15cfcd4ed56a0bf5ba57d41eaeac',
  '2.0':'4b9a3a0978855b6e4203e22fe359988b7f94155f33b8940e6c834b7a2763037d',
  '2.1':'e8a0ba6ee601031c375ee430b03b660427815d14a0d0bb22ec1edcae95b80324',
  '2.2':'8c84f5aa26163b7c82aeb019df0c370a66915916e1e3a6787f973beb3bb4d80a'
}
function version(manifest) {
  const hash=createHash('sha256').update(JSON.stringify(Object.entries(manifest).sort())).digest('hex')
  return Object.keys(releases).find(key=>releases[key]===hash)
}

function inventory(dir,prefix='',result={}) {
  assert(lstatSync(dir).isDirectory(),'Expected a directory, not a link: '+dir)
  for (const entry of readdirSync(dir,{withFileTypes:true})) {
    const file=join(dir,entry.name)
    if(entry.isDirectory()) inventory(file,prefix+entry.name+'/',result)
    else {
      assert(entry.isFile() && entry.name!=='__proto__','Refusing unexpected entry: '+file)
      result[prefix+entry.name]=hash(file)
    }
  }
  return result
}

export function deploy(home,action,{preserveBoards=false}={}) {
  const shared=join(home,'.agents','skills','intelligent-ui')
  const backups=join(home,'.agents','.orca-skill-backups')
  const release=Object.fromEntries(files.map(f=>[f,hash(join(source,f))]))
  const current=lstatSync(shared,{throwIfNoEntry:false}) ? inventory(shared) : null
  const from=current && version(current)
  const restore=action?.startsWith('--restore-') ? action.slice(10) : null
  if (restore!==null) assert(Object.hasOwn(releases,restore),'Unknown backup version')
  const rollback=action==='--rollback' || !!restore
  const backupVersion=rollback?restore:from
  const suffix=backupVersion?.split('.').length===2?'.0':''
  const saved=join(backups,backupVersion?'intelligent-ui-v'+backupVersion+suffix:'intelligent-ui-v1')
  let expected=rollback?legacy:release
  if (restore) {
    expected=inventory(saved)
    assert.equal(version(expected),restore,'Verify backup before restoring')
  }
  if(current) {
    const matches=manifest=>Object.keys(current).length===Object.keys(manifest).length &&
      Object.entries(manifest).every(([f,h])=>current[f]===h)
    if (matches(expected)) {
      if(!rollback&&!preserveBoards)enableBoards(home)
      return 'Kept'
    }
    assert(from || matches(legacy) || matches(release),'Different installed files. Original retained.')
    assert(rollback || action==='--upgrade','Earlier release detected. Run node install.mjs --upgrade')
  }
  if (rollback) assert.deepEqual(inventory(saved),expected,'Verify backup before restoring')
  mkdirSync(dirname(shared),{recursive:true})
  mkdirSync(backups,{recursive:true})
  const temp=mkdtempSync(join(backups,'intelligent-ui-'))
  const stage=join(temp,'next')
  for (const file of Object.keys(expected)) {
    const target=join(stage,file)
    mkdirSync(dirname(target),{recursive:true})
    copyFileSync(join(rollback?saved:source,file),target)
  }
  assert.deepEqual(inventory(stage),expected)
  if(current && !rollback) {
    if (!lstatSync(saved,{throwIfNoEntry:false})) {
      for(const f of Object.keys(current)) {
        mkdirSync(dirname(join(saved,f)),{recursive:true})
        copyFileSync(join(shared,f),join(saved,f))
      }
    }
    assert.deepEqual(inventory(saved),current)
  }
  const previous=join(temp,'previous')
  if(current) {
    assert.deepEqual(inventory(shared),current,'Concurrent change, installation cancelled')
    renameSync(shared,previous)
  }
  let installed=false
  try {
    renameSync(stage,shared)
    installed=true
    if(!rollback&&!preserveBoards)enableBoards(home)
  }
  catch(err) {
    if(installed)renameSync(shared,stage)
    if (current) renameSync(previous,shared)
    throw err
  }
  if(restore) return 'Restored V'+restore
  return rollback?'Restored V1':'Installed V4'
}
