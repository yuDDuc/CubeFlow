import React, { useState, useMemo, useRef, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Timer as Stopwatch,
  ChartNoAxesColumn,
  BookOpen,
  Sun,
  Moon,
  Settings,
  Grid3X3,
  Copy,
  Shuffle,
  ChevronDown,
  History,
  Ellipsis,
  Plus,
  X,
  Check,
  Trash2,
  Download,
  PencilLine,
  ArrowRight,
  ChevronRight,
  Layers,
  RotateCcw,
  MoveRight,
} from 'lucide-react'
import { Profiles, SwitchUser, Wallpaper, useWallpaper, storageKey } from './Profiles'
import Methods from './Solutions'
import Library from './Library'
import { Backup } from './Backup'
import { opening, faces } from './cube'
import { generate, eventFor, events, hint } from './events'
import { Illustration, Player, IconBtn, download } from './Player'
import { Timer, Metrics, format, score, avg } from './Timer'

function Logo() {
  return (
    <div className="logo">
      <svg viewBox="0 0 42 46" fill="currentColor" aria-hidden="true">
        <path d="M19 1.6a4 4 0 0 1 4 0l15.9 8.7-7.8 4.3L13 4.8z" opacity=".85" />
        <path d="m10.4 6.2 18 9.8-7.4 4.1L3 10.3z" opacity=".85" />
        <path d="M1.7 12.8 19.6 22.6v20.8l-15.8-8.8a4.1 4.1 0 0 1-2.1-3.7v-6.2l11.4 6.2v-3.4L1.7 21.3z" />
        <path
          d="M22.4 22.6 40.3 12.8v8.5l-11.5 6.2v3.4l11.5-6.2V31a4 4 0 0 1-2.1 3.6l-15.8 8.8z"
          fill="#5133d8"
        />
      </svg>
      Cube<span>Flow</span>
    </div>
  )
}
function Empty() {
  return (
    <div className="empty">
      <svg
        viewBox="0 0 122 76"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <ellipse cx="61" cy="70" rx="34" ry="3" fill="currentColor" opacity=".13" stroke="none" />
        <g transform="rotate(14 61 40)">
          <path d="M55 15v-5m10 5v-5m14 12 5-6m-3-3 7 6" />
          <rect x="51" y="4" width="18" height="7" rx="3" fill="var(--lavender)" />
          <circle cx="60" cy="41" r="26" fill="var(--lavender)" />
          <circle cx="60" cy="41" r="20" fill="var(--card)" strokeWidth="2" />
          <path d="M60 25v4m0 24v4m-16-16h4m24 0h4m-16 0 8-9" />
          <circle cx="60" cy="41" r="2" />
        </g>
        <path
          d="M20 24h10M8 36h17m-5 12h6m72-21h8m-4-4v8m-8 22h10m-5-5v10M30 7v7m-3-3h6"
          strokeWidth="2.3"
        />
      </svg>
      <span>Chưa có lượt giải nào</span>
    </div>
  )
}
function delta(r, prev) {
  if (!prev || !r) return null
  const value = score(r) - score(prev)
  return Number.isFinite(value) ? value : null
}
function Difference({ value }) {
  if (value == null) return null
  return (
    <small
      className={'difference ' + (value < 0 ? 'faster' : value > 0 ? 'slower' : '')}
      title="So với lượt trước"
    >
      {value < 0 ? '−' : value > 0 ? '+' : '±'}
      {(Math.abs(value) / 1000).toFixed(2)} s
    </small>
  )
}
const HistoryList = React.memo(function HistoryList({ rows, record }) {
  const [limit, more] = useState(50)
  return (
    <div className="results">
      {rows.slice(0, limit).map((r, i) => (
        <button key={r.id} onClick={() => record(r)}>
          <span>#{rows.length - i}</span>
          <strong>
            {format(score(r))}
            {r.penalty === '+2' && <small> +2</small>}
            <Difference value={delta(r, rows[i + 1])} />
          </strong>
          <span>{r.seq}</span>
          <time>{new Date(r.id).toLocaleTimeString('vi-VN')}</time>
          <ChevronRight />
        </button>
      ))}
      {limit < rows.length && (
        <button style={{ display: 'flex' }} onClick={() => more(limit + 50)}>
          Xem thêm {Math.min(50, rows.length - limit)} lượt
        </button>
      )}
    </div>
  )
})
function Modal({ title, close, children }) {
  const ref = useRef()
  useEffect(() => {
    ref.current.showModal()
    return () => ref.current?.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="inside">
        <div className="modalHeader">
          <h2>{title}</h2>
          <IconBtn title="Đóng" onClick={close}>
            <X />
          </IconBtn>
        </div>
        {children}
      </div>
    </dialog>
  )
}
function Guide({ tryMove }) {
  const sample = ['R', "U'", 'F2', 'L', 'D', 'B']
  return (
    <div className="guide">
      <h3>1. Cầm khối Rubik đã giải</h3>
      <p>
        Đặt mặt trắng lên trên, mặt xanh lá hướng về bạn và mặt đỏ bên phải. Giữ nguyên cách cầm trong
        suốt quá trình trộn.
      </p>
      <p>
        Khi xem cách giải 3×3, giữ tâm xanh lá hướng về bạn và xoay cả khối nửa vòng để tâm trắng xuống
        dưới. CFOP và Cơ bản bắt đầu bằng dấu cộng trắng.
      </p>
      <h3>2. Trộn theo từng bước</h3>
      <p>
        Nhấn phát để xem từ đầu. Bạn cũng có thể chọn một ký hiệu trong dãy để xem riêng bước đó. Chuyển
        sang Ảnh để so sánh cả sáu mặt.
      </p>
      <div className="dictionary">
        {sample.map((m) => (
          <button key={m} onClick={() => tryMove(m[0])}>
            <b>{m[0]}</b>Mặt {faces[m[0]][2]}
          </button>
        ))}
      </div>
      <p>Nhìn thẳng vào mặt cần xoay để xác định chiều. Chọn một mặt ở trên để thử một nước xoay.</p>
      <div className="example">
        <b>R</b> 90° theo chiều kim đồng hồ
      </div>
      <div className="example">
        <b>R'</b> 90° ngược chiều kim đồng hồ
      </div>
      <div className="example">
        <b>R2</b> 180° theo chiều nào cũng được
      </div>
      <p>
        Với 4×4, chữ <b>w</b> nghĩa là xoay hai lớp cùng lúc.
      </p>
      <h3>3. Bấm giờ giải</h3>
      <p>
        Giữ phím Space hoặc chạm giữ số trên đồng hồ. Khi số chuyển xanh, thả ra để bắt đầu giải. Nhấn
        một phím hoặc chạm màn hình để dừng. Esc hủy lượt đang chạy.
      </p>
      <p>
        Bật 15 giây để tập quan sát theo WCA. Nhấn rồi thả Space hoặc chạm đồng hồ để quan sát. Giữ rồi
        thả lần nữa để giải. Đồng hồ báo ở giây 8 và 12. Từ 15 giây cộng 2 giây, từ 17 giây tính DNF.
      </p>
      <p>
        Sau mỗi lượt, web tự tạo dãy trộn mới. Chọn một kết quả trong lịch sử để xem lại dãy cũ hoặc
        chỉnh lỗi +2, DNF.
      </p>
    </div>
  )
}
function Statistics({ rows }) {
  const valid = rows
    .map((r, i) => [rows.length - i, score(r)])
    .filter((x) => isFinite(x[1]))
    .reverse()
  const vals = valid.map((p) => p[1])
  const min = Math.min(...vals),
    max = Math.max(...vals)
  const coords = valid.map(([i, y]) => [
    20 + ((i - 1) * 860) / Math.max(1, rows.length - 1),
    max === min ? 95 : 170 - (145 * (y - min)) / (max - min),
  ])
  return (
    <section className="panel statistics">
      <h2>
        <ChartNoAxesColumn />
        Thống kê phiên
      </h2>
      <Metrics rows={rows} />
      {valid.length ? (
        <>
          <div className="flex">
            <h3>Thời gian giải</h3>
            <span>
              {valid.length} / {rows.length} lượt hợp lệ
            </span>
          </div>
          <div className="graph">
            <span>{format(max)}</span>
            <svg
              viewBox="0 0 900 200"
              preserveAspectRatio="none"
              aria-label="Biểu đồ thời gian theo thứ tự giải"
            >
              {[25, 95, 170].map((y) => (
                <path key={y} d={'M0 ' + y + 'H900'} stroke="var(--line)" strokeDasharray="5 5" />
              ))}
              <polyline
                points={coords.map((p) => p.join(',')).join(' ')}
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              {coords.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={coords.length > 80 ? 2 : 5} fill="currentColor">
                  <title>
                    Lượt {valid[i][0]} · {format(valid[i][1])}
                  </title>
                </circle>
              ))}
            </svg>
            <span>{format(min)}</span>
          </div>
          <div className="flex">
            <span>Trung bình các lượt hợp lệ</span>
            <b>{format(vals.reduce((a, b) => a + b, 0) / vals.length)}</b>
          </div>
        </>
      ) : (
        <Empty />
      )}
      <p>
        Ao5 và Ao12 là trung bình 5 và 12 lượt gần nhất, bỏ một lượt nhanh nhất và một lượt chậm nhất.
        Hai lượt DNF trở lên khiến trung bình là DNF.
      </p>
    </section>
  )
}
const defaults = {
  n: 3,
  event: '333',
  batch: [],
  seq: opening,
  speed: 1,
  hold: 300,
  dark: false,
  inspection: false,
  theme: 'plain',
  last: null,
  rows: [],
  session: 1,
  sessions: [1],
}
function sessionRows(data) {
  return data.rows.filter((r) => r.event === data.event && r.session === data.session)
}

function load(id) {
  try {
    const d = JSON.parse(localStorage.getItem(storageKey(id)) || '{}')
    const event = d.event || String(d.n || 3).repeat(3)
    const state = {
      ...defaults,
      ...d,
      event,
      rows: (d.rows || []).map((r) => ({ ...r, event: r.event || String(r.n).repeat(3) })),
    }
    delete state.easy
    return state
  } catch {
    return { ...defaults, unreadable: true }
  }
}
function App({ accounts }) {
  const { user } = accounts
  const [data, update] = useState(() => load(user.id)),
    [page, setPage] = useState(
      ['#cong-thuc', '#f2l-41', '#oll-23'].includes(location.hash) ? 'library' : 'timer',
    ),
    [menu, setMenu] = useState(''),
    [modal, setModal] = useState(''),
    [msg, setMsg] = useState(''),
    [full, setFull] = useState(''),
    [step, setStep] = useState(-1),
    [version, setVersion] = useState(0),
    [storageError, storageFailed] = useState(false)
  const key = storageKey(user.id)
  const profileRef = useRef(data)
  const attempt = useRef(null)
  const stored = useRef(null)
  const wall = useWallpaper(user.id, data.theme)
  const [draft, setDraft] = useState(''),
    [err, setErr] = useState(''),
    [selected, setSelected] = useState(null)
  const player = useRef(),
    messageTimer = useRef()
  const { n, event, seq, speed, hold, dark, session, sessions, batch } = data
  const label = eventFor(event)[1],
    multi = event === '333mbf',
    isCube = typeof n === 'number'
  const moves = useMemo(() => seq.split(' '), [seq])
  const rows = useMemo(() => sessionRows(data), [data.rows, event, session])

  // Only local actions write. Receiving another tab's snapshot must never echo it back.
  function latest() {
    try {
      const raw = localStorage.getItem(key)
      if (raw !== null && raw !== stored.current) {
        const next = load(user.id)
        if (!next.unreadable) {
          stored.current = raw
          profileRef.current = next
        }
      }
    } catch {
      /* Keep the in-memory session when browser storage is unavailable. */
    }
    return profileRef.current
  }
  function set(change) {
    const base = latest()
    const patch = typeof change === 'function' ? change(base) : change
    const next = { ...base, ...patch }
    if (
      next.session !== base.session ||
      next.event !== base.event ||
      (patch.rows &&
        !Object.hasOwn(patch, 'last') &&
        base.last != null &&
        !patch.rows.some((r) => r.id === base.last))
    ) {
      next.last = sessionRows(next)[0]?.id ?? null
    }
    profileRef.current = next
    update(next)
    if (next.unreadable) return
    try {
      const raw = JSON.stringify(next)
      if (raw !== stored.current) localStorage.setItem(key, raw)
      stored.current = raw
      storageFailed(false)
    } catch {
      storageFailed(true)
    }
  }
  function toast(t) {
    setMsg(t)
    clearTimeout(messageTimer.current)
    messageTimer.current = setTimeout(() => setMsg(''), 2350)
  }
  React.useLayoutEffect(() => {
    function refresh() {
      const previous = profileRef.current
      const next = latest()
      if (previous === next) return
      if (next.seq !== previous.seq || next.event !== previous.event) {
        player.current?.pause()
        setStep(-1)
        setVersion((v) => v + 1)
      }
      setModal((m) => (['result', 'delete', 'clear'].includes(m) ? '' : m))
      update(next)
    }
    function receive(e) {
      if (e.storageArea === localStorage && e.key === key) refresh()
    }
    // Ensure a new profile exists before the first solve, without re-saving on every render.
    try {
      stored.current = localStorage.getItem(key)
      if (stored.current === null) set({})
    } catch {
      storageFailed(true)
    }
    window.addEventListener('storage', receive)
    window.addEventListener('pageshow', refresh)
    return () => {
      window.removeEventListener('storage', receive)
      window.removeEventListener('pageshow', refresh)
    }
  }, [key])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])
  useEffect(() => {
    document.body.classList.toggle('expanded', !!full)
  }, [full])
  useEffect(() => {
    function click(e) {
      if (!e.target.closest('.dropdown')) setMenu('')
      const btn = e.composedPath().find((node) => node.tagName === 'BUTTON')
      if (e.detail && btn) btn.blur()
    }
    function key(e) {
      if (e.key === 'Escape' && !modal) {
        setFull('')
        setMenu('')
      }
    }
    document.addEventListener('click', click)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('click', click)
      document.removeEventListener('keydown', key)
    }
  }, [modal, full, menu])
  function open(name) {
    setMenu('')
    setErr('')
    setModal(name)
    player.current?.pause()
  }
  function close() {
    setModal('')
  }
  function toggle(m) {
    setMenu(menu === m ? '' : m)
  }
  function expand(m) {
    setFull(full ? '' : m)
    if (m === 'timer') player.current?.pause()
  }
  function change(s, patch = {}) {
    setStep(-1)
    setVersion((v) => v + 1)
    set({ seq: s, ...patch })
    setMenu('')
  }
  function nextEvent(code, patch = {}, count = 0) {
    const size = eventFor(code)[2]
    const group =
      code === '333mbf' ? Array.from({ length: count || batch.length || 3 }, () => generate(code)) : []
    change(group[0] || generate(code), { n: size, event: code, batch: group, ...patch })
  }
  function newScramble() {
    nextEvent(event)
  }
  function custom() {
    const tokens = draft
      .trim()
      .replace(/[’‘′]/g, "'")
      .split(/\s+/)
      .map((t) => t[0]?.toUpperCase() + t.slice(1).toLowerCase())
    if (
      tokens.length > 150 ||
      !tokens.every((t) =>
        (n >= 6
          ? /^(?:[URFDLB]w?|3[URFDLB]w)['2]?$/
          : n >= 4
            ? /^[URFDLB]w?['2]?$/
            : /^[URFDLB]['2]?$/
        ).test(t),
      )
    )
      return setErr("Dãy trộn không hợp lệ. Ví dụ R U2 F'")
    change(tokens.join(' '), { last: null })
    close()
    setPage('timer')
  }
  function finish(ms, penalty = '', inspectionMs = null) {
    // Another tab may have changed the selected puzzle while the timer was running.
    const original = attempt.current || { n, event, seq, session, batch }
    attempt.current = null
    const state = latest()
    let id = Date.now()
    const ids = new Set(state.rows.map((r) => r.id))
    while (ids.has(id)) id++
    const row = { ...original, id, ms, penalty, inspectionMs }
    const rows = [row, ...state.rows]
    if (original.event !== state.event || original.session !== state.session) {
      set({ rows })
      toast('Đã lưu lượt giải vào phiên ' + original.session + ' · ' + eventFor(original.event)[1])
    } else if (state.seq !== original.seq) {
      set({ rows, last: id })
    } else {
      nextEvent(original.event, { rows, last: id })
    }
  }
  function pickSession(id) {
    set((d) => ({ session: id, sessions: d.sessions.includes(id) ? d.sessions : [...d.sessions, id] }))
    setMenu('')
  }
  function exportHistory() {
    const content = [
      'Lượt,Ngày,Loại,Thời gian gốc (ms),Phạt,Kết quả,Scramble,Quan sát (ms),Chênh lệch (ms)',
      ...rows
        .slice()
        .reverse()
        .map((r, i) =>
          [
            i + 1,
            new Date(r.id).toISOString(),
            label,
            r.ms,
            r.penalty,
            format(score(r)),
            JSON.stringify(r.batch?.length ? r.batch.join(' | ') : r.seq),
            r.inspectionMs,
            delta(r, rows[rows.length - i]),
          ].join(','),
        ),
    ].join('\r\n')
    download(
      new Blob(['\ufeff' + content], { type: 'text/csv;charset=utf-8' }),
      'CubeFlow-' + event + '-phien-' + session + '.csv',
    )
    setMenu('')
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(seq)
      toast('Đã sao chép dãy trộn')
    } catch {
      setDraft(seq)
      open('custom')
    }
  }
  const record = React.useCallback((r) => {
    setSelected(r)
    open('result')
  }, [])
  const lastRow = rows.find((r) => r.id === data.last)
  useEffect(() => {
    const btn = document.querySelector('.moves .highlight')
    if (!btn) return
    const list = btn.parentElement
    const y = btn.getBoundingClientRect().top - list.getBoundingClientRect().top
    if (y < 0 || y + btn.offsetHeight > list.clientHeight) list.scrollTop += y - list.clientHeight / 2
  }, [step])
  return (
    <>
      <header>
        <div className="wrapper header">
          <Logo />
          <nav>
            <button
              className={page === 'timer' ? 'active' : ''}
              onClick={() => {
                setPage('timer')
              }}
            >
              <Stopwatch />
              Bấm giờ
            </button>
            <button
              className={['library', 'solution'].includes(page) ? 'active' : ''}
              onClick={() => {
                setPage('library')
                setStep(-1)
              }}
            >
              <Layers />
              Cách giải
            </button>
            <button
              className={page === 'stats' ? 'active' : ''}
              onClick={() => {
                setPage('stats')
                setStep(-1)
              }}
            >
              <ChartNoAxesColumn />
              Thống kê
            </button>
            <button onClick={() => open('guide')}>
              <BookOpen />
              Hướng dẫn
            </button>
          </nav>
          <div className="actions topButtons">
            <button
              className="account"
              aria-label="Hồ sơ người chơi"
              title={user.name}
              onClick={() => open('users')}
            >
              <span className="avatar">{user.name[0].toUpperCase()}</span>
              <span>{user.name}</span>
              <ChevronDown />
            </button>
            <IconBtn title={dark ? 'Chế độ sáng' : 'Chế độ tối'} onClick={() => set({ dark: !dark })}>
              {dark ? <Sun /> : <Moon />}
            </IconBtn>
            <IconBtn title="Cài đặt" onClick={() => open('settings')}>
              <Settings />
            </IconBtn>
          </div>
        </div>
      </header>
      <main className="wrapper">
        {page === 'library' ? (
          <Library
            speed={speed}
            setSpeed={(speed) => set({ speed })}
            full={full === 'player'}
            toggleFull={() => expand('player')}
            stars={data.stars || []}
            save={(stars) => set({ stars })}
            solve={() => setPage('solution')}
            toast={toast}
          />
        ) : (
          <>
            {page === 'solution' && (
              <button className="backLibrary" onClick={() => setPage('library')}>
                ← Thư viện công thức
              </button>
            )}
            <section className="panel scramble" aria-label="Dãy trộn Rubik">
              <div className="dropdown">
                <button className="selectType" onClick={() => toggle('type')}>
                  <Grid3X3 />
                  {label}
                  <ChevronDown />
                </button>
                {menu === 'type' && (
                  <div className="menu eventMenu">
                    {events.map(([code, title, size, mode]) => (
                      <button
                        key={code}
                        className={event === code ? 'chosen' : ''}
                        onClick={() => {
                          if (event !== code) {
                            nextEvent(code)
                          }
                          setMenu('')
                        }}
                      >
                        {title}
                        {mode && <small>{mode}</small>}
                        {event === code && <Check />}
                      </button>
                    ))}
                    {isCube && !multi && (
                      <button
                        className="importButton"
                        onClick={() => {
                          setDraft('')
                          open('custom')
                        }}
                      >
                        <PencilLine />
                        Nhập dãy trộn
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div
                className={
                  'moves' + (moves.length > 21 ? ' long' : '') + (n >= 4 || !isCube ? ' wideTurns' : '')
                }
              >
                {moves.map((m, i) => (
                  <button
                    key={i}
                    title={'Bước ' + (i + 1) + ' · ' + hint(n, m)}
                    className={step === i + 1 ? 'highlight' : step > i + 1 ? 'passed' : ''}
                    onClick={() => {
                      if (page !== 'timer') {
                        setPage('timer')
                        setTimeout(() => player.current?.jump(i + 1), 50)
                      } else player.current?.jump(i + 1)
                    }}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div className="actions scrambleActions">
                <IconBtn title="Sao chép dãy trộn" onClick={copy}>
                  <Copy />
                </IconBtn>
                <button className="primary shuffle" onClick={newScramble}>
                  <Shuffle />
                  Trộn mới
                </button>
              </div>
            </section>
            {multi && (
              <div className="batch">
                <span>Khối đang xem</span>
                {batch.map((s, i) => (
                  <button className={s === seq ? 'chosen' : ''} key={i} onClick={() => change(s)}>
                    {i + 1}
                  </button>
                ))}
                <button title="Thêm khối" onClick={() => set({ batch: [...batch, generate(event)] })}>
                  <Plus />
                </button>
                {batch.length > 2 && (
                  <button
                    title="Bớt khối"
                    onClick={() => {
                      const rest = batch.slice(0, -1)
                      change(rest.includes(seq) ? seq : rest[0], { batch: rest })
                    }}
                  >
                    −
                  </button>
                )}
              </div>
            )}
            {page === 'solution' ? (
              <Methods
                label={label}
                key={version}
                {...{ n, moves, speed }}
                full={full === 'player'}
                toggleFull={() => expand('player')}
                goTimer={() => setPage('timer')}
                setSpeed={(speed) => set({ speed })}
              />
            ) : (
              <div className={page === 'timer' ? 'workspace' : 'statsLayout'}>
                {page === 'timer' ? (
                  <>
                    <Timer
                      {...{ hold, rows }}
                      last={lastRow && score(lastRow)}
                      difference={
                        lastRow === rows[0] ? <Difference value={delta(lastRow, rows[1])} /> : null
                      }
                      inspection={data.inspection}
                      allowInspection={!event.endsWith('bf') && event !== '333fm'}
                      toggleInspection={() => set({ inspection: !data.inspection })}
                      onResult={finish}
                      onArm={() => {
                        attempt.current = { n, event, seq, session, batch }
                        player.current?.pause()
                      }}
                      enabled={!(modal || menu || full === 'player')}
                      full={full === 'timer'}
                      toggleFull={() => expand('timer')}
                    />
                    <Player
                      ref={player}
                      key={version}
                      {...{ n, moves, speed, toast }}
                      onStep={setStep}
                      full={full === 'player'}
                      toggleFull={() => expand('player')}
                      setSpeed={(speed) => set({ speed })}
                    />
                  </>
                ) : (
                  <Statistics rows={rows} />
                )}
                <section className="panel history">
                  <div className="flex">
                    <h2>
                      <History />
                      Lịch sử giải <span>{rows.length}</span>
                    </h2>
                    <div className="actions">
                      <div className="dropdown">
                        <button className="session" onClick={() => toggle('sessions')}>
                          Phiên {session} <ChevronDown />
                        </button>
                        {menu === 'sessions' && (
                          <div className="menu right">
                            {sessions.map((id) => (
                              <button key={id} onClick={() => pickSession(id)}>
                                Phiên {id}
                                {id === session && <Check />}
                              </button>
                            ))}
                            <hr />
                            <button onClick={() => pickSession(Math.max(...sessions) + 1)}>
                              <Plus />
                              Tạo phiên mới
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="dropdown">
                        <IconBtn title="Tùy chọn lịch sử" onClick={() => toggle('history')}>
                          <Ellipsis />
                        </IconBtn>
                        {menu === 'history' && (
                          <div className="menu right">
                            <button onClick={() => pickSession(Math.max(...sessions) + 1)}>
                              <Plus />
                              Tạo phiên mới
                            </button>
                            <button disabled={!rows.length} onClick={exportHistory}>
                              <Download />
                              Xuất CSV
                            </button>
                            <button onClick={() => open('backup')}>
                              <Download />
                              Nhập / xuất dữ liệu
                            </button>
                            <button
                              className="danger"
                              disabled={!rows.length}
                              onClick={() => open('clear')}
                            >
                              <Trash2 />
                              Xóa lịch sử phiên
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  {!rows.length ? (
                    <Empty />
                  ) : (
                    <HistoryList key={event + '-' + session} rows={rows} record={record} />
                  )}
                </section>
              </div>
            )}
          </>
        )}
        {(data.unreadable || storageError) && (
          <p role="alert" className="danger">
            Không lưu được hồ sơ. Kiểm tra quyền lưu trữ và dung lượng trình duyệt trước khi đóng.
          </p>
        )}
      </main>
      {modal === 'users' && (
        <Modal title="Hồ sơ người chơi" close={close}>
          <SwitchUser {...accounts} close={close} />
        </Modal>
      )}
      {modal === 'backup' && (
        <Modal title="Nhập / xuất dữ liệu" close={close}>
          <Backup
            {...{ data, accounts, wall, exportHistory, close }}
            merge={(fresh) => {
              const saved = latest().rows
              const seen = new Set(saved.map((r) => r.id))
              const rows = [...saved, ...fresh.filter((r) => !seen.has(r.id))].sort(
                (a, b) => b.id - a.id,
              )
              const recent = rows.find((r) => r.event === fresh[0].event && r.session === session)
              nextEvent(fresh[0].event, { rows, last: recent.id })
              setPage('timer')
              toast('Đã nhập ' + fresh.length + ' lượt vào phiên ' + session)
            }}
          />
        </Modal>
      )}
      {modal === 'guide' && (
        <Modal title="Hướng dẫn cho người mới" close={close}>
          <Guide
            tryMove={(f) => {
              change(f, { n: 3, event: '333', batch: [] })
              setPage('timer')
              close()
              setTimeout(() => player.current?.play(), 60)
            }}
          />
        </Modal>
      )}
      {modal === 'custom' && (
        <Modal title="Nhập dãy trộn" close={close}>
          <p>Mỗi nước cách nhau một dấu cách, tối đa 150 nước.</p>
          <textarea
            aria-label="Dãy trộn"
            placeholder="R U2 F' L2 D B2"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            autoFocus
          />
          {err && <p className="danger">{err}</p>}
          <button className="primary wide" onClick={custom}>
            Dùng dãy trộn
          </button>
        </Modal>
      )}
      {modal === 'settings' && (
        <Modal title="Cài đặt" close={close}>
          <label className="setting">
            Thời gian giữ để bắt đầu
            <select value={hold} onChange={(e) => set({ hold: +e.target.value })}>
              <option value="0">Không cần giữ</option>
              <option value="300">0,3 giây</option>
              <option value="500">0,5 giây</option>
              <option value="1000">1 giây</option>
            </select>
          </label>
          <label className="setting">
            Tốc độ video
            <select value={speed} onChange={(e) => set({ speed: +e.target.value })}>
              {[0.25, 0.5, 0.75, 1, 1.5, 2].map((s) => (
                <option key={s} value={s}>
                  {s}x
                </option>
              ))}
            </select>
          </label>
          <label className="setting">
            Chế độ tối
            <input type="checkbox" checked={dark} onChange={(e) => set({ dark: e.target.checked })} />
          </label>
          <Wallpaper wall={wall} select={(theme) => set({ theme })} />
          <button className="wide secondary" onClick={() => open('backup')}>
            <Download />
            Nhập / xuất dữ liệu
          </button>
          <p>
            Tự lưu vào hồ sơ <b>{user.name}</b> trên trình duyệt này.
          </p>
          <button className="wide primary" onClick={close}>
            Xong
          </button>
        </Modal>
      )}
      {modal === 'result' && selected && (
        <Modal title="Chi tiết lượt giải" close={close}>
          <div className="resultTime">{format(score(selected))}</div>
          <div className="penalties">
            {(selected.ms == null ? ['DNF'] : ['', '+2', 'DNF']).map((value) => (
              <button
                key={value}
                className={selected.penalty === value ? 'chosen' : ''}
                onClick={() => {
                  const edit = { ...selected, penalty: value }
                  setSelected(edit)
                  set((d) => ({ rows: d.rows.map((r) => (r.id === edit.id ? edit : r)) }))
                }}
              >
                {value || 'Hợp lệ'}
              </button>
            ))}
          </div>
          <p>
            {new Date(selected.id).toLocaleString('vi-VN')}
            {selected.ms != null && ' · Gốc ' + format(selected.ms)}
            {selected.inspectionMs != null && ' · Quan sát ' + format(selected.inspectionMs) + ' s'}
          </p>
          <b className="sequence">{selected.seq}</b>
          <Illustration n={selected.n} moves={selected.seq.split(' ')} time={null} image />
          <div className="flex">
            <button className="danger" onClick={() => open('delete')}>
              <Trash2 />
              Xóa lượt
            </button>
            <button
              className="primary"
              onClick={() => {
                change(selected.seq, { batch: selected.batch || [], last: null })
                setPage('timer')
                close()
              }}
            >
              <RotateCcw />
              Trộn lại
            </button>
          </div>
        </Modal>
      )}
      {(modal === 'delete' || modal === 'clear') && (
        <Modal
          title={
            modal === 'delete'
              ? 'Xóa lượt giải này?'
              : 'Xóa ' + rows.length + ' lượt giải ' + label + ' trong phiên ' + session + '?'
          }
          close={close}
        >
          <p>Bạn sẽ không thể khôi phục kết quả đã xóa.</p>
          <div className="flex">
            <button onClick={close}>Hủy</button>
            <button
              className="primary red"
              onClick={() => {
                set((d) => ({
                  rows: d.rows.filter((r) =>
                    modal === 'delete'
                      ? r.id !== selected.id
                      : r.session !== session || r.event !== event,
                  ),
                }))
                close()
              }}
            >
              Xóa
            </button>
          </div>
        </Modal>
      )}
      {msg && (
        <div role="status" className="toast">
          {msg}
        </div>
      )}
    </>
  )
}
createRoot(document.getElementById('root')).render(
  <Profiles>{(accounts) => <App key={accounts.user.id} accounts={accounts} />}</Profiles>,
)
