import {exportTools} from './export.mjs'
import acorn from '../vendor/acorn.cjs'
import jsx from '../vendor/jsx.cjs'
import { readFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { arity, expression, evaluate } from './expressions.mjs'
import { mount } from './runtime.mjs'
import { drawPlot } from './plot.mjs'
import { drawRelation } from './relations.mjs'

const basicSource=id=>readFileSync(new URL('../basic/'+id+'.jsx',import.meta.url),'utf8')
const parser = acorn.Parser.extend(jsx())
const textTags=['Text','Heading','Note','Badge']
const icons=['desktop','terminal','server','cloud','phone','message','memory','check','clock','layers']
const tags = {
  TaskTracker:'scope updated items bots mode pageSize total search labels footnote',
  Checklist:'label items checked',Tabs:'label options panels initial',Comparison:'label columns rows delta',
  Graph:'label nodes edges active',Sequence:'label nodes edges active',Table:'label columns rows active filter',
  Toggle:'bind label',Bar:'label points color stack when',Area:'label points y color when',
  Plane:'bindX bindY label color',Use:'',Row:'',Stack:'',Heading:'',Note:'',Badge:'color',Divider:'',Icon:'name color',Image:'src label',
  Stars:'label value color',Steps:'done',Network:'layout label',Layer:'',Node:'label detail note color',
  Matrix:'label pattern layers',
  UI:'title source', State:'name initial', Let:'name value', Grid:'', Box:'', Fold:'label', Show:'when',
  Text:'', Math:'', Term:'', Sup:'', Frac:'', Metric:'label value unit color',
  Slider:'bind label min max step unit play ticks', Choice:'bind label options', Button:'bind value label', Reset:'label',
  Band:'label value max start bind cells unit color percent inline slim rating fraction', Flow:'from to via steps active color',
  Legend:'', Key:'label mark color opacity',
  Plot:'xMin xMax yMin yMax xLabel yLabel logY bind', Curve:'label y color when', Series:'label points color when',
  Diagram:'width height label bindX bindY', Line:'x1 y1 x2 y2 color opacity stroke', Dot:'x y r color opacity anchor',
  Rect:'x y width height color opacity anchor', Label:'x y text color opacity size',Trace:'x y color opacity stroke',
  Arc:'from to rise color opacity stroke'
}
const shapes = ['Line','Dot','Rect','Label','Trace','Arc']
const leaves = ['TaskTracker','Checklist','Comparison','Graph','Sequence','Table','Toggle','Area','Bar','Plane','Divider','Icon','Image','Stars','Node','Matrix','Slider','Choice','Button','Reset','Metric','Band','Flow','Key',...shapes,'Curve','Series','State','Let']
const special = {Area:['Plot'],Bar:['Plot'],Layer:['Network'],Node:['Network','Layer'],State:['UI'],Let:['UI'],Curve:['Plot'],Series:['Plot'],Term:['Frac','Sup'],Key:['Legend']}
const mathTags = ['Math','Term','Sup','Frac']
const required = {
  TaskTracker:'scope updated items',
  Checklist:'label items',Tabs:'label options',Comparison:'label columns rows',
  Graph:'nodes edges label',Sequence:'nodes edges label',Table:'label columns rows',Toggle:'bind label',Bar:'label points',Area:'label',
  Plane:'bindX bindY label',Image:'src label',Icon:'name',Stars:'label value',Network:'layout label',Node:'label',Matrix:'label pattern',
  UI:'title', State:'name initial',Let:'name value',Show:'when',Fold:'label',Metric:'label value',
  Band:'label value max',Key:'label',
  Slider:'label bind min max', Choice:'bind label options',Button:'bind value label',
  Plot:'xMin xMax yMin yMax',Curve:'label y',Series:'label points',Diagram:'width height label',
  Line:'x1 y1 x2 y2', Dot:'x y r', Rect:'x y width height',Label:'x y text', Trace:'x y', Arc:'from to rise'
}

export function compile(source,params={},embedded=false,localize,inputs={},trackerPreferences) {
  if (Buffer.byteLength(source)>128*1024) throw Error('JSX exceeds 128 KiB')
  const program = parser.parse(source,{ecmaVersion:2022,locations:true})
  const root = program.body[0]?.expression
  if (program.body.length!==1 || root?.openingElement?.name.name!=='UI') throw Error('Expected one <UI> root')
  localize?.(root)
  const initial = {pi:Math.PI,e:Math.E}
  const names = new Set(Object.keys(initial))
  const derived = []
  const controls = Object.create(null)
  const bindings = []
  if (!params || typeof params!=='object' || Array.isArray(params)) throw Error('Expected a parameter object')
  const defaults=Object.create(null), values=Object.create(null)
  const budget = {left:4096,values}
  let count = 0, points = 0, uses=0
  // Keep general Param strings capped at 512 chars; allow larger bounded strings
  // only when a Param feeds TaskTracker.items or TaskTracker.bots exclusively.
  const paramUses=new Map()
  const markUse=(id,slot)=>{
    let set=paramUses.get(id)
    if(!set){set=new Set();paramUses.set(id,set)}
    set.add(slot)
  }
  const walkExpr=ast=>{
    if(!ast||typeof ast!=='object')return
    if(ast.type==='Identifier')markUse(ast.name,'other')
    else for(const [k,v] of Object.entries(ast)){
      if(k==='loc'||k==='start'||k==='end')continue
      if(Array.isArray(v))for(const item of v)walkExpr(item)
      else if(v&&typeof v==='object')walkExpr(v)
    }
  }
  const scanNode=(el,isRoot=false)=>{
    if(!el||el.type!=='JSXElement')return
    const tag=el.openingElement?.name?.name
    if(!isRoot && tag==='Param')return
    for(const attr of el.openingElement?.attributes??[]){
      const key=attr.name?.name
      const exprAst=attr.value?.expression
      if(tag==='TaskTracker' && (key==='items'||key==='bots') && exprAst?.type==='Identifier'){
        markUse(exprAst.name,'TaskTracker.'+key)
      }else if(exprAst){
        walkExpr(exprAst)
      }
    }
    for(const child of el.children??[]){
      if(child.type==='JSXElement')scanNode(child,false)
      else if(child.type==='JSXExpressionContainer')walkExpr(child.expression)
    }
  }
  scanNode(root,true)
  const paramLimit=key=>{
    const set=paramUses.get(key)
    if(set?.size===1 && set.has('TaskTracker.items'))return 36864
    if(set?.size===1 && set.has('TaskTracker.bots'))return 4096
    return 512
  }
  // Resolve template inputs as literal data, never by rewriting source text.
  for (const el of root.children) {
    if(el.openingElement?.name.name!=='Param') continue
    const attrs=el.openingElement.attributes
    const key=attrs.find(a=>a.name?.name==='name')?.value?.value
    const v=attrs.find(a=>a.name?.name==='value')?.value
    if (!el.openingElement.selfClosing || attrs.length!==2 || typeof key!=='string' ||
        !/^[A-Za-z][A-Za-z0-9_]{0,39}$/.test(key) || names.has(key) || ['x','i'].includes(key) ||
        key in arity || !v || Object.keys(defaults).length>=24) throw Error('Invalid or duplicate Param')
    const sample=evaluate(expression(v.expression??v,new Set(),{left:32}),{})
    const value=Object.hasOwn(params,key)?params[key]:sample
    const limit=paramLimit(key)
    if (typeof value!==typeof sample || ![sample,value].every(n=>typeof n==='string'?
      n.trim() && n.length<=limit : Number.isFinite(n) && Math.abs(n)<=1e100)) throw Error('Invalid parameter '+key)
    names.add(key)
    defaults[key]=sample
    if(Object.hasOwn(inputs,key)){
      if(typeof sample!=='number')throw Error('Dynamic Use requires a numeric parameter: '+key)
      initial[key]=sample
    }else values[key]=value
  }
  for(const key of Object.keys(params)) if(!Object.hasOwn(defaults,key)) throw Error('Unknown parameter '+key)

  for(const key of Object.keys(inputs)) if(!Object.hasOwn(defaults,key)) throw Error('Unknown dynamic parameter '+key)
  function node(el,parent,depth) {
    const tag = el.openingElement?.name.name
    const fail = message => { throw Error('Line '+el.loc.start.line+' <'+tag+'> '+message) }
    count+=['Trace','Curve','Area'].includes(tag)?16:1
    if (count>400 || depth>16) fail('UI too complex')
    if (!Object.hasOwn(tags,tag) || (tag==='UI' && parent)) fail('Unsupported component. Allowed: '+Object.keys(tags).join(', '))
    if (Object.hasOwn(special,tag) && !special[tag].includes(parent)) fail('Invalid parent. Allowed parents: '+special[tag].join(', '))
    if (shapes.includes(tag) !== (parent==='Diagram')) fail('Use drawing elements inside Diagram. Allowed children: '+shapes.join(', '))
    if (parent==='Plot' && !['Curve','Series','Bar','Area'].includes(tag)) fail('Expected Curve, Series, Bar or Area')
    if (parent==='Legend' && tag!=='Key') fail('Expected Key')
    if (parent==='Layer' && tag!=='Node') fail('Expected Node')
    if (parent==='Network' && !['Layer','Node'].includes(tag)) fail('Expected Layer or Node')
    if (mathTags.includes(parent) && !['Term','Sup','Frac'].includes(tag)) fail('Invalid math element')
    if (['Sup','Frac'].includes(tag) && !mathTags.includes(parent)) fail('Expected Math parent')
    const p = Object.create(null)
    if (tag==='Use') {
      if(embedded || !el.openingElement.selfClosing || ++uses>16) fail('Use up to 16 direct basic references')
      const links=Object.create(null)
      const dynamic=t=>Array.isArray(t) && (t[0]==='get' || t.some(dynamic))
      for(const attr of el.openingElement.attributes) {
        const key=attr.name?.name
        if(!key || Object.hasOwn(p,key) || Object.hasOwn(links,key) || !attr.value) fail('Invalid component input')
        const tree=expression(attr.value.expression??attr.value,names,budget)
        if(dynamic(tree))links[key]=tree
        else p[key]=evaluate(tree,{})
      }
      const {id,...args}=p
      if(typeof id!=='string'||/^(con|prn|aux|nul|com\d|lpt\d)$/.test(id)||!/^[a-z][a-z0-9-]{0,47}$/.test(id)) fail('Invalid basic id')
      let template
      try { template=basicSource(id) } catch { fail('Unknown basic component') }
      if(typeof template!=='string') fail('Unknown basic component')
      const page=compile(template,args,true,localize,links,trackerPreferences)
      return {tag,page,links}
    }
    const allowed = tags[tag].split(' ')
    const expr = (ast,curve=false) => {
      try { return expression(ast,curve?new Set([...names,'x']):names,budget) }
      catch (err) { fail(err.message) }
    }
    for (const attr of el.openingElement.attributes) {
      const key = attr.name?.name
      if (!allowed.includes(key) || Object.hasOwn(p,key)) fail('Unexpected or duplicate attribute '+key+'. Allowed attributes: '+(tags[tag]||'(none)'))
      const ast = attr.value?.expression ?? attr.value
      if (key==='anchor' || (tag==='Arc' && (key==='from' || key==='to'))) {
        if (!ast) fail('Missing '+key)
        const id=evaluate(expression(ast,new Set(),budget),{})
        if (!(Number.isSafeInteger(id) || (typeof id==='string' && id.trim() && id.length<=64))) fail('Invalid anchor')
        p[key]=String(id)
      } else if (key==='points') {
        if (ast?.type!=='ArrayExpression' || ast.elements.length<2 || (points+=ast.elements.length)>2500) fail('Expected 2–2500 data pairs')
        p.points = ast.elements.map(pair=>{
          if (pair?.type!=='ArrayExpression' || pair.elements.length!==2) fail('Expected [x,y]')
          return pair.elements.map(n=>{
            if(!n) fail('Missing value')
            const value = evaluate(expression(n,new Set(),budget),{})
            if (!Number.isFinite(value)) fail('Non-finite point')
            return value
          })
        })
      } else if (['scope','updated','bots','mode','labels','footnote','items','checked','panels','nodes','edges','columns','rows','pattern','src','layout','note','detail','rating','title','source','name','bind','bindX','bindY','label','unit','options','xLabel','yLabel','from','to','via','steps','mark'].includes(key)) {
        const text=ast?.type==='Literal'?ast.value:ast?.type==='Identifier' && values[ast.name]
        if (typeof text!=='string' || !text.trim()) fail('Expected text for '+key)
        p[key] = text
      } else if (['search','delta','stack','filter','inline','slim','fraction','ticks','play','logY','percent'].includes(key)) {
        if (ast) fail('Use bare '+key)
        p[key] = true
      } else {
        if (!ast) fail('Missing '+key)
        if (tag==='Key' || ['pageSize','total','layers','min','max','step','initial','xMin','xMax','yMin','yMax','cells'].includes(key) ||
            (tag==='Diagram' && ['width','height'].includes(key))) {
          const num = evaluate(expression(ast,new Set(),budget),{})
          if (!Number.isFinite(num) || Math.abs(num)>1e100) fail('Invalid constant '+key+'. Use a literal or static Param, not State.')
          p[key] = num
        } else {
          const tree = expr(ast,(['Curve','Area'].includes(tag) && key==='y') || (tag==='Trace' && ['x','y'].includes(key)))
          if (typeof tree==='string' && !['text','value'].includes(key)) fail('Use a numeric expression for '+key)
          p[key] = tree
        }
      }
    }
    for (const key of required[tag]?.split(' ') ?? []) if (!Object.hasOwn(p,key)) fail('Missing '+key)
    if(tag==='Area' && (p.points!==undefined)===(p.y!==undefined))fail('Provide either points or y for Area')
    if(tag==='TaskTracker'){
      const parseRecords=(text,rowSep)=>{
        const rows=[]; let row=[],cur='',esc=false
        for(const ch of text){
          if(esc){
            cur+=(ch==='\\'||ch==='|'||(rowSep&&ch===rowSep))?ch:'\\'+ch
            esc=false
          }else if(ch==='\\'){
            esc=true
          }else if(ch==='|'){
            row.push(cur);cur=''
          }else if(rowSep&&ch===rowSep){
            row.push(cur);rows.push(row);row=[];cur=''
          }else{
            cur+=ch
          }
        }
        if(esc)cur+='\\'
        row.push(cur);rows.push(row)
        return rows
      }
      const statuses=['needs_you','in_progress','waiting','planned','done','canceled']
      p.key='$'+count
      p.mode??=p.bots!==undefined?'team':'single'
      if(!['single','team'].includes(p.mode))fail('Expected mode single or team')
      const trackerKey=p.mode==='team'?'teamTaskTracker':'singleTaskTracker'
      const preference=trackerPreferences?.[trackerKey]
      if(preference===false || preference===null){
        const label=p.mode==='team'?'Team task tracker':'Single task tracker'
        try{fail(label+(preference===false?' is disabled. ':' preferences need repair. ')+
          'Open Intelligent UI settings or use a plain list.')}
        catch(error){error.code='TRACKER_PREFERENCE';throw error}
      }
      p.pageSize??=7
      if(!Number.isInteger(p.pageSize)||p.pageSize<1||p.pageSize>50)fail('Expected pageSize integer 1–50')
      if(p.items.length>36864)fail('Task items exceed 36864 characters. Narrow the scope or split snapshots.')
      if(p.bots!==undefined && p.bots.length>4096)fail('Bot list exceeds 4096 characters.')
      if(p.labels!==undefined){
        p.labels=parseRecords(p.labels,'')[0].map(v=>v.trim())
        if(p.labels.length!==6||p.labels.some(v=>!v))fail('Expected 6 non-empty status labels separated by |')
      }
      const seen=new Set()
      if(p.items.trim()==='none'){
        p.tasks=[]
      }else{
        const rows=parseRecords(p.items,';')
        if(rows.length>200)fail('Expected up to 200 tasks (got '+rows.length+'). Narrow the scope or split snapshots.')
        p.tasks=rows.map(rawCells=>{
          const cells=rawCells.map(v=>v.trim())
          if(cells.length===1&&!cells[0])fail('Empty task row')
          if(cells.length<3||cells.length>9)fail('Expected 3–9 fields per task')
          const [rawId,status,title,outcome='',owner='',ref='',next='',evidence='',workersRaw='']=cells
          const id=rawId.replace(/^#/,'').trim()
          if(!id||id.length>16||/[\x00-\x1f\x7f]/.test(id))fail('Invalid task id: '+rawId)
          if(seen.has(id.toLowerCase()))fail('Duplicate task #'+id)
          seen.add(id.toLowerCase())
          if(!statuses.includes(status))fail('Invalid status '+status+'. Allowed: '+statuses.join(', '))
          if(!title)fail('Missing task title for #'+id)
          let workers=0
          if(workersRaw!==''){
            if(!/^\d+$/.test(workersRaw)||Number(workersRaw)>99)fail('Expected workers 0–99 for #'+id)
            workers=Number(workersRaw)
          }
          return {id,s:status,t:title,o:outcome,b:owner,r:ref,n:next,e:evidence,w:workers}
        })
      }
      if(p.total!==undefined){
        if(!Number.isInteger(p.total)||p.total<p.tasks.length||p.total>100000)fail('Expected total integer >= listed tasks ('+p.tasks.length+') and <= 100000')
      }
      p.roster=[]
      const botCanonical=new Map()
      if(p.bots!==undefined && p.bots.trim()!=='none'){
        const list=parseRecords(p.bots,';')
        if(list.length>64)fail('Expected up to 64 bots (got '+list.length+').')
        for(const rawParts of list){
          const parts=rawParts.map(v=>v.trim())
          if(parts.length===1&&!parts[0])fail('Empty bot entry')
          if(parts.length>2||!parts[0])fail('Invalid bot entry')
          const [name,flag='']=parts
          if(flag && !['active','paused'].includes(flag))fail('Invalid bot state: '+flag)
          const lower=name.toLowerCase()
          if(botCanonical.has(lower))fail('Duplicate bot: '+name)
          botCanonical.set(lower,name)
          p.roster.push({name,paused:flag==='paused'})
        }
      }
      for(const task of p.tasks){
        if(!task.b)continue
        const lower=task.b.toLowerCase()
        if(botCanonical.has(lower)){
          task.b=botCanonical.get(lower)
        }else{
          botCanonical.set(lower,task.b)
          if(p.mode==='team'){
            if(p.roster.length>=64)fail('Expected up to 64 bots including task owners.')
            p.roster.push({name:task.b,paused:false})
          }
        }
      }
      delete p.items
      delete p.bots
      initial[p.key+'s']='all'
      initial[p.key+'b']=-1
      initial[p.key+'q']=''
      initial[p.key+'p']=0
      initial[p.key+'v']='items'
      initial[p.key+'o']=''
      points+=p.tasks.length*4+p.roster.length
      if(points>2500)fail('Too many tasks or cells')
    }
    if(['Graph','Sequence','Table','Comparison','Tabs','Checklist'].includes(tag)){
      const split=(text,sep,min,max)=>{
        const items=text.split(sep).map(v=>v.trim())
        if(items.length<min || items.length>max || items.some(v=>!v))fail('Expected '+min+'–'+max+' nonempty items separated by '+sep)
        return items
      }
      if(['Checklist','Tabs','Comparison'].includes(tag)) p.key='$'+count
      if(tag==='Checklist'){
        p.items=split(p.items,'|',1,80)
        const bits=p.checked && p.checked!=='none'?p.checked:'0'.repeat(p.items.length)
        if(bits.length!==p.items.length || /[^01]/.test(bits))fail('Use one 0 or 1 per item')
        initial[p.key+'pending']=false
        initial[p.key]=bits
        points+=bits.length
      }else if(tag==='Tabs'){
        p.options=split(p.options,'|',2,12)
        p.initial??=0
        if(!Number.isInteger(p.initial)||p.initial<0||p.initial>=p.options.length)fail('Invalid initial tab index')
        if(p.panels)p.panels=split(p.panels,';',p.options.length,p.options.length)
        initial[p.key]=p.initial
      }else if(tag==='Table' || tag==='Comparison'){
        if(tag==='Comparison')initial[p.key]=false
        p.columns=tag==='Comparison'?split(p.columns,'|',3,3):split(p.columns,'|',1,10)
        p.rows=split(p.rows,';',1,80).map(row=>split(row,'|',p.columns.length,p.columns.length))
        points+=p.rows.length*p.columns.length
      }else{
        p.nodes=split(p.nodes,'|',2,12)
        p.edges=split(p.edges,';',1,32).map(edge=>{
          const match=/^(\d+)\s*>\s*(\d+)(?::(.+))?$/.exec(edge)
          if(!match || [match[1],match[2]].some(n=>+n<1||+n>p.nodes.length))fail('Use 1-based edges such as 1>2:request;2>1:reply')
          return [+match[1]-1,+match[2]-1,match[3]?.trim()??'']
        })
        points+=p.nodes.length+p.edges.length
      }
      if(points>2500)fail('Too many cells or edges')
    }
    if(tag==='Image' && !/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]{1,65536}={0,2}$/.test(p.src)) fail('Use a small embedded PNG or JPEG')
    if(tag==='Icon' && !icons.includes(p.name)) fail('Unknown icon')
    if(tag==='Stars' && (typeof p.value==='string' || typeof p.value==='number' && (p.value<0||p.value>5))) fail('Expected 0–5')
    if(tag==='Matrix'){
      p.layers??=1
      p.pattern=p.pattern.split('|')
      if(!Number.isInteger(p.layers)||p.layers<1||p.layers>6||p.pattern.length>12||
        p.pattern.some(row=>!/^[0-5]{1,12}$/.test(row)||row.length!==p.pattern[0].length)) fail('Expected rectangular grid of 0–5')
      if((points+=p.pattern.length*p.pattern[0].length*p.layers)>2500) fail('Too many cells')
    }
    if (tag==='Key') {
      p.mark??='block'
      if (!['block','empty','dot','line','rule'].includes(p.mark)) fail('Invalid legend mark')
      if (p.mark==='empty' && (p.color!==undefined || p.opacity!==undefined)) fail('Empty uses the Band background')
      if (typeof p.color==='number' && !(Number.isInteger(p.color) && p.color>=1 && p.color<=5)) fail('Expected color 1–5')
      if (typeof p.opacity==='number' && !(p.opacity>0 && p.opacity<=1)) fail('Expected opacity in (0,1]')
    }
    if (tag==='Band') {
      if(p.bind && (p.start!==undefined || typeof p.value!=='number' || p.value<=0)) fail('A draggable band needs a positive fixed length and no start')
      if (p.max<=0 || typeof p.start==='number' && (p.start<0 || p.start+(typeof p.value==='number'?p.value:0)>p.max) || typeof p.value==='string' ||
          (typeof p.value==='number' && (p.value<0 || p.value>p.max))) fail('Band requires 0 ≤ value ≤ max and positive max')
      if (p.cells!==undefined && (!Number.isInteger(p.cells) || p.cells<1 || p.cells>96)) fail('Expected 1–96 cells')
    }
    if (tag==='Flow') {
      if (p.steps && (p.from || p.to || p.via || p.active!==undefined)) fail('Use steps alone or from/to')
      if (!p.steps && !(p.from && p.to)) fail('Provide steps or from and to')
      for (const key of p.steps?['steps']:['from','to']) {
        const labels=p[key].split('|').map(s=>s.trim())
        if (labels.some(s=>!s) || (key==='steps' ? labels.length<2 || labels.length>8 : labels.length>4))
          fail('Expected 2–8 steps or 1–4 labels per side')
        p[key]=labels
      }
      if (!p.steps) {
        if (!p.via && p.from.length>1 && p.to.length>1 && p.from.length!==p.to.length)
          fail('Many-to-many needs a shared via node or matching pairs')
        if (p.active!==undefined && (p.from.length!==1 || p.to.length===1)) fail('active requires one input and multiple outputs')
        if (typeof p.active==='number' && (!Number.isInteger(p.active) || p.active<0 || p.active>p.to.length))
          fail('active is outside the output count')
      }
    }
    if (tag==='State' || tag==='Let') {
      if (!/^[A-Za-z][A-Za-z0-9_]{0,39}$/.test(p.name) || names.has(p.name) || p.name==='x' ||
          p.name in arity || p.name in Object.prototype) fail('Invalid or duplicate state '+p.name)
      names.add(p.name)
      if (tag==='State') initial[p.name] = p.initial
      else derived.push([p.name,p.value])
    }
    if (p.bindX && p.bindX===p.bindY) fail('Use different states for each axis')
    for (const key of [p.bind,p.bindX,p.bindY]) if (key) {
      if (!Object.hasOwn(initial,key) || Object.hasOwn(inputs,key) || ['pi','e'].includes(key)) fail('Bind to an earlier State')
      bindings.push(key)
    }
    if (tag==='Choice' || tag==='Slider' || tag==='Toggle') {
      if(tag==='Toggle'){p.min=0;p.max=1}
      if (controls[p.bind]) fail('Only one range or choice per State')
      if (tag==='Choice') {
        p.options = p.options.split('|').map(s=>s.trim())
        if (p.options.length<2 || p.options.length>12 || p.options.some(s=>!s)) fail('Invalid options')
        p.min=0; p.max=p.options.length-1
      }
      p.step ??= 1
      const steps = (p.max-p.min)/p.step
      const start = (initial[p.bind]-p.min)/p.step
      if (!(steps>=1 && steps<=1e6 && start>=0 && start<=steps+1e-7) ||
        [steps,start].some(v=>Math.abs(v-Math.round(v))>1e-7)) fail('Invalid range, step or initial value')
      controls[p.bind] = {min:p.min,max:p.max,step:p.step}
    }
    if (tag==='Plot' && (!(p.xMin<p.xMax && p.yMin<p.yMax) || (p.logY && p.yMin<=0))) fail('Invalid axes')
    if (tag==='Diagram' && !(p.width>=1 && p.width<=4096 && p.height>=1 && p.height<=4096 && p.height<=p.width*3)) fail('Invalid viewBox')
    const children = []
    for (const child of el.children) {
      if (child.type==='JSXText' && !child.value.trim() && (child.value.includes('\n') || ![...textTags,'Math','Term'].includes(tag))) continue
      if (leaves.includes(tag)) fail('Unexpected children')
      if (child.type==='JSXElement') {
        if (textTags.includes(tag)) fail('Use text and expressions only')
        if (tag==='UI' && child.openingElement.name.name==='Param') continue
        if (tag==='Diagram') {
          const opening=child.openingElement
          const repeat=opening.attributes.find(a=>a.name?.name==='repeat')
          if (repeat) {
            if (!repeat.value?.expression) fail('Use repeat={count}')
            const n=evaluate(expression(repeat.value?.expression,new Set(),budget),{})
            if(names.has('i') || !Number.isInteger(n) || n<1 || n>128) fail('repeat needs 1–128 copies and a free index i')
            const copy={...child,openingElement:{...opening,attributes:opening.attributes.filter(a=>a!==repeat)}}
            for(let i=0;i<n;i++) {
              values.i=i
              children.push(node(copy,tag,depth+1))
            }
            delete values.i
            continue
          }
        }
        const item = node(child,tag,depth+1)
        if (!['State','Let'].includes(item.tag)) children.push(item)
      } else {
        if (![...textTags,'Math','Term'].includes(tag)) fail('Wrap text in Text')
        if (child.type==='JSXText') children.push(child.value.replace(/\s+/g,' '))
        else if (child.type==='JSXExpressionContainer') children.push(expr(child.expression))
        else fail('Invalid child')
      }
    }
    if(tag==='Tabs'){
      if(p.panels){
        if(children.length)fail('Use either panels or child elements')
        for(const text of p.panels)children.push({tag:'Text',p:{},children:[text]})
        delete p.panels
      }
      if(children.length!==p.options.length)fail('Provide one panel per option')
    }
    if (!leaves.includes(tag) && !children.length) fail('Empty container')
    if(tag==='Network'){
      const hub=p.layout==='hub'
      if(!['hub','layers'].includes(p.layout)||children.length<2||children.length>9||
        children.some(c=>c.tag!==(hub?'Node':'Layer')||c.children.length>4)) fail('Expected hub nodes or layers of 1–4 nodes')
      if(!hub && children.some((c,i)=>i && c.children.length>1 && children[i-1].children.length>1))
        fail('Insert a shared layer between branches')
    }
    if (['Sup','Frac'].includes(tag) && (children.length!==2 || children.some(x=>x.tag!=='Term'))) fail('Expected two Term children')
    if (tag==='Diagram') {
      const anchors=new Map()
      children.forEach(({p},index)=>{
        if (p.anchor===undefined) return
        if (anchors.has(p.anchor)) fail('Duplicate anchor '+p.anchor)
        anchors.set(p.anchor,index)
        delete p.anchor
      })
      for (const {tag,p} of children) if (tag==='Arc') {
        if (p.from===p.to) fail('Arc needs two different anchors')
        for (const key of ['from','to']) {
          if (!anchors.has(p[key])) fail('Unknown anchor '+p[key])
          p[key]=anchors.get(p[key])
        }
      }
    }
    if (tag==='Plot') {
      if (children.length>5) fail('At most 5 lines per chart')
      const bars=children.filter(c=>c.tag==='Bar')
      if(bars.length){
        if(p.logY || p.yMin>0 || p.yMax<0)fail('Bar requires a linear axis including zero')
        if(bars.some(c=>c.p.stack!==bars[0].p.stack))fail('Set stack on all bars or none')
        const xs=bars[0].p.points
        if(bars.some(c=>c.p.points.length!==xs.length || c.p.points.some(([x],i)=>x!==xs[i][0])))fail('Align Bar x values')
      }
      for (const series of children) {
        const data=series.p.points
        if (data?.some(([x,y],i)=>(i && x<=data[i-1][0]) || (p.logY && y<=0)))
          fail('Series requires strictly increasing x and positive y on log axes')
      }
    }
    return {tag,p,children}
  }
  const ui = node(root,null,0)
  for (const key of bindings) if (!controls[key]) throw Error('Provide a Slider, Choice or Toggle for '+key)
  return {ui,initial,derived,controls,defaults}
}

export function render(source,params,trackerPreferences) {
  return renderCompiled(compile(source,params,false,undefined,undefined,trackerPreferences))
}

export function renderCompiled({defaults,...page}) {
  const en=/[A-Za-z]/.test(page.ui.p.title) && !/[\u3400-\u9fff]/.test(page.ui.p.title)
  const data = JSON.stringify(page).replaceAll('<','\\u003c')
  const css = readFileSync(new URL('./theme.css',import.meta.url),'utf8')
  const nonce = randomBytes(16).toString('hex')
  return `<!doctype html><html lang="${en?'en':'zh-CN'}"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';img-src data:;style-src 'unsafe-inline';script-src 'nonce-${nonce}';base-uri 'none';form-action 'none'">
<title>Intelligent UI</title><style>${css}</style><main></main>
<script nonce="${nonce}">'use strict';
${evaluate}
${exportTools}
${drawPlot}
${drawRelation}
(${mount})(${data},evaluate,drawPlot,drawRelation,undefined,false,undefined,${en})
</script></html>`
}
