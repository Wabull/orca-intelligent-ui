// The browser only interprets these operations. No property access or user code.
export const arity = {
  abs:1, sqrt:1, sin:1, cos:1, tan:1, tanh:1, atanh:1, exp:1, log:1, log10:1,
  round:1, floor:1, ceil:1, min:2, max:2, pow:2, atan2:2
}

export function expression(ast, names, budget, depth = 0) {
  if (depth > 24 || --budget.left < 0) throw Error('Expression limit exceeded')
  const next = node => expression(node, names, budget, depth+1)
  const {type,operator:op} = ast
  if (type === 'Literal' && (typeof ast.value === 'string' || Number.isFinite(ast.value))) return ast.value
  if (type==='Identifier' && budget.values && Object.hasOwn(budget.values,ast.name)) return budget.values[ast.name]
  if (type === 'Identifier' && names.has(ast.name)) return ['get',ast.name]
  if (type === 'UnaryExpression' && ['-','+','!'].includes(op)) return ['u'+op,next(ast.argument)]
  if (['BinaryExpression','LogicalExpression'].includes(type) &&
      ['+','-','*','/','%','**','<','>','<=','>=','===','!==','&&','||'].includes(op))
    return [op,next(ast.left),next(ast.right)]
  if (type === 'ConditionalExpression') return ['?',next(ast.test),next(ast.consequent),next(ast.alternate)]
  if (type === 'CallExpression' && ast.callee.type === 'Identifier' &&
      Object.hasOwn(arity,ast.callee.name) && ast.arguments.length === arity[ast.callee.name])
    return ['fn',ast.callee.name,...ast.arguments.map(next)]
  throw Error('Unsupported expression or unknown variable: '+(ast.name ?? op ?? type))
}

export function evaluate(tree,state,text=false) {
  if (!Array.isArray(tree)) return tree
  const [op,a,b,c] = tree
  if (op === 'get') return state[a]
  const read = x => evaluate(x,state,text)
  const num = x => typeof x === 'number' && Number.isFinite(x) ? x : NaN
  if (op === 'fn') {
    const args = tree.slice(2).map(x=>num(read(x)))
    return args.every(Number.isFinite) ? num(Math[a](...args)) : NaN
  }
  const l = read(a)
  if (Number.isNaN(l)) return NaN
  if (op === '?') return read(l ? b : c)
  if (op === 'u!') return Number(!l)
  if (op === 'u-') return -num(l)
  if (op === 'u+') return num(l)
  if (op === '&&') return l ? read(b) : l
  if (op === '||') return l || read(b)
  const r = read(b)
  if (text && op==='+' && (typeof l==='string' || typeof r==='string')) {
    if (![l,r].every(v=>typeof v==='string' || Number.isFinite(v))) return NaN
    const label=l+r
    return label.length<=512 ? label : NaN
  }
  if (!Number.isFinite(l) || !Number.isFinite(r)) return NaN
  switch (op) {
    case '+': return num(l+r)
    case '-': return num(l-r)
    case '*': return num(l*r)
    case '/': return num(l/r)
    case '%': return num(l%r)
    case '**': return num(l**r)
    case '===': return Number(l===r)
    case '!==': return Number(l!==r)
    case '<': return Number(l<r)
    case '<=': return Number(l<=r)
    case '>': return Number(l>r)
    case '>=': return Number(l>=r)
    default: throw Error('Unknown operation')
  }
}
