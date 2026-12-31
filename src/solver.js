let initialized = false
function reduce(tokens) {
  const stack = []
  for (const m of tokens) {
    const a = m[0],
      k = m.endsWith('2') ? 2 : m.endsWith("'") ? 3 : 1
    if (stack.at(-1)?.[0] === a) {
      const val = (k + stack.pop()[1]) % 4
      if (val) stack.push([a, val])
    } else stack.push([a, k])
  }
  return stack.map(([f, i]) => f + ['', '', '2', "'"][i])
}
onmessage = ({ data: { tokens, method } }) => {
  try {
    if (method) {
      postMessage(solveStages(tokens, method))
      return
    }
    const cube = new Cube().move(tokens.join(' '))
    if (cube.isSolved()) {
      postMessage([])
      return
    }
    let best = reduce(Cube.inverse(tokens.join(' ')).split(' '))
    if (best.length > 9) {
      if (!initialized) {
        Cube.initSolver()
        initialized = true
      }
      const base = 'URFDLB'
      const from = performance.now()
      for (const order of [base, 'RFULBD', 'FURBDL', 'DLFURB', 'RBDLFU', 'FDLBUR']) {
        if (performance.now() - from > 2800) break
        const translate = (str, src, dst) => str.replace(/[URFDLB]/g, (c) => dst[src.indexOf(c)])
        const p = translate(tokens.join(' '), base, order)
        const answer = translate(new Cube().move(p).solve(), order, base)
        const steps = reduce(answer.split(' '))
        if (steps.length < best.length && cube.clone().move(steps.join(' ')).isSolved()) best = steps
      }
    }
    postMessage(best)
  } catch {
    postMessage(null)
  }
}
