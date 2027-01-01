import React, {
  useRef,
  useState,
  useLayoutEffect,
  useEffect,
  useMemo,
  useImperativeHandle,
  forwardRef,
} from 'react'
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Maximize,
  Minimize,
  Image,
  Video,
  ChevronDown,
  RotateCcw,
  Download,
  RefreshCcw,
  Palette,
} from 'lucide-react'
import { states, drawCube, drawNet, describe, defaultView } from './cube'
import { Export } from './Export'
import Special from './Special'
import { hint } from './events'
export const IconBtn = ({ title, children, className = '', ...p }) => (
  <button type="button" title={title} aria-label={title} className={'icon ' + className} {...p}>
    {children}
  </button>
)
import { download } from './download'
export { download }
export function Illustration({ n, moves, time, image = false, view = defaultView, setup, ...props }) {
  if (typeof n !== 'number') return <Special {...{ n, moves, time, image, setup }} />
  return <CubeIllustration {...{ n, moves, time, image, view, setup, ...props }} />
}
function CubeIllustration({ n, moves, time, image, view, setup, focus, ...props }) {
  const list = useMemo(
    () => (setup ? states(n, [...setup, ...moves], focus).slice(setup.length) : states(n, moves, focus)),
    [moves, n, setup, focus],
  )
  const canvas = useRef(null)
  const draw = useRef()
  draw.current = () => {
    const el = canvas.current
    if (!el) return
    const w = el.clientWidth,
      h = el.clientHeight,
      r = Math.min(
        2,
        Math.max(1.25, window.devicePixelRatio || 1),
        Math.sqrt(2400000 / Math.max(1, w * h)),
      )
    if (!w || !h) return
    if (el.width !== Math.round(w * r) || el.height !== Math.round(h * r)) {
      el.width = Math.round(w * r)
      el.height = Math.round(h * r)
    }
    const ctx = el.getContext('2d')
    ctx.setTransform(r, 0, 0, r, 0, 0)
    if (image) drawNet(ctx, w, h, n, list[time == null ? moves.length : Math.round(time)], focus)
    else drawCube(ctx, w, h, n, list, moves, time, view, focus)
  }
  // During the pauses on both sides of a turn the frame is identical.
  const frame =
    time == null
      ? null
      : image
        ? Math.round(time)
        : Math.floor(time) + Math.min(0.81, Math.max(0.18, time % 1))
  useLayoutEffect(() => {
    draw.current()
  }, [image, frame, list, view])
  useLayoutEffect(() => {
    const ob = new ResizeObserver(() => draw.current())
    ob.observe(canvas.current)
    return () => ob.disconnect()
  }, [])
  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={image ? 'Sơ đồ sáu mặt Rubik' : 'Mô phỏng Rubik 3D, kéo để xoay góc nhìn'}
      {...props}
    />
  )
}
const duration = 1700
export const Player = forwardRef(function Player(
  {
    n,
    moves,
    onStep,
    full,
    toggleFull,
    speed,
    setSpeed,
    setup,
    initialView = defaultView,
    mask,
    startHint,
  },
  ref,
) {
  const [image, setImage] = useState(false),
    [time, setTime] = useState(setup ? 0 : null),
    [target, setTarget] = useState(null)
  const [view, setView] = useState(initialView),
    drag = useRef(null)
  const [allColors, showColors] = useState(false)
  const focus = allColors ? undefined : mask
  const latest = useRef(setup ? 0 : null)
  const len = moves.length,
    step = Math.ceil(time || 0),
    running = target !== null
  const go = (t) => {
    latest.current = t
    setTime(t)
  }
  const pause = () => setTarget(null)
  function play() {
    if (running) {
      pause()
      return
    }
    if (time == null || time >= len) {
      go(0)
      setView(initialView)
    }
    setTarget(len)
  }
  function jump(i) {
    pause()
    i = Math.max(0, Math.min(len, i))
    if (image || i === 0) {
      go(i)
      return
    }
    go(i - 1 + 0.022)
    setTarget(i)
  }
  useImperativeHandle(ref, () => ({ jump, pause, play }))
  useEffect(() => onStep(time == null ? -1 : step), [step, time == null])
  useEffect(() => {
    if (!running) return
    let start = performance.now(),
      id
    const minFrame = n >= 5 ? 32 : 1000 / 60 - 1
    function tick(now) {
      if (now - start < minFrame) {
        id = requestAnimationFrame(tick)
        return
      }
      const t = Math.min(
        target,
        latest.current + (Math.max(0, Math.min(100, now - start)) * speed) / duration,
      )
      go(t)
      start = now
      if (t >= target) pause()
      else id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [target, speed])
  useEffect(() => {
    function key(e) {
      if (!full || e.target.matches('select,input')) return
      if (e.code === 'Space') {
        e.preventDefault()
        if (!e.repeat) image ? jump(step + 1) : play()
      }
      if (e.code === 'ArrowRight') jump(step + 1)
      if (e.code === 'ArrowLeft') jump(step - 1)
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  })
  function toggle(v) {
    if (v === image) return
    pause()
    setImage(v)
    if (time !== null) go(step)
  }
  function save() {
    const el = document.createElement('canvas')
    el.width = 1440
    el.height = 1160
    const g = el.getContext('2d')
    drawNet(
      g,
      1440,
      1050,
      n,
      states(n, [...(setup || []), ...moves.slice(0, time === null ? len : step)], focus).at(-1),
      focus,
    )
    g.globalCompositeOperation = 'destination-over'
    g.fillStyle = focus ? '#101115' : '#f4f5ff'
    g.fillRect(0, 0, 1440, 1160)
    g.globalCompositeOperation = 'source-over'
    g.fillStyle = focus ? '#fafafa' : '#171930'
    g.font = 'bold 30px Arial'
    g.textAlign = 'center'
    const seq = moves.slice(0, time === null ? len : step)
    for (let i = 0; i < seq.length; i += 20)
      g.fillText(seq.slice(i, i + 20).join('  '), 720, 1070 + i * 1.9)
    el.toBlob((blob) => download(blob, 'CubeFlow-' + n + 'x' + n + '.png'))
  }
  function pointer(e) {
    if (image) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, v: view }
  }
  function rotate(e) {
    const d = drag.current
    if (!d || image) return
    setView([
      d.v[0] - (e.clientX - d.x) * 0.012,
      Math.max(-1.565, Math.min(1.565, d.v[1] + (e.clientY - d.y) * 0.012)),
    ])
  }
  const done = time >= len,
    sliderTime = time ?? (image ? len : 0)
  const showCaption = time !== null && (!done || image === false)
  const intro =
    startHint ||
    (setup
      ? n === 3
        ? 'Trắng ở dưới, xanh lá ở trước'
        : 'Trạng thái trước khi giải'
      : typeof n === 'number'
        ? 'Mặt trắng ở trên, mặt xanh lá ở trước'
        : 'Trạng thái trước khi trộn')
  return (
    <section
      className={'panel player' + (full ? ' full' : '')}
      aria-label={setup ? 'Hướng dẫn giải' : 'Hướng dẫn trộn'}
    >
      <div className={'stage' + (showCaption ? ' captioned' : '') + (focus ? ' focusedCube' : '')}>
        <div className="toolbar">
          <div className="tabs">
            <button onClick={() => toggle(false)} className={!image ? 'chosen' : ''}>
              <Video />
              Video
            </button>
            <button onClick={() => toggle(true)} className={image ? 'chosen' : ''}>
              <Image />
              Ảnh
            </button>
          </div>
          <div className="actions">
            {mask && (
              <IconBtn
                title={focus ? 'Hiện đủ màu' : 'Làm xám các ô không cần thiết'}
                aria-pressed={allColors}
                onClick={() => showColors(!allColors)}
              >
                <Palette />
              </IconBtn>
            )}
            {!image && view !== initialView && (
              <IconBtn title="Góc nhìn ban đầu" onClick={() => setView(initialView)}>
                <RefreshCcw />
              </IconBtn>
            )}
            {typeof n === 'number' &&
              (image ? (
                <IconBtn title="Tải ảnh PNG" onClick={save}>
                  <Download />
                </IconBtn>
              ) : (
                <Export {...{ moves, n, setup, speed, initialView, intro, focus }} />
              ))}
            <IconBtn title={full ? 'Thu nhỏ' : 'Phóng to hướng dẫn'} onClick={toggleFull}>
              {full ? <Minimize /> : <Maximize />}
            </IconBtn>
          </div>
        </div>
        <Illustration
          {...{ n, moves, time, image, view, setup, focus }}
          onPointerDown={pointer}
          onPointerMove={rotate}
          onLostPointerCapture={() => (drag.current = null)}
          className={image ? 'flat' : 'model'}
        />
        {showCaption && (
          <div className="caption">
            {step ? (
              <>
                <b>{moves[step - 1]}</b> {hint(n, moves[step - 1])}
              </>
            ) : (
              intro
            )}
          </div>
        )}
      </div>
      <div className="playbar">
        <input
          aria-label="Tua từng bước"
          className="progress"
          type="range"
          value={sliderTime}
          min="0"
          max={len}
          step={running ? 0.001 : 1}
          style={{ '--progress': (sliderTime / len) * 100 + '%' }}
          onChange={(e) => {
            pause()
            go(Math.round(+e.target.value))
            e.target.blur()
          }}
        />
        <div className="transport">
          <span>
            Bước <strong>{image && time == null ? len : step}</strong> / {len}
          </span>
          <div className="actions transportButtons">
            <IconBtn
              title="Bước trước"
              disabled={!step && !(image && time == null)}
              onClick={() => {
                pause()
                go((time == null ? len : step) - 1)
              }}
            >
              <SkipBack />
            </IconBtn>
            {image ? (
              <IconBtn className="primary" title="Xem lại từ đầu" onClick={() => go(0)}>
                <RotateCcw />
              </IconBtn>
            ) : (
              <IconBtn
                className="primary"
                title={running ? 'Tạm dừng' : done ? 'Phát lại' : 'Phát video'}
                onClick={play}
              >
                {running ? (
                  <Pause fill="currentColor" />
                ) : done ? (
                  <RotateCcw />
                ) : (
                  <Play fill="currentColor" />
                )}
              </IconBtn>
            )}
            <IconBtn
              title="Bước tiếp"
              disabled={done || (image && time == null)}
              onClick={() => jump(step + 1)}
            >
              <SkipForward />
            </IconBtn>
          </div>
          {image ? (
            <button className="small" onClick={() => go(len)}>
              Ảnh cuối
            </button>
          ) : (
            <label className="speed">
              {speed}x<ChevronDown />
              <select aria-label="Tốc độ phát" value={speed} onChange={(e) => setSpeed(+e.target.value)}>
                {[0.25, 0.5, 0.75, 1, 1.5, 2].map((v) => (
                  <option key={v} value={v}>
                    {v}x
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>
    </section>
  )
})
