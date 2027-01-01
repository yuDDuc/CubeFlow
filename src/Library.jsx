import React, { useMemo, useRef, useState, useEffect, useLayoutEffect } from 'react'
import {
  Search,
  Star,
  Copy,
  ChevronRight,
  ChevronLeft,
  Shuffle,
  BookOpen,
  ArrowRight,
  Play,
} from 'lucide-react'
import { Player, IconBtn, Illustration } from './Player'
import { states, grid, inverse, faces, describe, pairView, caseColors } from './cube'
import { grip } from './grip'
import { caseName } from './caseNames'
import db from './algs.json'

const sections = {
  CFOP: 'Tập theo bốn chặng từ dấu cộng trắng đến hoàn thành khối.',
  F2L: 'Ghép góc trắng và cạnh tương ứng vào khe trước bên phải.',
  OLL: 'Đưa tất cả các ô vàng lên mặt trên, giữ nguyên hai tầng dưới.',
  PLL: 'Hoán vị tầng cuối sau khi đã hoàn thành mặt vàng.',
  ZBLL: 'Giải tầng cuối khi cả bốn cạnh đã hướng vàng lên trên.',
  COLL: 'Định hướng và hoán vị góc khi các cạnh trên đã đúng hướng.',
  CMLL: 'Giải bốn góc tầng trên sau khi dựng hai khối Roux.',
}
const cfop = [
  ['Cross', 'Dấu cộng trắng', 'F2 R2'],
  ['F2L', 'Ghép cặp đầu tiên', db.F2L[0][2]],
  ['OLL', 'Định hướng tầng cuối', db.OLL[26][2]],
  ['PLL', 'Hoán vị tầng cuối', db.PLL.find((x) => x[0] === 'T')[2]],
]
const library = {}
function getCases(key) {
  if (library[key]) return library[key]
  const cases =
    key === 'CFOP'
      ? cfop
      : key === 'ZBLL'
        ? [...db.ZBLL, ...db.PLL.map(([name, , alg]) => ['PLL ' + name, 'PLL', alg])]
        : db[key]
  library[key] = cases.map(([raw, set, alg], i) => {
    const name = key === 'PLL' ? 'PLL ' + raw : ['CMLL', 'COLL'].includes(key) ? key + ' ' + raw : raw
    const moves = alg.split(' ')
    const setup = ['z2', ...inverse(moves)]
    const title = caseName(key, raw, set)
    return {
      key,
      mask: key === 'CFOP' ? name : key,
      id: key + '-' + i,
      name,
      ...title,
      searchText: clean([name, title.group, title.alias, title.terms, set, alg].join(' ')),
      alg,
      moves,
      setup,
    }
  })
  return library[key]
}
const preferred = {
  CFOP: 0,
  F2L: 0,
  OLL: 26,
  PLL: db.PLL.findIndex((c) => c[0] === 'T'),
  ZBLL: 0,
  COLL: 0,
  CMLL: 0,
}
const llView = [0.58, 0.72]
const whiteDown = ['z2']
function GripFace({ tiles, label }) {
  return (
    <div className="gripFace">
      <svg viewBox="0 0 36 36" aria-hidden="true">
        {tiles.map((color, i) => (
          <rect
            key={i}
            x={(i % 3) * 12 + 0.85}
            y={Math.floor(i / 3) * 12 + 0.85}
            width="10.3"
            height="10.3"
            rx="1"
            fill={caseColors[color]}
          />
        ))}
      </svg>
      <span>{label}</span>
    </div>
  )
}
function GripNote({ item, setup }) {
  const { cue, front, right } = useMemo(() => grip(item), [item])
  return (
    <div className="gripNote">
      <div className="gripFaces">
        <GripFace label="Trước" tiles={setup ? Array(9).fill('F') : front} />
        <GripFace label="Phải" tiles={setup ? Array(9).fill('L') : right} />
      </div>
      <div className="gripText">
        <strong>
          <i /> {setup ? 'Cầm khối đã giải, tâm vàng ở trên' : 'Giữ tâm vàng ở trên'}
        </strong>
        <p>
          {setup
            ? 'Để mặt xanh lá hướng về bạn, mặt cam bên phải. Làm xong setup, giữ nguyên cách cầm để giải.'
            : cue}
        </p>
      </div>
    </div>
  )
}
const Diagram = React.memo(function Diagram({ item }) {
  const { setup, key, name } = item
  const g = useMemo(() => grid(3, states(3, setup).at(-1)), [setup])
  if (key === 'F2L' || name === 'F2L' || name === 'Cross')
    return (
      <div className="algMini">
        <Illustration
          n={3}
          moves={setup}
          time={null}
          focus={item.mask}
          view={name === 'Cross' ? [0.6, -0.78] : pairView}
        />
      </div>
    )
  const oll = key === 'OLL' || name === 'OLL'
  function tile(color, x, y, w, h, id) {
    const fill = oll && color !== 'D' ? '#dfe1eb' : color === 'D' ? '#ffd43b' : faces[color][3]
    return (
      <rect
        key={id}
        x={x}
        y={y}
        width={w}
        height={h}
        rx="1.3"
        fill={fill}
        stroke={oll && color !== 'D' ? '#c9ccda' : '#34344a'}
        strokeWidth=".72"
      />
    )
  }
  return (
    <svg className="algDiagram" viewBox="0 0 52 52" aria-label={'Nhận diện ' + name} role="img">
      {g.U.map((c, i) => tile(c, 8 + (i % 3) * 12, 8 + Math.floor(i / 3) * 12, 11.6, 11.6, i))}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          {tile(g.B[2 - i], 8 + 12 * i, 1, 11.6, 4.8, 'b')}
          {tile(g.F[i], 8 + 12 * i, 46, 11.6, 4.8, 'f')}
          {tile(g.L[i], 1, 8 + 12 * i, 4.8, 11.6, 'l')}
          {tile(g.R[2 - i], 46, 8 + 12 * i, 4.8, 11.6, 'r')}
        </g>
      ))}
    </svg>
  )
})
function clean(s) {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f\s-]/g, '')
    .toLowerCase()
    .replaceAll('đ', 'd')
}
export default function Library({ speed, setSpeed, full, toggleFull, stars, save, solve, toast }) {
  const preview = location.hash === '#f2l-41'
  const [section, choose] = useState(preview ? 'F2L' : 'OLL'),
    [query, search] = useState(''),
    [group, filter] = useState(''),
    [only, show] = useState(false)
  const [selected, pick] = useState(() =>
      preview ? getCases('F2L')[40] : getCases('OLL')[location.hash === '#oll-23' ? 22 : 26],
    ),
    [step, setStep] = useState(0)
  const player = useRef(),
    list = useRef()
  const cases = getCases(section)
  const [limit, more] = useState(36)
  const matched = useMemo(
    () =>
      cases.filter(
        (c) =>
          (!only || stars.includes(c.id)) &&
          (!group || group === c.group) &&
          c.searchText.includes(clean(query)),
      ),
    [section, only, stars, group, query],
  )
  const index = matched.indexOf(selected)
  const item = index < 0 ? matched[0] : selected
  // z2 sets the renderer's grip. The user already holds yellow up and green forward.
  const setupMoves = useMemo(() => item?.setup.slice(1), [item])
  const [setupCase, setSetupCase] = useState(null)
  const showingSetup = !!setupMoves && setupCase === item
  const pending = useRef(null)
  useLayoutEffect(() => {
    if (setupCase && setupCase !== item) setSetupCase(null)
    if (pending.current) {
      const { target, move } = pending.current
      pending.current = null
      if (target === item) move == null ? player.current.play() : player.current.jump(move)
    }
  }, [item, showingSetup])
  function previewMove(setup, move) {
    if (setup === showingSetup) return player.current.jump(move)
    pending.current = { target: item, move }
    setSetupCase(setup ? item : null)
  }
  const position = Math.max(0, index)
  useEffect(() => {
    function reveal() {
      const el = list.current?.querySelector('[aria-current=true]')
      if (!el) return
      const box = list.current
      if (
        el.offsetTop < box.scrollTop ||
        el.offsetTop + el.offsetHeight > box.scrollTop + box.clientHeight
      )
        box.scrollTop = el.offsetTop - (box.clientHeight - el.offsetHeight) / 2
      if (
        el.offsetLeft < box.scrollLeft ||
        el.offsetLeft + el.offsetWidth > box.scrollLeft + box.clientWidth
      )
        box.scrollLeft = el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2
    }
    reveal()
    window.addEventListener('resize', reveal)
    return () => window.removeEventListener('resize', reveal)
  }, [item, matched])
  function change(key) {
    choose(key)
    search('')
    filter('')
    show(false)
    pick(getCases(key)[preferred[key]])
    more(36)
  }
  function move(i) {
    const next = (i + matched.length) % matched.length
    more(Math.max(limit, next + 1))
    pick(matched[next])
  }
  async function copy(setup = false) {
    const text = setup ? setupMoves.join(' ') : item.alg
    try {
      await navigator.clipboard.writeText(text)
      toast('Đã sao chép ' + (setup ? 'setup ' : '') + item.name)
    } catch {
      window.prompt(setup ? 'Sao chép setup' : 'Sao chép công thức', text)
    }
  }
  const starred = item && stars.includes(item.id)
  return (
    <div className="library">
      <div className="libTitle flex">
        <h1>
          Thư viện công thức <small>3×3</small>
        </h1>
        <button onClick={solve}>
          <Shuffle />
          Giải dãy trộn hiện tại
          <ArrowRight />
        </button>
      </div>
      <div className="libTabs">
        {Object.keys(sections).map((key) => (
          <button
            title={sections[key]}
            aria-pressed={section === key}
            key={key}
            onClick={() => change(key)}
          >
            {key === 'CFOP' && <BookOpen />}
            {key}
            {key !== 'CFOP' && <small>{db[key].length + (key === 'ZBLL' ? db.PLL.length : 0)}</small>}
          </button>
        ))}
      </div>
      <div className="libColumns">
        <div className="panel catalog">
          <div className="algFilters">
            <label>
              <Search />
              <input
                type="search"
                aria-label="Tìm công thức"
                placeholder="Tìm tên hoặc công thức"
                value={query}
                onInput={(e) => {
                  search(e.target.value)
                  more(36)
                }}
              />
            </label>
            <IconBtn
              title={only ? 'Hiện tất cả' : 'Chỉ hiện đã lưu'}
              aria-pressed={only}
              onClick={() => show(!only)}
            >
              <Star fill={only ? 'currentColor' : 'none'} />
            </IconBtn>
          </div>
          <div className="algGroup flex">
            <select
              aria-label="Nhóm công thức"
              value={group}
              onChange={(e) => {
                filter(e.target.value)
                more(36)
              }}
            >
              <option value="">Tất cả nhóm</option>
              {[...new Set(cases.map((c) => c.group))].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <span>
              {matched.length} {section === 'CFOP' ? 'chặng' : 'trường hợp'}
            </span>
          </div>
          <div className="algList" ref={list}>
            {matched.slice(0, Math.max(limit, index + 1)).map((c) => (
              <button key={c.id} aria-current={item === c ? 'true' : 'false'} onClick={() => pick(c)}>
                <Diagram item={c} />
                <span>
                  <strong>{c.alias || c.name}</strong>
                  <small>
                    {c.alias ? c.name : c.group}
                    <span> · {c.moves.length} nước</span>
                  </small>
                </span>
                {stars.includes(c.id) && <Star fill="currentColor" className="gold" />}
                <ChevronRight />
              </button>
            ))}
            {matched.length > Math.max(limit, index + 1) && (
              <button className="loadAlgs" onClick={() => more(Math.max(limit, index + 1) + 36)}>
                Xem thêm
              </button>
            )}
          </div>
        </div>
        {item ? (
          <section className="panel algDetails hasSetup">
            <div className="algHeading flex">
              <div>
                <h2>
                  {showingSetup && 'Setup · '}
                  {item.name}
                  {' · '}
                  {item.alias || item.group}
                </h2>
              </div>
              <div className="actions">
                <IconBtn
                  title="Trường hợp trước"
                  disabled={matched.length === 1}
                  onClick={() => move(position - 1)}
                >
                  <ChevronLeft />
                </IconBtn>
                <IconBtn
                  title="Trường hợp tiếp theo"
                  disabled={matched.length === 1}
                  onClick={() => move(position + 1)}
                >
                  <ChevronRight />
                </IconBtn>
              </div>
            </div>
            <GripNote item={item} setup={showingSetup} />
            <Player
              key={item.id + (showingSetup ? '-setup' : '')}
              ref={player}
              n={3}
              moves={showingSetup ? setupMoves : item.moves}
              setup={showingSetup ? whiteDown : item.setup}
              mask={item.mask}
              startHint={
                showingSetup
                  ? 'Setup · Xanh lá hướng về bạn'
                  : 'Bắt đầu bằng ' + item.moves[0] + ' · ' + describe(item.moves[0])
              }
              initialView={
                item.name === 'Cross' ? [0.62, -0.72] : item.mask === 'F2L' ? pairView : llView
              }
              onStep={setStep}
              {...{ speed, setSpeed, full, toggleFull }}
            />
            <div className="algBottom">
              <div className="flex">
                <h3>
                  Công thức <small>· {item.moves.length} nước</small>
                </h3>
                <div className="actions">
                  <IconBtn title="Sao chép công thức" onClick={() => copy()}>
                    <Copy />
                  </IconBtn>
                  <button
                    className={'saveAlg ' + (starred ? 'saved' : '')}
                    aria-pressed={starred}
                    onClick={() =>
                      save(starred ? stars.filter((id) => id !== item.id) : [...stars, item.id])
                    }
                  >
                    <Star fill={starred ? 'currentColor' : 'none'} />
                    {starred ? 'Đã lưu' : 'Lưu'}
                  </button>
                </div>
              </div>
              <div className="formula">
                {item.moves.map((m, i) => (
                  <button
                    key={i}
                    className={!showingSetup && step === i + 1 ? 'chosen' : ''}
                    title={describe(m)}
                    onClick={() => previewMove(false, i + 1)}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div className="caseSetup">
                <div className="flex">
                  <h3>
                    Setup <small>· {setupMoves.length} nước</small>
                  </h3>
                  <div className="actions">
                    <IconBtn title="Sao chép setup" onClick={() => copy(true)}>
                      <Copy />
                    </IconBtn>
                    <button className="saveAlg" onClick={() => previewMove(!showingSetup)}>
                      <Play />
                      {showingSetup ? 'Xem giải' : 'Xem setup'}
                    </button>
                  </div>
                </div>
                <div className="formula">
                  {setupMoves.map((m, i) => (
                    <button
                      key={i}
                      className={showingSetup && step === i + 1 ? 'chosen' : ''}
                      title={describe(m)}
                      onClick={() => previewMove(true, i + 1)}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <p>
                  Từ khối đã giải, để mặt vàng ở trên và xanh lá hướng về bạn. Sau setup, giữ nguyên khối
                  để giải.
                </p>
              </div>
            </div>
          </section>
        ) : (
          <section className="panel empty">
            <Star />
            <h3>{only ? 'Chưa có công thức đã lưu phù hợp' : 'Không tìm thấy công thức'}</h3>
            <button className="primary" onClick={() => change(section)}>
              Xem tất cả {section}
            </button>
          </section>
        )}
      </div>
    </div>
  )
}
