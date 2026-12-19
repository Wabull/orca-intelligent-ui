import acorn from '../vendor/acorn.cjs'
import jsx from '../vendor/jsx.cjs'
import { readFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { arity, expression, evaluate } from './expressions.mjs'
import { mount } from './runtime.mjs'
import { drawPlot } from './plot.mjs'
import { drawRelation } from './relations.mjs'

const parser = acorn.Parser.extend(jsx())
const tags = {
  UI:'title source', State:'name initial', Let:'name value', Grid:'', Box:'', Fold:'label', Show:'when',
  Text:'', Math:'', Term:'', Sup:'', Frac:'', Metric:'label value unit color',
  Slider:'bind label min max step unit play', Choice:'bind label options', Button:'bind value label', Reset:'label',
  Band:'label value max cells unit color', Flow:'from to via steps active color',
  Plot:'xMin xMax yMin yMax xLabel yLabel logY bind', Curve:'label y color', Series:'label points color',
  Diagram:'width height label bindX bindY', Line:'x1 y1 x2 y2 color opacity stroke', Dot:'x y r color opacity',
  Rect:'x y width height color opacity', Label:'x y text color opacity size',Trace:'x y color opacity stroke'
}
const shapes = ['Line','Dot','Rect','Label','Trace']
const leaves = ['Slider','Choice','Button','Reset','Metric','Band','Flow',...shapes,'Curve','Series','State','Let']
const special = {State:['UI'],Let:['UI'],Curve:['Plot'],Series:['Plot'],Term:['Frac','Sup']}
const mathTags = ['Math','Term','Sup','Frac']
const required = {
  UI:'title', State:'name initial',Let:'name value',Show:'when',Fold:'label',Metric:'label value',
  Band:'label value max',
  Slider:'label bind min max', Choice:'bind label options',Button:'bind value label',
  Plot:'xMin xMax yMin yMax',Curve:'label y',Series:'label points',Diagram:'width height label',
  Line:'x1 y1 x2 y2', Dot:'x y r', Rect:'x y width height',Label:'x y text', Trace:'x y'
}

export function compile(source,params={}) {
  if (Buffer.byteLength(source)>128*1024) throw Error('JSX exceeds 128 KiB')
  const program = parser.parse(source,{ecmaVersion:2022,locations:true})
  const root = program.body[0]?.expression
  if (program.body.length!==1 || root?.openingElement?.name.name!=='UI') throw Error('Expected one <UI> root')
  const initial = {pi:Math.PI,e:Math.E}
  const names = new Set(Object.keys(initial))
  const derived = []
  const controls = Object.create(null)
  const bindings = []
  if (!params || typeof params!=='object' || Array.isArray(params)) throw Error('Expected a parameter object')
  const defaults=Object.create(null), values=Object.create(null)
  const budget = {left:4096,values}
  let count = 0, points = 0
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
    if (typeof value!==typeof sample || ![sample,value].every(n=>typeof n==='string'?
      n.trim() && n.length<=512 : Number.isFinite(n) && Math.abs(n)<=1e100)) throw Error('Invalid parameter '+key)
    names.add(key)
    defaults[key]=sample
    values[key]=value
  }
  for(const key of Object.keys(params)) if(!Object.hasOwn(defaults,key)) throw Error('Unknown parameter '+key)

  function node(el,parent,depth) {
    const tag = el.openingElement?.name.name
    const fail = message => { throw Error('Line '+el.loc.start.line+' <'+tag+'> '+message) }
    count+=['Trace','Curve'].includes(tag)?16:1
    if (count>400 || depth>16) fail('UI too complex')
    if (!Object.hasOwn(tags,tag) || (tag==='UI' && parent)) fail('Unsupported component')
    if (Object.hasOwn(special,tag) && !special[tag].includes(parent)) fail('Invalid parent')
    if (shapes.includes(tag) !== (parent==='Diagram')) fail('Use drawing elements inside Diagram')
    if (parent==='Plot' && !['Curve','Series'].includes(tag)) fail('Expected Curve or Series')
    if (mathTags.includes(parent) && !['Term','Sup','Frac'].includes(tag)) fail('Invalid math element')
    if (['Sup','Frac'].includes(tag) && !mathTags.includes(parent)) fail('Expected Math parent')
    const p = Object.create(null)
    const allowed = tags[tag].split(' ')
    const expr = (ast,curve=false) => {
      try { return expression(ast,curve?new Set([...names,'x']):names,budget) }
      catch (err) { fail(err.message) }
    }
    for (const attr of el.openingElement.attributes) {
      const key = attr.name?.name
      if (!allowed.includes(key) || Object.hasOwn(p,key)) fail('Unexpected or duplicate attribute '+key)
      const ast = attr.value?.expression ?? attr.value
      if (key==='points') {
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
      } else if (['title','source','name','bind','bindX','bindY','label','unit','options','xLabel','yLabel','from','to','via','steps'].includes(key)) {
        const text=ast?.type==='Literal'?ast.value:ast?.type==='Identifier' && values[ast.name]
        if (typeof text!=='string' || !text.trim()) fail('Expected text for '+key)
        p[key] = text
      } else if (['play','logY'].includes(key)) {
        if (ast) fail('Use bare '+key)
        p[key] = true
      } else {
        if (!ast) fail('Missing '+key)
        if (['min','max','step','initial','xMin','xMax','yMin','yMax','cells'].includes(key) ||
            (tag==='Diagram' && ['width','height'].includes(key))) {
          const num = evaluate(expression(ast,new Set(),budget),{})
          if (!Number.isFinite(num) || Math.abs(num)>1e100) fail('Invalid constant '+key)
          p[key] = num
        } else {
          const tree = expr(ast,(tag==='Curve' && key==='y') || (tag==='Trace' && ['x','y'].includes(key)))
          if (typeof tree==='string' && !['text','value'].includes(key)) fail('Use a numeric expression for '+key)
          p[key] = tree
        }
      }
    }
    for (const key of required[tag]?.split(' ') ?? []) if (!Object.hasOwn(p,key)) fail('Missing '+key)
    if (tag==='Band') {
      if (p.max<=0 || typeof p.value==='string' ||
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
      if (!Object.hasOwn(initial,key) || ['pi','e'].includes(key)) fail('Bind to an earlier State')
      bindings.push(key)
    }
    if (tag==='Choice' || tag==='Slider') {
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
      if (child.type==='JSXText' && !child.value.trim() && (child.value.includes('\n') || !['Text','Math','Term'].includes(tag))) continue
      if (leaves.includes(tag)) fail('Unexpected children')
      if (child.type==='JSXElement') {
        if (tag==='Text') fail('Text takes text and expressions only')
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
        if (!['Text','Math','Term'].includes(tag)) fail('Wrap text in Text')
        if (child.type==='JSXText') children.push(child.value.replace(/\s+/g,' '))
        else if (child.type==='JSXExpressionContainer') children.push(expr(child.expression))
        else fail('Invalid child')
      }
    }
    if (!leaves.includes(tag) && !children.length) fail('Empty container')
    if (['Sup','Frac'].includes(tag) && (children.length!==2 || children.some(x=>x.tag!=='Term'))) fail('Expected two Term children')
    if (tag==='Plot') {
      if (children.length>5) fail('At most 5 lines per chart')
      for (const series of children) {
        const data=series.p.points
        if (data?.some(([x,y],i)=>(i && x<=data[i-1][0]) || (p.logY && y<=0)))
          fail('Series requires strictly increasing x and positive y on log axes')
      }
    }
    return {tag,p,children}
  }
  const ui = node(root,null,0)
  for (const key of bindings) if (!controls[key]) throw Error('Provide a Slider or Choice for '+key)
  return {ui,initial,derived,controls,defaults}
}

export function render(source,params) {
  const {defaults,...page}=compile(source,params)
  const data = JSON.stringify(page).replaceAll('<','\\u003c')
  const css = readFileSync(new URL('./theme.css',import.meta.url),'utf8')
  const nonce = randomBytes(16).toString('hex')
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';script-src 'nonce-${nonce}';base-uri 'none';form-action 'none'">
<title>Intelligent UI</title><style>${css}</style><main></main>
<script nonce="${nonce}">'use strict';
${evaluate}
${drawPlot}
${drawRelation}
(${mount})(${data},evaluate,drawPlot,drawRelation)
</script></html>`
}
