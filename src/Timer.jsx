import React, { useState, useRef, useEffect } from 'react'
import { Maximize, Minimize, Trophy, Hourglass, X } from 'lucide-react'
import { IconBtn } from './Player'
export function format(ms) {
  if (ms === Infinity) return 'DNF'
  if (ms == null) return '—'
  let t = Math.floor(ms / 10),
    m = Math.floor(t / 6000)
  return (
    (m ? m + ':' : '') +
    String(Math.floor(t / 100) % 60).padStart(m ? 2 : 1, '0') +
    '.' +
    String(t % 100).padStart(2, '0')
  )
}
export function score(r) {
  return r.penalty === 'DNF' ? Infinity : r.ms + (r.penalty === '+2' ? 2000 : 0)
}
export function avg(rows, len) {
  if (rows.length < len) return null
  const nums = rows
    .slice(0, len)
    .map(score)
    .sort((a, b) => a - b)
    .slice(1, -1)
  return Math.round(nums.reduce((a, b) => a + b, 0) / (len - 2) / 10) * 10
}
export function stats(rows) {
  return [
    rows.length ? rows.reduce((best, r) => Math.min(best, score(r)), Infinity) : null,
    avg(rows, 5),
    avg(rows, 12),
  ]
}
export const Metrics = React.memo(function Metrics({ rows }) {
  const [best, five, twelve] = stats(rows)
  return (
    <div className="metrics">
      <div>
        <span>
          <Trophy />
          Tốt nhất
        </span>
        <strong>{format(best)}</strong>
      </div>
      <div title="Trung bình 5 lượt, bỏ lượt nhanh nhất và chậm nhất">
        <span>Ao5</span>
        <strong>{format(five)}</strong>
      </div>
      <div title="Trung bình 12 lượt, bỏ lượt nhanh nhất và chậm nhất">
        <span>Ao12</span>
        <strong>{format(twelve)}</strong>
      </div>
    </div>
  )
})
export function Timer({
  hold,
  rows,
  last,
  onResult,
  onArm,
  enabled,
  full,
  toggleFull,
  inspection,
  allowInspection,
  toggleInspection,
  difference,
}) {
  const wca = inspection && allowInspection
  const [elapsed, showElapsed] = useState(null)
  const inspecting = elapsed != null
  const audio = useRef()
  function cue() {
    const ctx = audio.current
    if (!ctx || ctx.state !== 'running') return
    const note = ctx.createOscillator(),
      volume = ctx.createGain()
    note.frequency.value = 880
    volume.gain.value = 0.09
    volume.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24)
    note.connect(volume).connect(ctx.destination)
    note.start()
    note.stop(ctx.currentTime + 0.25)
  }
  const [phase, setPhase] = useState('idle')
  const digits = useRef(null)
  const session = useRef({ phase: 'idle' }),
    current = useRef()
  current.current = { hold, onResult, onArm, enabled, wca }
  const busy = phase === 'running',
    active = phase !== 'idle'
  function change(value) {
    session.current.phase = value
    setPhase(value)
  }
  function abort() {
    clearTimeout(session.current.wait)
    cancelAnimationFrame(session.current.frame)
    session.current.since = null
    session.current.input = null
    showElapsed(null)
    change('idle')
  }
  function expire() {
    abort()
    current.current.onResult(null, 'DNF', 17000)
  }
  function observe() {
    const s = session.current
    s.since = performance.now()
    change('inspecting')
    let lastSecond = -1
    function tick() {
      if (s.since == null) return
      const ms = performance.now() - s.since
      if (ms >= 17000) return expire()
      const sec = Math.floor(ms / 1000)
      if (sec !== lastSecond) {
        showElapsed(sec)
        if (sec === 8 || sec === 12) cue()
        lastSecond = sec
      }
      s.frame = requestAnimationFrame(tick)
    }
    tick()
  }
  function releaseEarly() {
    const s = session.current
    if (s.since == null) return abort()
    clearTimeout(s.wait)
    s.input = null
    change('inspecting')
  }
  function arm(input) {
    const s = session.current
    if (!current.current.enabled || !['idle', 'inspecting'].includes(s.phase)) return
    s.input = input
    if (s.phase === 'idle') {
      current.current.onArm()
      if (current.current.wca) {
        try {
          audio.current ??= new AudioContext()
          audio.current.resume().catch(() => {})
        } catch {}
        change('uncover')
        return
      }
    }
    change(current.current.hold ? 'holding' : 'ready')
    if (current.current.hold) s.wait = setTimeout(() => change('ready'), current.current.hold)
  }
  function start(input) {
    const s = session.current
    if (input !== s.input) return
    if (s.phase === 'uncover') return observe()
    if (s.phase === 'holding') return releaseEarly()
    if (s.phase !== 'ready') return
    s.start = performance.now()
    s.inspectionMs = s.since == null ? null : Math.floor(s.start - s.since)
    if (s.inspectionMs >= 17000) return expire()
    s.since = null
    cancelAnimationFrame(s.frame)
    showElapsed(null)
    change('running')
    let painted = -1,
      width = 0
    function frame() {
      if (s.phase !== 'running') return
      const ticks = Math.floor((performance.now() - s.start) / 10)
      if (ticks !== painted && digits.current) {
        painted = ticks
        const value = format(ticks * 10)
        digits.current.textContent = value
        if (value.length !== width) {
          width = value.length
          digits.current.style.setProperty('--size', Math.min(34, 143 / width) + 'cqw')
        }
      }
      s.frame = requestAnimationFrame(frame)
    }
    frame()
  }
  function stop() {
    const ms = Math.floor((performance.now() - session.current.start) / 10) * 10
    abort()
    const inspectionMs = session.current.inspectionMs
    current.current.onResult(ms, inspectionMs >= 15000 ? '+2' : '', inspectionMs)
  }
  useEffect(() => {
    function down(e) {
      if (e.repeat || e.altKey || e.metaKey || e.ctrlKey) return
      if (e.code === 'Escape') {
        abort()
        return
      }
      if (session.current.phase === 'running') {
        e.preventDefault()
        stop()
        return
      }
      if (e.code !== 'Space' || !current.current.enabled || e.target.matches('input,select,textarea'))
        return
      if (e.target.closest('button') && e.target.matches(':focus-visible') && e.target.id !== 'digits')
        return
      e.preventDefault()
      arm('key')
    }
    function up(e) {
      if (e.code === 'Space') start('key')
    }
    function pointer(e) {
      if (session.current.phase === 'running') {
        e.preventDefault()
        e.stopPropagation()
        stop()
      }
    }
    function blur() {
      if (['holding', 'ready', 'uncover'].includes(session.current.phase)) releaseEarly()
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('pointerdown', pointer, true)
    window.addEventListener('blur', blur)
    return () => {
      abort()
      audio.current?.close().catch(() => {})
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('pointerdown', pointer, true)
      window.removeEventListener('blur', blur)
    }
  }, [])
  useEffect(() => {
    if (!enabled) abort()
  }, [enabled])
  const number = inspecting
    ? elapsed >= 15
      ? '+2'
      : String(15 - elapsed)
    : format(active ? 0 : (last ?? 0))
  return (
    <section
      className={
        'panel timer ' +
        phase +
        (full ? ' full' : '') +
        (inspecting ? ' inspection' : '') +
        (elapsed >= 15 ? ' overdue' : '')
      }
      aria-label="Đồng hồ"
    >
      <div className="toolbar">
        <span className="status">
          <i />
          {
            {
              idle: 'Sẵn sàng',
              holding: 'Giữ thêm chút nữa',
              ready: 'Thả để bắt đầu',
              running: 'Đang bấm giờ',
              uncover: 'Thả để quan sát',
              inspecting: 'Quan sát',
            }[phase]
          }
        </span>
        <div className="actions">
          {inspecting ? (
            <IconBtn title="Hủy quan sát" onClick={abort}>
              <X />
            </IconBtn>
          ) : (
            <>
              {allowInspection && (
                <button
                  disabled={active}
                  className="inspectSwitch"
                  title="Quan sát 15 giây theo WCA"
                  aria-label="Quan sát 15 giây theo WCA"
                  aria-pressed={wca}
                  onClick={toggleInspection}
                >
                  <Hourglass />
                  15 giây
                </button>
              )}
              <IconBtn
                disabled={active}
                title={full ? 'Thu nhỏ' : 'Phóng to đồng hồ'}
                onClick={toggleFull}
              >
                {full ? <Minimize /> : <Maximize />}
              </IconBtn>
            </>
          )}
        </div>
      </div>
      <button
        id="digits"
        aria-label={wca && !active ? 'Bắt đầu quan sát' : 'Giữ rồi thả để bấm giờ'}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (e.button === 0 && e.isPrimary) {
            e.currentTarget.setPointerCapture(e.pointerId)
            arm(e.pointerId)
          }
        }}
        onPointerUp={(e) => start(e.pointerId)}
        onPointerCancel={() => {
          if (!busy) releaseEarly()
        }}
      >
        <span
          key={busy ? 'live' : 'value'}
          ref={digits}
          className="digits"
          style={{ '--size': Math.min(34, 143 / number.length) + 'cqw' }}
        >
          {number}
        </span>
        {!active && difference}
        <span className="instructions">
          {busy ? (
            'Nhấn phím bất kỳ hoặc chạm để dừng'
          ) : phase === 'uncover' ? (
            'Thả để quan sát'
          ) : phase === 'inspecting' ? (
            <>
              <span className="desktopHint">
                Giữ <kbd>Space</kbd> rồi thả để giải
              </span>
              <span className="touchHint">Chạm giữ rồi thả để giải</span>
            </>
          ) : phase === 'holding' ? (
            'Giữ đến khi số chuyển xanh'
          ) : phase === 'ready' ? (
            'Thả tay để bắt đầu'
          ) : wca ? (
            <>
              <span className="desktopHint">
                Nhấn <kbd>Space</kbd> để quan sát
              </span>
              <span className="touchHint">Chạm để quan sát</span>
            </>
          ) : (
            <>
              <span className="desktopHint">
                Giữ <kbd>Space</kbd> rồi thả để bắt đầu
              </span>
              <span className="touchHint">Chạm giữ đồng hồ rồi thả để bắt đầu</span>
            </>
          )}
        </span>
        {inspecting && (
          <span className="inspectionInfo" role="status">
            {elapsed >= 15
              ? 'Phạt +2 · Còn ' + (17 - elapsed) + ' giây trước DNF'
              : elapsed + ' giây đã qua'}
          </span>
        )}
      </button>
      <Metrics rows={rows} />
    </section>
  )
}
