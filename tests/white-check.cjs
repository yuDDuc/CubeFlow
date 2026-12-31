const assert = require('node:assert/strict'),
  fs = require('fs'),
  Cube = require('cubejs')
const solve = Function(
  'Cube',
  fs.readFileSync('src/solver.js', 'utf8').split('onmessage')[0] +
    fs.readFileSync('src/phases.js', 'utf8') +
    ';return solveStages',
)(Cube)
;(async () => {
  const { states, grid, whiteDownMoves, opening, randomSeq } = await import('../src/cube.js')
  const inputs = [
    opening,
    "F' R' B U' F U' F2 R2 F' U2 L B' L2 D' F2 R D B2 L2 D2",
    'D',
    'U',
    'F2',
    "R R'",
    ...Array.from({ length: 44 }, () => randomSeq(3)),
  ]
  for (const method of ['CFOP', 'Cơ bản', 'Roux', 'ZZ']) {
    for (const raw of inputs) {
      const seq = raw.split(' ')
      const paths = solve(whiteDownMoves(seq), method)
      const all = states(3, [...seq, 'z2', ...paths.flat()])
      let index = seq.length + 1
      const independent = new Cube().move(raw + ' z2')
      const check = () => {
        const g = grid(3, all[index])
        assert.equal(
          'URFDLB'
            .split('')
            .map((f) => g[f].join(''))
            .join(''),
          independent.asString(),
        )
        return g
      }
      let g = check()
      assert.equal(g.D[4], 'U')
      assert.equal(g.U[4], 'D')
      assert.equal(g.F[4], 'F')
      for (const [i, path] of paths.entries()) {
        if (path.length) independent.move(path.join(' '))
        index += path.length
        g = check()
        if (['CFOP', 'Cơ bản'].includes(method)) {
          if (i === 0) {
            assert([1, 3, 5, 7].every((j) => g.D[j] === 'U'))
            assert(['F', 'B', 'R', 'L'].every((f) => g[f][7] === g[f][4]))
          }
          if (i === 1) assert(g.D.every((v) => v === 'U'))
          if (i === (method === 'CFOP' ? 2 : 4)) assert(g.U.every((v) => v === 'D'))
        }
      }
      assert(independent.isSolved())
    }
    console.log(method, inputs.length, 'OK')
  }
})()
