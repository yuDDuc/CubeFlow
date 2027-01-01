import { grid, states } from './cube.js'

// Grip cues refer to the starting position after setup, with green in front.
export const oll = [
  null,
  'Để hai dải ba ô vàng ở bên trái và bên phải. Mặt trước chỉ có một ô vàng ở giữa hàng trên.',
  'Đặt dải ba ô vàng ở bên phải. Hai ô vàng liền nhau nằm bên trái hàng trên của mặt trước.',
  'Nhìn từ trên xuống, để góc vàng duy nhất ở gần tay trái. Mặt trước có hai ô vàng sát nhau bên phải.',
  'Nhìn từ trên xuống, để góc vàng duy nhất ở gần tay phải. Mặt trước có hai ô vàng sát nhau bên trái.',
  'Đặt khối vuông vàng 2×2 ở góc trên gần tay phải. Mặt trước không có ô vàng.',
  'Đặt khối vuông vàng 2×2 ở góc trên xa tay phải. Hai ô vàng trên mặt trước nằm sát nhau bên trái.',
  'Để góc vàng duy nhất ở gần tay trái. Hai nhánh từ tâm vàng chỉ sang trái và ra sau.',
  'Để góc vàng duy nhất ở gần tay phải. Hai nhánh từ tâm vàng chỉ sang phải và ra sau.',
  'Để góc vàng ở xa tay phải. Ô vàng duy nhất trên mặt trước nằm ở góc trên bên trái.',
  'Để góc vàng ở xa tay phải. Ô vàng duy nhất trên mặt trước nằm ở góc trên bên phải.',
  'Để hai ô vàng sát nhau ở mép trên gần tay trái. Mặt trước có một ô vàng ở góc trên bên phải.',
  'Để hai ô vàng sát nhau ở mép phải, về phía sau. Mặt trước có một ô vàng ở góc trên bên trái.',
  'Đặt vạch vàng nằm ngang trên đỉnh. Góc vàng ở gần tay trái, hai ô vàng mặt trước nằm sát nhau bên phải.',
  'Đặt vạch vàng nằm ngang trên đỉnh. Góc vàng ở gần tay phải, hai ô vàng mặt trước nằm sát nhau bên trái.',
  'Đặt vạch vàng nằm ngang, góc vàng ở gần tay phải. Chỉ ô giữa hàng trên của mặt trước có màu vàng.',
  'Đặt vạch vàng nằm ngang, góc vàng ở xa tay phải. Hai ô vàng mặt trước nằm sát nhau bên trái.',
  'Để ba ô vàng trên đỉnh chạy chéo từ góc sau trái đến góc trước phải.',
  'Đưa cả hàng ba ô vàng về phía bạn. Hai góc vàng trên đỉnh nằm sát mép sau.',
  'Để hai góc vàng trên đỉnh ở mép sau. Mặt trước chỉ có ô vàng ở giữa hàng trên.',
  'Bốn góc và tâm trên đều vàng. Cầm mặt nào ở trước cũng được.',
  'Để hai cặp đèn vàng ở mặt trái và mặt phải. Mặt trước không có ô vàng.',
  'Đặt cặp đèn vàng ở mặt trái. Mặt trước có một ô vàng ở góc trên bên phải.',
  'Quay hai đèn pha về phía bạn. Đó là hai ô vàng ở hai góc trên của mặt trước, cách nhau một ô.',
  'Đặt hàng ba ô vàng dọc mép phải của mặt trên. Ô vàng bên hông gần bạn nằm ở góc trên bên trái.',
  'Để hai góc vàng trên đỉnh nằm chéo nhau, một góc sau trái và một góc trước phải.',
  'Đặt góc vàng duy nhất trên đỉnh ở xa tay trái. Ô vàng ở mặt trước nằm bên trái.',
  'Đặt góc vàng duy nhất trên đỉnh ở gần tay trái. Ô vàng ở mặt trước nằm bên phải.',
  'Để hai cạnh chưa vàng của mặt trên ở mép trước và mép phải, tạo thành chữ L.',
  'Đặt hai góc vàng ở mép sau, nhánh ngang từ tâm vàng chỉ sang trái. Mặt trước không có ô vàng.',
  'Đặt hai góc vàng ở mép sau, nhánh ngang từ tâm vàng chỉ sang phải. Mặt trước không có ô vàng.',
  'Đặt cạnh dài của chữ P dọc mép phải. Hai ô vàng trên mặt trước ở sát nhau bên trái.',
  'Đặt cạnh dài của chữ P dọc mép phải. Ô vàng duy nhất trên mặt trước nằm bên trái.',
  'Đặt cạnh dài của chữ T dọc mép phải. Hai ô vàng trên mặt trước nằm sát nhau bên trái.',
  'Để hai góc vàng ở mép sau và vạch ba ô vàng nằm ngang qua tâm.',
  'Để hình vuông vàng 2×2 ở gần tay phải và ô vàng lẻ ở góc sau trái.',
  'Đặt hai góc vàng theo đường chéo từ sau trái đến trước phải. Mặt trái không có ô vàng.',
  'Để hình vuông vàng 2×2 ở xa tay trái và ô vàng lẻ ở góc trước phải.',
  'Đặt hai góc vàng theo đường chéo từ trước trái đến sau phải. Mặt trước chỉ có ô vàng ở giữa hàng trên.',
  'Để hai ô vàng sát nhau ở mép trước bên phải. Mặt trước không có ô vàng.',
  'Để hai ô vàng sát nhau ở mép trước bên trái. Mặt trước có một ô vàng ở góc trên bên phải.',
  'Đưa hai góc vàng của mặt bên về phía bạn. Trên đỉnh, nhánh ngang từ tâm chỉ sang phải.',
  'Đưa hai góc vàng của mặt bên về phía bạn. Trên đỉnh, nhánh ngang từ tâm chỉ sang trái.',
  'Đặt dải ba ô vàng ở mặt phải. Cạnh dài của chữ P nằm dọc mép trái trên đỉnh.',
  'Đặt dải ba ô vàng ở mặt trái. Cạnh dài của chữ P nằm dọc mép phải trên đỉnh.',
  'Đặt cặp đèn vàng ở mặt trái. Trên đỉnh, cạnh dài của chữ T nằm dọc mép phải.',
  'Đặt dải ba ô vàng ở mặt phải. Mép trái của mặt trên có ba ô vàng liên tiếp.',
  'Đặt cặp đèn vàng ở mặt phải. Hai nhánh từ tâm vàng chỉ sang phải và ra sau.',
  'Đặt cặp đèn vàng ở mặt trái. Hai nhánh từ tâm vàng chỉ sang trái và ra sau.',
  'Đặt dải ba ô vàng ở mặt phải. Hai nhánh từ tâm vàng chỉ sang trái và về phía bạn.',
  'Đặt dải ba ô vàng ở mặt trái. Hai nhánh từ tâm vàng chỉ sang phải và về phía bạn.',
  'Để vạch vàng nằm ngang trên đỉnh. Đặt cặp đèn vàng ở mặt trái.',
  'Để vạch vàng chạy từ trước ra sau trên đỉnh. Đặt dải ba ô vàng ở mặt phải.',
  'Đưa hai đèn vàng về phía bạn. Dải ba ô vàng nằm ở mặt sau.',
  'Đưa dải ba ô vàng về phía bạn. Hai đèn vàng nằm ở mặt sau.',
  'Để vạch vàng chạy từ trước ra sau trên đỉnh. Hai dải ba ô vàng nằm ở hai bên.',
  'Để vạch vàng nằm ngang trên đỉnh. Hai cặp đèn vàng nằm ở hai bên.',
  'Để hai cạnh chưa vàng của mặt trên ở mép trước và mép sau.',
]

const colors = { F: 'xanh lá', B: 'xanh dương', R: 'đỏ', L: 'cam', U: 'trắng', D: 'vàng' }
function pairCue(cells) {
  const piece = (code) =>
    cells.find(
      (c) =>
        c.sides
          .map((s) => s.k)
          .sort()
          .join('') === code,
    )
  const corner = piece('FLU'),
    edge = piece('FL')
  const [x, y, z] = corner.p
  const white = corner.sides.find((s) => s.k === 'U').v
  const direction = white[1]
    ? white[1] > 0
      ? 'lên trên'
      : 'xuống dưới'
    : white[0]
      ? white[0] > 0
        ? 'sang phải'
        : 'sang trái'
      : white[2] > 0
        ? 'về phía bạn'
        : 'ra sau'
  const [a, b, c] = edge.p
  const place =
    y < 0
      ? 'ở khe trước phải'
      : 'ở góc trên ' + (z > 0 ? 'phía trước ' : 'phía sau ') + (x > 0 ? 'bên phải' : 'bên trái')
  const side = a ? (a > 0 ? 'phải' : 'trái') : c > 0 ? 'trước' : 'sau'
  return (
    'Góc trắng–xanh lá–cam ' +
    place +
    ', ô trắng hướng ' +
    direction +
    '. Cạnh xanh lá–cam ' +
    (b === 0 ? 'ở khe trước phải' : 'ở mép ' + side + ' của mặt trên') +
    '.'
  )
}
export function grip(item) {
  const cells = states(3, item.setup).at(-1)
  const g = grid(3, cells)
  const mask = item.mask
  let cue
  if (mask === 'OLL') cue = oll[item.key === 'CFOP' ? 27 : Number(item.name.split(' ')[1])]
  else if (mask === 'F2L') cue = pairCue(cells)
  else if (mask === 'Cross')
    cue =
      'Để mặt có tâm xanh lá hướng về bạn và tâm cam bên phải. Hai cạnh trắng cần đưa xuống nằm ở mép trước và mép phải của mặt trên.'
  else {
    const rows = ['F', 'R', 'B', 'L'].map((face) => g[face].slice(0, 3))
    const dirs = ['trước', 'phải', 'sau', 'trái']
    const corners = mask === 'CMLL' || mask === 'COLL'
    const full = corners ? -1 : rows.findIndex(([a, b, c]) => a === b && a === c)
    const head = rows.findIndex(([a, , c]) => a === c)
    const pair = corners ? -1 : rows.findIndex(([a, b, c]) => a === b || b === c)
    const orient =
      full !== -1
        ? 'Đặt dải ba ô ' + colors[rows[full][0]] + ' ở mặt ' + dirs[full] + '. '
        : head !== -1
          ? 'Đặt hai góc ' + colors[rows[head][0]] + ' cùng màu ở mặt ' + dirs[head] + '. '
          : pair !== -1
            ? 'Để hai ô ' + colors[rows[pair][1]] + ' liền nhau ở mặt ' + dirs[pair] + '. '
            : ''
    const row = corners ? [g.F[0], g.F[2]] : rows[0]
    cue =
      orient +
      (corners ? 'Hai góc trên' : 'Hàng trên cùng') +
      ' của mặt trước từ trái sang phải là ' +
      row.map((k) => colors[k]).join(' – ') +
      '.'
  }
  const ref = grid(3, states(3, item.setup, mask).at(-1))
  return { cue, front: ref.F, right: ref.R }
}
