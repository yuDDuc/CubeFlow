import React, { useRef, useLayoutEffect, useState } from 'react'
let loading
function loadPlayer() {
  if (!loading)
    loading = (async () => {
      const script = document.createElement('script')
      const source = document.getElementById('puzzles-pack')
      if (source) {
        const data = Uint8Array.from(atob(source.textContent), (c) => c.charCodeAt(0))
        const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))
        script.src = URL.createObjectURL(
          new Blob([await new Response(stream).arrayBuffer()], { type: 'text/javascript' }),
        )
      } else script.src = './puzzles.js'
      try {
        await new Promise((resolve, reject) => {
          script.onload = resolve
          script.onerror = reject
          document.head.appendChild(script)
        })
        return window.CubeTwisty
      } finally {
        if (source) URL.revokeObjectURL(script.src)
        script.remove()
      }
    })().catch((e) => {
      loading = null
      throw e
    })
  return loading
}
export default function Special({ n, moves, time, setup, image }) {
  const holder = useRef(),
    timeline = useRef(),
    latest = useRef(time)
  latest.current = time
  function update() {
    const item = timeline.current
    if (!item) return
    const { p, times } = item
    const pos = latest.current ?? moves.length
    const i = Math.floor(pos)
    const t = Math.max(0, Math.min(1, (pos - i - 0.14) / 0.72))
    p.timestamp =
      pos >= moves.length
        ? 'end'
        : image
          ? times[Math.round(pos)]
          : Math.round(times[i] + (times[i + 1] - times[i]) * t)
  }
  useLayoutEffect(() => {
    const el = holder.current
    let p,
      closed = false
    el.textContent = 'Đang tải mô hình…'
    loadPlayer()
      .then((TwistyPlayer) => {
        if (closed) return
        const view =
          image || n === 'clock' || n === 'square1' || !window.WebGL2RenderingContext ? '2D' : '3D'
        p = new TwistyPlayer({
          puzzle: n,
          alg: moves.join(' '),
          experimentalSetupAlg: setup?.join(' ') || '',
          background: 'none',
          controlPanel: 'none',
          visualization: view,
          viewerLink: 'none',
          hintFacelets: 'none',
        })
        p.timestamp = time === null ? 'end' : 0
        p.indexer = 'tree'
        el.replaceChildren(p)
        return p.experimentalModel.indexer.get().then((indexer) => {
          if (p.parentNode !== el) return
          let count = 0
          const times = [0]
          for (const m of moves) {
            count += m.startsWith('(') ? 2 : 1
            times.push(indexer.indexToMoveStartTimestamp(count))
          }
          timeline.current = { p, times }
          update()
        })
      })
      .catch(() => {
        if (!closed) el.textContent = 'Không tải được mô hình. Hãy mở lại ứng dụng.'
      })
    return () => {
      closed = true
      timeline.current = null
      p?.remove()
    }
  }, [moves, setup, image, n])
  useLayoutEffect(update, [time])
  return <div className="otherPuzzle" aria-label={'Mô hình ' + n} ref={holder} />
}
