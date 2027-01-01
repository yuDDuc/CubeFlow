const Cube = require('cubejs'),
  assert = require('node:assert/strict')
const db = require('../src/algs.json')
;(async () => {
  const { states, grid, inverse } = await import('../src/cube.js')
  for (const [key, list] of Object.entries(db)) {
    const unique = new Set()
    for (const [name, group, alg] of list) {
      const turns = alg.split(' '),
        setup = inverse(turns)
      const c = new Cube().move(setup.join(' '))
      const frames = states(3, ['z2', ...setup, ...turns], key)
      if (key === 'F2L') {
        for (const cells of frames) {
          const hidden = cells.filter((cell) => cell.sides.some((s) => s.k === 'X'))
          assert.equal(hidden.length, 9)
          assert(hidden.every((cell) => cell.sides.every((s) => s.k === 'X')))
        }
        if (name === 'F2L 41') {
          const view = grid(3, frames[1 + setup.length])
          assert.equal(view.U.join(''), 'XXXXXXXXX')
          assert.equal(view.F.join(''), 'XXXFFLFFL')
          assert.equal(view.R.join(''), 'XXXFLLULL')
        }
      }
      assert.deepEqual(grid(3, frames.at(-1)), grid(3, frames[1]))
      const rendered = grid(3, states(3, setup).at(-1))
      const str = [...'URFDLB'].map((f) => rendered[f].join('')).join('')
      assert.equal(str, c.asString(), name + ' setup')
      const solved = grid(3, states(3, ['z2', ...setup, ...turns]).at(-1))
      assert(
        Object.values(solved).every((face) => face.every((color) => color === face[4])),
        name,
      )
      const check = (arr, ori, i) => arr[i] === i && ori[i] === 0
      for (let i = 4; i < 8; i++)
        assert(check(c.cp, c.co, i) || (key === 'F2L' && i === 4), name + ' corner ' + i)
      for (let i = 4; i < 12; i++)
        assert(
          check(c.ep, c.eo, i) || (key === 'F2L' && i === 8) || (key === 'CMLL' && [5, 7].includes(i)),
          name + ' edge ' + i,
        )
      if (['ZBLL', 'COLL', 'PLL'].includes(key))
        assert(
          c.eo.every((v) => !v),
          name + ' EO',
        )
      if (key === 'PLL')
        assert(
          c.co.every((v) => !v),
          name + ' CO',
        )
      const powers = ['', 'U', 'U2', "U'"]
      const signature = powers
        .flatMap((a) =>
          powers.map((b) => {
            const p = new Cube().move([a, ...setup, b].filter(Boolean).join(' '))
            if (key === 'OLL') return p.co.join('') + p.eo.join('')
            if (key === 'F2L')
              return [
                p.cp.indexOf(4),
                p.co[p.cp.indexOf(4)],
                p.ep.indexOf(8),
                p.eo[p.ep.indexOf(8)],
              ].join(',')
            return p.cp.join('') + p.co.join('') + (['COLL', 'CMLL'].includes(key) ? '' : p.ep.join(''))
          }),
        )
        .sort()[0]
      if (unique.has(signature)) console.log('duplicate', key, name)
      unique.add(signature)
    }
    console.log(key, unique.size, list.length)
    assert.equal(unique.size, list.length)
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
