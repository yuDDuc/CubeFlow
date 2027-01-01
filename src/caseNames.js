// Use the catalog ID as the title unless the case has an attested name.
// Vietnamese OLL group names and alternative terms:
// https://rubikonline.vn/57-cong-thuc-oll-tao-mat-vang-cfop/
// https://anim.vn/giai-nhanh/37-cfop-full-oll/
// https://anim.vn/giai-nhanh/28-cfop-t6-2look-oll/
// https://cubestudy.vn/hoc/cong-thuc-oll/
const ollNames = {
  1: ['Runway'],
  2: ['Zamboni'],
  20: ['X (Checkers)'],
  21: ['Chữ H', 'Double Sune'],
  22: ['Pi', 'Bruno'],
  23: ['Chữ U (Đèn pha)', 'Headlights'],
  24: ['Chữ T', 'Chameleon'],
  25: ['Cái nơ (L)', 'Bowtie Chữ L'],
  26: ['Anti-Sune'],
  27: ['Sune'],
  28: ['Stealth'],
  33: ['Chữ T', 'Sexy Sledge'],
  45: ['Chữ T', "F sexy F'"],
  57: ['Chữ H (Mummy)'],
}
const ollGroups = {
  dot: 'Chấm',
  square: 'Hình vuông',
  'fish-shape': 'Con cá',
  'knight-shape': 'Chữ L lớn',
  cross: 'Chữ thập',
  'corners-oriented': 'Bốn góc vàng',
  'awkward-shape': 'Cờ lê',
  'l-shape': 'Chữ L nhỏ',
  't-shape': 'Chữ T',
  'i-shape': 'Chữ I',
  'c-shape': 'Chữ C',
  'p-shape': 'Chữ P',
  'w-shape': 'Chữ W',
}
const extraTerms = {
  'knight-shape': 'Nước mã Quân mã',
  'awkward-shape': 'Hình khó',
  cross: 'Dấu cộng OCLL',
  dot: 'Không có cạnh vàng',
}
const cfop = {
  Cross: 'Dấu cộng trắng',
  F2L: 'Hai tầng đầu',
  OLL: 'Định hướng tầng cuối',
  PLL: 'Hoán vị tầng cuối',
}
// F2L numbering differs across publications. Keep CubeFlow's existing IDs.
// https://rubikonline.vn/f2l-41-cong-thuc-day-du-tang-2-rubik/
// https://rubikstore.vn/41-cong-thuc-f2l-nang-cao-cong-thuc-rubik-nang-cao
const f2l = {
  'Free Pairs': 'F2L cơ bản',
  'Connected Pairs': 'Góc và cạnh kề nhau',
  'Disconnected Pairs': 'Góc và cạnh tách rời',
  'Corner In Slot': 'Góc dưới, cạnh trên',
  'Edge In Slot': 'Cạnh dưới, góc trên',
  'Pieces In Slot': 'Góc và cạnh ở dưới',
}
// https://rubikstore.vn/21-cong-thuc-pll-cong-thuc-rubik-nang-cao
// https://rubikonline.vn/42-cong-thuc-coll/
// https://rubikonline.vn/cmll-method
// https://rubikonline.vn/cong-thuc-zbll-chu-t
const groups = {
  s: 'Sune',
  as: 'Anti-Sune',
  sune: 'Sune',
  antisune: 'Anti-Sune',
  pi: 'Pi',
  l: 'L',
  u: 'U',
  t: 'T',
  h: 'H',
  o: 'O',
}
export function caseName(key, raw, set) {
  if (key === 'CFOP') return { group: cfop[raw], alias: cfop[raw], terms: set }
  if (key === 'F2L') return { group: f2l[set] }
  if (key === 'OLL') {
    const id = Number(raw.split(' ')[1])
    const group = set === 'lightning-bolt' ? (id < 13 ? 'Tia chớp nhỏ' : 'Tia chớp lớn') : ollGroups[set]
    const [alias, other] = ollNames[id] || []
    return {
      group,
      alias: alias === group ? undefined : alias,
      terms: [other, extraTerms[set]].join(' '),
    }
  }
  if (key === 'PLL' || raw.startsWith('PLL ')) {
    const code = raw.replace('PLL ', '')
    const group =
      key === 'ZBLL'
        ? 'PLL'
        : set === 'edge-swap'
          ? 'Hoán vị góc'
          : set === 'epll'
            ? 'Hoán vị cạnh'
            : code.startsWith('G')
              ? 'G perm'
              : 'Hoán vị cả góc và cạnh'
    return { group, terms: code + ' perm' }
  }
  const family = groups[set.toLowerCase().replaceAll(' ', '')]
  return { group: 'Nhóm ' + family, terms: family }
}
