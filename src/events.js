import { randomSeq, describe, inverse } from './cube'
export const events = [
  ['333', '3×3', 3],
  ['222', '2×2', 2],
  ['444', '4×4', 4],
  ['555', '5×5', 5],
  ['666', '6×6', 6],
  ['777', '7×7', 7],
  ['333bf', '3×3 BLD', 3, 'Bịt mắt'],
  ['333fm', '3×3 FM', 3, 'Ít nước nhất'],
  ['333oh', '3×3 OH', 3, 'Một tay'],
  ['clock', 'Clock', 'clock'],
  ['minx', 'Megaminx', 'megaminx'],
  ['pyram', 'Pyraminx', 'pyraminx'],
  ['skewb', 'Skewb', 'skewb'],
  ['fto', 'FTO', 'fto'],
  ['sq1', 'Square-1', 'square1'],
  ['444bf', '4×4 BLD', 4, 'Bịt mắt'],
  ['555bf', '5×5 BLD', 5, 'Bịt mắt'],
  ['333mbf', '3×3 MBLD', 3, 'Bịt mắt nhiều khối'],
]
export const eventFor = (code) => events.find((e) => e[0] === code) || events[0]
const pick = (a) => a[Math.floor(Math.random() * a.length)]
function square() {
  let top = [0, 0, 1, 2, 2, 3, 4, 4, 5, 6, 6, 7],
    bottom = [8, 9, 9, 10, 11, 11, 12, 13, 13, 14, 15, 15],
    moves = []
  const options = (a) =>
    Array.from({ length: 12 }, (_, i) => [i - 5, a.map((_, j) => a[(j - i + 17) % 12])]).filter(
      ([_, b]) => b[0] !== b[11] && b[5] !== b[6],
    )
  for (let i = 0; i < 13; i++) {
    const optionsT = options(top),
      optionsB = options(bottom)
    const [[u, t], [d, b]] = pick(
      optionsT.flatMap((x) => optionsB.map((y) => [x, y])).filter(([[x], [y]]) => x || y),
    )
    moves.push('(' + u + ',' + d + ')', '/')
    top = t.slice(0, 6).concat(b.slice(0, 6))
    bottom = t.slice(6).concat(b.slice(6))
  }
  return moves.join(' ')
}
export function generate(code) {
  const n = eventFor(code)[2]
  if (code === '333fm') {
    let s
    do {
      s = randomSeq(3)
    } while (s.startsWith('F') || s.split(' ').at(-1)[0] === 'R')
    return "R' U' F " + s + " R' U' F"
  }
  if (typeof n === 'number') return randomSeq(n)
  if (n === 'square1') return square()
  if (n === 'clock')
    return 'UR DR DL UL U R D L ALL y2 U R D L ALL'
      .split(' ')
      .map((f) => {
        if (f === 'y2') return f
        const x = Math.floor(Math.random() * 12) - 5
        return f + Math.abs(x) + (x < 0 ? '-' : '+')
      })
      .join(' ')
  if (n === 'megaminx')
    return Array.from({ length: 7 }, () => {
      const line = Array.from({ length: 10 }, (_, i) => (i % 2 ? 'D' : 'R') + pick(['++', '--']))
      return [...line, line.at(-1) === 'D++' ? 'U' : "U'"].join(' ')
    }).join(' ')
  const moves = [],
    pool = n === 'fto' ? ['U', 'F', 'R', 'L', 'D', 'B', 'BL', 'BR'] : [...'ULRB']
  let prev = ''
  for (let i = 0; i < (n === 'fto' ? 30 : 11); i++) {
    prev = pick(pool.filter((x) => x !== prev))
    moves.push(prev + pick(['', "'"]))
  }
  if (n === 'pyraminx') for (const f of 'ulrb') moves.push(f + pick(['', "'"]))
  return moves.join(' ')
}
export function undo(n, moves) {
  if (typeof n === 'number') return inverse(moves)
  return moves
    .slice()
    .reverse()
    .map((m) => {
      if (m === '/' || m === 'y2') return m
      if (m.startsWith('('))
        return (
          '(' +
          m
            .slice(1, -1)
            .split(',')
            .map((x) => -Number(x))
            .join(',') +
          ')'
        )
      if (m.endsWith('++') || m.endsWith('--')) return m.slice(0, -2) + (m.endsWith('++') ? '--' : '++')
      if (m.endsWith('-') || m.endsWith('+')) return m.slice(0, -1) + (m.endsWith('+') ? '-' : '+')
      return m.endsWith("'") ? m.slice(0, -1) : m + "'"
    })
}
export function hint(n, m) {
  if (typeof n === 'number') return describe(m)
  if (n === 'square1') {
    if (m === '/') return 'Xoay nửa phải 180°'
    const [a, b] = m.slice(1, -1).split(',').map(Number)
    return 'Tầng trên ' + a * 30 + '°, tầng dưới ' + b * 30 + '°'
  }
  if (n === 'clock')
    return m === 'y2'
      ? 'Lật đồng hồ sang mặt sau'
      : 'Xoay nhóm ' +
          m.slice(0, -2) +
          ' ' +
          m.at(-2) +
          ' giờ ' +
          (m.endsWith('+') ? 'theo' : 'ngược') +
          ' chiều kim đồng hồ'
  const f = m.replace(/['+-]/g, '')
  const direction = m.endsWith("'") || m.endsWith('--') ? 'ngược' : 'theo'
  const angle = n === 'megaminx' ? (f === 'U' ? 72 : 144) : 120
  const face = n === 'pyraminx' && f === f.toLowerCase() ? 'Đỉnh ' : n === 'skewb' ? 'Góc ' : 'Mặt '
  return face + f + ' xoay ' + angle + '° ' + direction + ' chiều kim đồng hồ'
}
