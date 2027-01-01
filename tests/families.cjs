const Cube = require('cubejs')
const db = require('../src/algs.json')
const assert = require('node:assert/strict')

// Check the starting state, not just whether the two formulas undo each other.
const auf = ['', 'U', 'U2', "U'"]
const setup = (moves) => new Cube().move(Cube.inverse(moves))
const orientation = (moves) => {
  const c = setup(moves)
  return auf.map((u) => c.clone().move(u).co.slice(0, 4).join('')).sort()[0]
}
const shapes = { h: 21, pi: 22, u: 23, t: 24, l: 25, as: 26, s: 27, o: 0 }
const reference = Object.fromEntries(
  Object.entries(shapes).map(([k, n]) => [k, n ? orientation(db.OLL[n - 1][2]) : '0000']),
)
for (const key of ['ZBLL', 'CMLL', 'COLL']) {
  for (const [name, set, alg] of db[key]) {
    const family = set.toLowerCase().replaceAll(' ', '').replace('antisune', 'as').replace('sune', 's')
    assert.equal(orientation(alg), reference[family], name)
  }
  console.log(key, db[key].length, 'orientations OK')
}
// Top-layer corner + edge permutations for the two directions of A, U and G.
// Compare with https://cubestudy.vn/hoc/cong-thuc-pll/
const perms = {
  Aa: '21300123',
  Ab: '31020123',
  Ua: '01233102',
  Ub: '01232130',
  Ga: '31202031',
  Gb: '31201302',
  Gc: '31202310',
  Gd: '31203201',
}
for (const [name, , alg] of db.PLL) {
  if (!perms[name]) continue
  const c = setup(alg)
  assert.equal(c.cp.slice(0, 4).join('') + c.ep.slice(0, 4).join(''), perms[name], name)
}
console.log('PLL A/U/G OK')
