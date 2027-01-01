export const faces = {
  R: [0, 1, 'phải', '#ff3948'],
  L: [0, -1, 'trái', '#ff8422'],
  U: [1, 1, 'trên', '#fcfdff'],
  D: [1, -1, 'dưới', '#ffda22'],
  F: [2, 1, 'trước', '#16cb79'],
  B: [2, -1, 'sau', '#2673fc'],
}
const keys = Object.keys(faces),
  unit = (i) => [0, 1, 2].map((j) => +(i === j))
faces.M = [0, -1, 'giữa']
faces.S = [2, 1, 'giữa song song mặt trước']
faces.E = [1, -1, 'ngang ở giữa']
const rotation = { x: 'R', y: 'U', z: 'F' }
export function inverse(moves) {
  return [...moves]
    .reverse()
    .map((m) => (m.endsWith('2') ? m : m.endsWith("'") ? m.slice(0, -1) : m + "'"))
}
// Roll the whole puzzle around the front axis. The visible scramble stays
// in the original grip, while the solver works relative to the new centers.
export function whiteDownMoves(moves) {
  const map = { U: 'D', D: 'U', L: 'R', R: 'L', F: 'F', B: 'B' }
  return moves.map((m) => map[m[0]] + m.slice(1))
}
export const opening = "R U2 F' L2 D B2 R' U F2 D' L U2 B' R2 F D2 L' B U' R2"
export function randomSeq(n) {
  const result = [],
    pick = (a) => a[Math.floor(Math.random() * a.length)]
  let axis = -1
  for (let i = 0; i < [0, 0, 11, 20, 40, 60, 80, 100][n]; i++) {
    const f = pick((n === 2 ? ['U', 'F', 'R'] : keys).filter((f) => faces[f][0] !== axis))
    axis = faces[f][0]
    let width = 1 + Math.floor(Math.random() * Math.floor(n / 2))
    if (n % 2 === 0 && width === n / 2 && faces[f][1] < 0 && width > 1) width--
    result.push((width === 3 ? '3' : '') + f + (width > 1 ? 'w' : '') + pick(['', "'", '2']))
  }
  return result.join(' ')
}
export function describe(m) {
  if (!m) return ''
  if (rotation[m[0]]) return 'Xoay cả khối theo hướng ' + rotation[m[0]] + m.slice(1)
  if ('rufldb'.includes(m[0])) return describe(m[0].toUpperCase() + 'w' + m.slice(1))
  if (m[0] === 'M')
    return 'Lớp giữa dọc xoay ' + (m.endsWith('2') ? '180°' : m.endsWith("'") ? "như L'" : 'như L')
  return (
    (m[0] === '3' ? 'Ba lớp ' : m.includes('w') ? 'Hai lớp ' : 'Mặt ') +
    faces[m.replace(/^3/, '')[0]][2] +
    (m.endsWith('2')
      ? ' xoay 180°'
      : m.endsWith("'")
        ? ' xoay 90° ngược chiều kim đồng hồ'
        : ' xoay 90° theo chiều kim đồng hồ')
  )
}
const add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s)
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0)
function rot(p, i, t) {
  const a = (i + 1) % 3,
    b = (i + 2) % 3,
    q = p.slice(),
    c = Math.cos(t),
    s = Math.sin(t)
  q[a] = p[a] * c - p[b] * s
  q[b] = p[b] * c + p[a] * s
  return q
}
function solved(n) {
  const cells = []
  for (let i = 0; i < n ** 3; i++) {
    const p = [0, 1, 2].map((j) => (Math.floor(i / n ** j) % n) - (n - 1) / 2)
    const sides = keys.flatMap((key) => {
      const [a, s] = faces[key]
      return p[a] * s === (n - 1) / 2 ? [{ k: key, v: unit(a).map((x) => s * x) }] : []
    })
    if (sides.length) cells.push({ p, sides })
  }
  return cells
}
function params(n, m) {
  const face = m.replace(/^3/, '')[0]
  const [axis, sign] = faces[rotation[face] || face.toUpperCase()]
  return {
    axis,
    sign,
    angle: (-sign * (m.endsWith("'") ? -1 : m.endsWith('2') ? 2 : 1) * Math.PI) / 2,
    applies: (p) =>
      rotation[face]
        ? true
        : 'MES'.includes(face)
          ? p[axis] === 0
          : p[axis] * sign >=
            (n - 1) / 2 - (m[0] === '3' ? 2 : m.includes('w') || 'rufldb'.includes(face) ? 1 : 0),
  }
}
// Mark the stickers once in the solved frame. The mask then travels with
// each piece, including when a pair is temporarily lifted to the top.
function maskPieces(cells, focus) {
  for (const { sides } of cells) {
    const yellow = sides.some((s) => s.k === 'D')
    const white = sides.some((s) => s.k === 'U')
    for (const sticker of sides) {
      const visible =
        focus === 'F2L'
          ? !yellow
          : focus === 'Cross'
            ? sides.length === 1 || (white && sides.length === 2)
            : focus === 'OLL'
              ? sticker.k === 'D'
              : focus === 'CMLL' || focus === 'COLL'
                ? (yellow && (sides.length === 3 || (sticker.k === 'D' && focus === 'COLL'))) ||
                  sides.length === 1
                : yellow || sides.length === 1
      if (!visible) sticker.k = 'X'
    }
  }
}
export const caseColors = {
  X: '#404040',
  F: '#22c55e',
  L: '#f97316',
  U: '#fff',
  D: '#ffda22',
  R: '#ef343e',
  B: '#2870fa',
}
export const pairView = [0.45, 0.45]
export function states(n, moves, focus) {
  const list = [solved(n)]
  if (focus) maskPieces(list[0], focus)
  for (const m of moves) {
    const { axis, angle, applies } = params(n, m)
    const turn = (p) => rot(p, axis, angle).map((x) => Math.round(x * 2) / 2)
    list.push(
      list
        .at(-1)
        .map((c) =>
          applies(c.p) ? { p: turn(c.p), sides: c.sides.map((s) => ({ ...s, v: turn(s.v) })) } : c,
        ),
    )
  }
  return list
}
export function grid(n, cells) {
  const out = Object.fromEntries(keys.map((k) => [k, []]))
  for (const {
    p: [x, y, z],
    sides,
  } of cells) {
    for (const { k, v } of sides) {
      const f = keys.find((key) => {
        const [a, s] = faces[key]
        return v[a] === s
      })
      const [col, row] = { R: [-z, -y], L: [z, -y], U: [x, z], D: [x, -z], F: [x, -y], B: [-x, -y] }[f]
      out[f][(row + (n - 1) / 2) * n + col + (n - 1) / 2] = k
    }
  }
  return out
}
const mix = (color, v) =>
  'rgb(' +
  [1, 3, 5]
    .map((i) => {
      let x = parseInt(color.slice(i, i + 2), 16)
      return Math.round(x + (v > 0 ? 255 - x : x) * v)
    })
    .join(',') +
  ')'
function path(ctx, ps, r) {
  ctx.beginPath()
  ps.forEach(([x, y], i) => {
    let prev = ps[(i + 3) % 4],
      next = ps[(i + 1) % 4]
    ctx[i ? 'lineTo' : 'moveTo'](x + (prev[0] - x) * r, y + (prev[1] - y) * r)
    ctx.quadraticCurveTo(x, y, x + (next[0] - x) * r, y + (next[1] - y) * r)
  })
  ctx.closePath()
}
export const defaultView = [0.655, 0.48]
export const crossView = [0.54, -0.77]
export function drawCube(ctx, w, h, n, list, moves, time, view = defaultView, focus) {
  const [yaw, pitch] = view
  const index = time == null ? moves.length : Math.min(Math.floor(time), moves.length)
  const t = Math.min(1, Math.max(0, ((time || 0) - index - 0.18) / 0.63))
  const cmd = moves[index] && params(n, moves[index])
  const theta = cmd ? cmd.angle * (0.5 - 0.5 * Math.cos(t * Math.PI)) : 0
  const cam = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)]
  const right = [Math.cos(yaw), 0, -Math.sin(yaw)],
    up = [-Math.sin(yaw) * Math.sin(pitch), Math.cos(pitch), -Math.cos(yaw) * Math.sin(pitch)]
  const sc = (focus ? Math.min(w * 0.55, h * 0.55) : Math.min(w * 0.62, h * 0.85) / 1.57) / n,
    distance = focus ? 14 : n * 7
  const project = (p) => {
    const s = sc / (1 - dot(p, cam) / distance)
    return [w / 2 + s * dot(p, right), h * (focus ? 0.49 : 0.473) - s * dot(p, up)]
  }
  ctx.clearRect(0, 0, w, h)
  if (!focus) {
    ctx.save()
    ctx.translate(w / 2, h * 0.94)
    ctx.scale(sc * n * 0.63, sc * n * 0.064)
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    shadow.addColorStop(0, 'rgba(38,29,104,.22)')
    shadow.addColorStop(0.6, 'rgba(50,44,120,.08)')
    shadow.addColorStop(1, 'rgba(32,28,98,0)')
    ctx.fillStyle = shadow
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  const order = list[index]
    .map((c) => {
      const moving = cmd && cmd.applies(c.p)
      const tr = (v) => (moving ? rot(v, cmd.axis, theta) : v)
      const p = tr(c.p)
      return {
        p,
        tr,
        c,
        depth: dot(p, cam) - dot(p, p) / (2 * distance),
        layer: cmd
          ? 'MES'.includes(moves[index][0])
            ? p[cmd.axis] * Math.sign(cam[cmd.axis])
            : (moving ? 1 : 0) * Math.sign(cam[cmd.axis] * cmd.sign)
          : 0,
      }
    })
    .sort((a, b) => a.layer - b.layer || a.depth - b.depth)
  ctx.lineJoin = 'round'
  for (const { p, tr, c } of order) {
    let visible = [],
      corners = []
    for (const key of keys) {
      const [a, sign] = faces[key],
        v = tr(unit(a).map((x) => x * sign)),
        u = tr(unit((a + 1) % 3)),
        b = tr(unit((a + 2) % 3))
      const center = add(p, v, 0.5)
      if (dot(v, cam) * distance < dot(v, center)) continue
      const color = c.sides.find((side) => side.v[a] === sign)?.k
      const quad = (size, offset = 0) =>
        [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([i, j]) => project(add(add(add(center, v, offset), u, i * size), b, j * size)))
      visible.push({ v, quad, color })
      corners.push(...quad(0.464, -0.036))
    }
    const pc = project(p)
    const pts = corners.sort((a, b) => a[0] - b[0] || a[1] - b[1])
    function hull(ps) {
      let chain = []
      for (const q of ps) {
        while (chain.length >= 2) {
          const [x, y] = chain.at(-2),
            [u, b] = chain.at(-1)
          if ((u - x) * (q[1] - y) > (b - y) * (q[0] - x)) break
          chain.pop()
        }
        chain.push(q)
      }
      return chain.slice(0, -1)
    }
    ctx.beginPath()
    for (const [x, y] of [...hull(pts), ...hull(pts.reverse())]) ctx.lineTo(x, y)
    ctx.closePath()
    ctx.strokeStyle = ctx.fillStyle = focus ? '#000' : '#111322'
    ctx.lineWidth = sc * 0.076
    ctx.stroke()
    ctx.fill()
    for (const { v, quad, color } of visible) {
      if (focus) {
        path(ctx, quad(0.5), 0.045)
        ctx.fillStyle = color ? caseColors[color] : '#080808'
        ctx.fill()
        ctx.lineWidth = Math.max(0.65, sc * 0.087)
        ctx.strokeStyle = '#000'
        ctx.stroke()
        continue
      }
      const north = dot(v, up),
        east = dot(v, right)
      path(ctx, quad(0.497), 0.133)
      ctx.fillStyle = north > 0.5 ? '#343749' : east > 0 ? '#10111c' : '#1c1e29'
      ctx.fill()
      ctx.strokeStyle = 'rgba(0,0,0,.55)'
      ctx.lineWidth = sc * 0.017
      ctx.stroke()
      if (!color) continue
      const base = faces[color][3],
        light = north > 0.5 ? 0.09 : east > 0 ? -0.105 : 0
      const grad = ctx.createLinearGradient(
        pc[0] - sc * 0.3,
        pc[1] - sc * 0.53,
        pc[0] + sc * 0.25,
        pc[1] + sc * 0.52,
      )
      grad.addColorStop(0, mix(base, light + 0.14))
      grad.addColorStop(0.54, mix(base, light))
      grad.addColorStop(1, mix(base, light - 0.065))
      path(ctx, quad(0.448, 0.009), 0.137)
      ctx.fillStyle = grad
      ctx.fill()
      ctx.lineWidth = sc * 0.018
      ctx.strokeStyle = 'rgba(255,255,255,.29)'
      ctx.stroke()
    }
  }
}
export function drawNet(ctx, w, h, n, cells, focus) {
  const colors = grid(n, cells),
    size = Math.min(w / 4.7, h / 3.32),
    gap = size * 0.085,
    tile = size / n
  ctx.clearRect(0, 0, w, h)
  for (const [key, [x, y]] of Object.entries({
    U: [1, 0],
    L: [0, 1],
    F: [1, 1],
    R: [2, 1],
    B: [3, 1],
    D: [1, 2],
  })) {
    const left = (w - size) / 2 + (x - 1.5) * (size + gap),
      top = (h - size) / 2 + (y - 1) * (size + gap)
    ctx.beginPath()
    ctx.roundRect(left - 1, top - 1, size + 2, size + 2, tile * 0.15)
    ctx.fillStyle = focus ? '#000' : '#191d31'
    ctx.fill()
    colors[key].forEach((color, i) => {
      ctx.beginPath()
      ctx.roundRect(
        left + (i % n) * tile + 1,
        top + Math.floor(i / n) * tile + 1,
        tile - 2,
        tile - 2,
        tile * 0.115,
      )
      ctx.fillStyle = focus ? caseColors[color] : faces[color][3]
      ctx.fill()
    })
  }
}
