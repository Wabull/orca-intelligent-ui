import {exportTools} from '../intelligent-ui/engine/export.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {mount} from '../intelligent-ui/engine/runtime.mjs'
import {drawRelation} from '../intelligent-ui/engine/relations.mjs'
import {drawPlot} from '../intelligent-ui/engine/plot.mjs'
import {evaluate} from '../intelligent-ui/engine/expressions.mjs'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const html=read('layout.html').replace('/*theme*/',()=>read('../intelligent-ui/engine/theme.css'))
  .replace('/*engine*/',()=>[exportTools,mount,drawRelation,drawPlot,evaluate].join('\n'))
writeFileSync(new URL('panel.html',import.meta.url),html)
