// Search only the coordinates needed at each boundary. All helper sequences
// form inverse-closed sets, so their paths can also be followed backwards.
const solvedCube = new Cube()
const variants = (f) => [f, f + "'", f + '2']
const turns = (fs) => [...fs].flatMap(variants)
const all = turns('URFLBD'),
  upper = variants('U')
const strip = (a) => a.trim().split(/\s+/).filter(Boolean)
const backward = (s) => (s ? Cube.inverse(s) : '')
const insert = (fs) =>
  [...fs].flatMap((f) => [f, f + "'"].flatMap((r) => upper.map((u) => r + ' ' + u + ' ' + backward(r))))
const both = (seqs) => [...new Set(seqs.flatMap((s) => [s, backward(s)]))]
const transforms = new Map()
function transform(alg) {
  if (!transforms.has(alg)) transforms.set(alg, new Cube().move(alg))
  return transforms.get(alg)
}
const location = (c, e, k) => {
  const i = (e ? c.ep : c.cp).indexOf(k)
  return e ? 2 * i + c.eo[i] : 3 * i + c.co[i]
}
const track =
  (edges = [], corners = []) =>
  (c) => {
    let key = 0
    for (const id of edges) key = key * 24 + location(c, true, id)
    for (const id of corners) key = key * 24 + location(c, false, id)
    return key
  }
const sideKey = track([5, 7])
const eoLine = (c) => c.eo.join('') + '-' + sideKey(c)
const orient = (c) => c.eo.join('') + c.co.join('')
const allCorners = track([], [0, 1, 2, 3])
const upperEO = (c) => c.eo.join('')
const whole = (c) =>
  c.cp.join('') + c.co.join('') + '|' + c.ep.join(',') + '|' + c.eo.join('') + c.center.join('')
const codemove = (alg) => [alg, transform(alg)]
function findPath(initial, key, algs) {
  const a = key(initial),
    b = key(solvedCube)
  if (a === b) return ''
  const ops = algs.map(codemove)
  const seen = [new Map([[a, '']]), new Map([[b, '']])]
  const front = [[[initial, '']], [[solvedCube, '']]]
  for (let round = 0; round < 40; round++) {
    const d = front[0].length <= front[1].length ? 0 : 1
    const next = []
    let best = null
    for (const [node, history] of front[d]) {
      for (const [m, op] of ops) {
        const c = node.clone().multiply(op),
          k = key(c)
        if (seen[d].has(k)) continue
        const s = (history + ' ' + m).trim()
        const link = seen[1 - d].get(k)
        if (link !== undefined) {
          const result = reduce(strip(d ? link + ' ' + backward(s) : s + ' ' + backward(link)))
          if (!best || best.length > result.length) best = result
        }
        seen[d].set(k, s)
        next.push([c, s])
      }
    }
    if (best) return best.join(' ')
    if (!next.length || next.length > 100000) break
    front[d] = next
  }
  throw Error('No path for ' + key(initial) + ' / ' + algs.join(','))
}
const rotateY = (alg, n) => alg.replace(/[FRBL]/g, (c) => 'FRBL'[('FRBL'.indexOf(c) + n) % 4])
const middle = both(
  [0, 1, 2, 3].flatMap((i) => ["U R U' R' U' F' U F", "U' L' U L U F U' F'"].map((m) => rotateY(m, i))),
)
const sune = "R U R' U R U2 R'",
  tperm = "R U R' U' R' F R2 U' R' U' R U R' F'",
  ua = "R U' R U R U R U' R' U' R2"
const flip = "F R U R' U' F'",
  hperm = 'M2 U M2 U2 M2 U M2'
const orients = both([sune, "R U2 R2 U' R2 U' R2 U2 R", "R U R' U R U' R' U R U2 R'"])
const pll = both([tperm, ua, hperm, "R' U L' U2 R U' R' U2 R L", "R U R' F' R U R' U' R' F R2 U' R' U'"])
const edgePerm = both([ua, hperm])
const rock = variants('M').flatMap((m) => upper.map((u) => m + ' ' + u + ' ' + backward(m)))
function solveStages(seq, method) {
  const cube = new Cube().move(seq.join(' '))
  const out = []
  let path = []
  function apply(m) {
    if (!m) return
    cube.move(m)
    path.push(...strip(m))
  }
  function phase() {
    out.push(reduce(path))
    path = []
  }
  function goal(key, ops) {
    apply(findPath(cube, key, ops))
  }
  function keep(ops, edges, corners) {
    const p = track(edges, corners)
    return ops.filter((a) => p(transform(a)) === p(solvedCube))
  }
  // Insert one pair at a time and make the already placed pairs invariant.
  function pairs(ids, mode) {
    const pool = [
      ...upper,
      ...insert(mode === 'zz' ? 'RL' : 'RFLB'),
      ...(mode === 'roux' ? [...rock, ...variants('R')] : []),
    ]
    let done = mode === 'right' ? [1, 2] : []
    const todo = ids.slice()
    while (todo.length) {
      const ops = keep(
        pool,
        done.map((i) => 8 + i),
        done.map((i) => 4 + i),
      )
      let best
      for (const id of todo) {
        const key = track([8 + id], [4 + id])
        const moves = findPath(cube, key, ops)
        if (!best || strip(moves).length < strip(best.moves).length) best = { moves, id }
      }
      apply(best.moves)
      done.push(best.id)
      todo.splice(todo.indexOf(best.id), 1)
    }
  }
  function insertFour(edges) {
    const done = [],
      ops = edges ? [...upper, ...middle] : [...upper, ...insert('FRBL')]
    for (const id of edges ? [8, 9, 10, 11] : [4, 5, 6, 7]) {
      goal(edges ? track([id]) : track([], [id]), keep(ops, edges ? done : [], edges ? [] : done))
      done.push(id)
    }
  }
  if (method === 'Roux') {
    goal(track([6]), all)
    pairs([1, 2], 'roux')
    phase()
    goal(track([4]), [...turns('RU'), ...rock])
    // Protect the entire left block in each right-side insertion.
    const done = [1, 2]
    for (const id of [0, 3]) {
      goal(
        track([8 + id], [4 + id]),
        keep(
          [...upper, ...insert('RFB'), ...rock],
          done.map((i) => 8 + i),
          done.map((i) => 4 + i),
        ),
      )
      done.push(id)
    }
    phase()
    goal(allCorners, [...upper, ...orients, tperm])
    phase()
    goal(whole, turns('MU'))
    phase()
  } else {
    if (method === 'ZZ') {
      goal(eoLine, all)
      phase()
      goal(track([4, 6]), turns('RLU'))
      pairs([0, 1, 2, 3], 'zz')
      phase()
    } else {
      goal(track([4, 5, 6, 7]), all)
      phase()
      if (method === 'Cơ bản') {
        insertFour(false)
        phase()
        insertFour(true)
        phase()
        goal(upperEO, [...upper, ...both([flip])])
        phase()
      } else {
        pairs([0, 1, 2, 3])
        phase()
      }
    }
    goal(orient, [...upper, ...orients, ...(method === 'CFOP' ? both([flip]) : [])])
    phase()
    if (method === 'Cơ bản') {
      goal(allCorners, [...upper, tperm])
      phase()
      goal(whole, [...edgePerm, ...[1, 2, 3].flatMap((i) => both([rotateY(ua, i)]))])
      phase()
    } else {
      goal(whole, [...upper, ...pll])
      phase()
    }
  }
  if (whole(cube) !== whole(solvedCube)) throw Error('Incomplete solution')
  return out
}
