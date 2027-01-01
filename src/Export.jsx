import React, { useRef, useState, useEffect } from 'react'
import { Download, X } from 'lucide-react'
import { drawCube, states, describe } from './cube'
import { download } from './download'
const type =
  typeof MediaRecorder !== 'undefined' &&
  HTMLCanvasElement.prototype.captureStream &&
  ['video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find((t) => MediaRecorder.isTypeSupported(t))
export function Export({ moves, n, setup, speed, initialView, intro, focus }) {
  const [percent, setPercent] = useState(null)
  const job = useRef(null)
  useEffect(
    () => () => {
      job.current?.()
    },
    [],
  )
  if (!type) return null
  function create() {
    if (job.current) {
      job.current()
      setPercent(null)
      return
    }
    const canvas = document.createElement('canvas')
    canvas.width = 960
    canvas.height = 800
    const ctx = canvas.getContext('2d'),
      chunks = []
    const list = states(n, [...(setup || []), ...moves], focus).slice(setup?.length || 0)
    const stream = canvas.captureStream(25)
    let rec,
      stopped = false,
      id,
      elapsed = 0,
      prev = performance.now()
    function cancel() {
      stopped = true
      clearTimeout(id)
      if (rec?.state === 'recording') rec.stop()
      stream.getTracks().forEach((t) => t.stop())
      job.current = null
    }
    job.current = cancel
    function fail() {
      cancel()
      setPercent('Lỗi')
      setTimeout(() => setPercent(null), 2500)
    }
    try {
      rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 3200000 })
      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data)
      }
      rec.onerror = fail
      rec.onstop = () => {
        if (stopped) return
        if (!chunks.length) return fail()
        download(
          new Blob(chunks, { type }),
          'CubeFlow-' + n + 'x' + n + (type.includes('webm') ? '.webm' : '.mp4'),
        )
        cancel()
        setPercent(null)
      }
      rec.start()
      function frame() {
        if (stopped) return
        const now = performance.now()
        elapsed += Math.min(100, now - prev)
        prev = now
        const t = Math.min(moves.length, Math.max(0, ((elapsed - 850) * speed) / 1700)),
          step = Math.ceil(t)
        ctx.clearRect(0, 0, 960, 800)
        ctx.save()
        ctx.translate(0, 65)
        drawCube(ctx, 960, 600, n, list, moves, t, initialView, focus)
        ctx.restore()
        ctx.globalCompositeOperation = 'destination-over'
        ctx.fillStyle = focus ? '#101115' : '#f3f2ff'
        ctx.fillRect(0, 0, 960, 800)
        ctx.globalCompositeOperation = 'source-over'
        ctx.font = 'bold 32px Arial'
        ctx.textAlign = 'left'
        ctx.fillStyle = focus ? '#b9adff' : '#6647ef'
        ctx.fillText('CubeFlow', 36, 52)
        ctx.textAlign = 'right'
        ctx.fillText('Bước ' + step + ' / ' + moves.length, 920, 52)
        ctx.textAlign = 'center'
        ctx.fillStyle = focus ? '#fafafa' : '#17192e'
        ctx.font = 'bold 30px Arial'
        ctx.fillText(
          step ? moves[step - 1] + '   ·   ' + describe(moves[step - 1]) : intro,
          480,
          725,
          890,
        )
        ctx.fillStyle = '#6747ee'
        ctx.fillRect(0, 790, (960 * t) / moves.length, 10)
        setPercent(Math.round((t / moves.length) * 100) + '%')
        if (elapsed >= 1750 + (1700 * moves.length) / speed) rec.stop()
        else id = setTimeout(frame, 40)
      }
      frame()
    } catch {
      fail()
    }
  }
  const title = percent ? 'Hủy xuất video' : 'Tải video theo tốc độ đã chọn'
  return (
    <button
      className={'icon' + (percent ? ' rendering' : '')}
      title={title}
      aria-label={title}
      onClick={create}
    >
      {percent ? (
        <>
          {percent}
          <X />
        </>
      ) : (
        <Download />
      )}
    </button>
  )
}
