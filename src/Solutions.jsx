import React, { useEffect, useState, useRef, useMemo } from 'react'
import { Lightbulb, Sparkles, ArrowRight, Layers, ArrowLeft, Check } from 'lucide-react'
import { Player, Illustration } from './Player'
import { states, grid, whiteDownMoves, crossView, defaultView } from './cube'
import { undo, hint } from './events'
const cross = [
  'Dấu cộng trắng',
  'Ghép bốn cạnh trắng quanh tâm trắng ở đáy. Màu bên hông mỗi cạnh phải khớp với tâm cùng mặt.',
]
const pll = ['PLL · Hoán vị', 'Đổi vị trí các viên tầng cuối rồi căn mặt trên để hoàn thành cả sáu mặt.']
const lessons = {
  'Cơ bản': [
    cross,
    ['Góc tầng một', 'Đưa lần lượt bốn góc trắng vào đúng khe, giữ nguyên dấu cộng.'],
    ['Cạnh tầng giữa', 'Đặt bốn cạnh không có màu trắng hoặc vàng vào tầng giữa.'],
    ['Dấu cộng vàng', 'Lật hướng các cạnh trên để tạo dấu cộng vàng.'],
    ['Mặt trên', 'Xoay hướng các góc cho đến khi mặt trên phủ kín màu vàng.'],
    ['Đổi chỗ góc', 'Đưa bốn góc về đúng vị trí. Kiểm tra màu của các góc với tâm mỗi mặt bên.'],
    ['Đổi chỗ cạnh', 'Hoán vị các cạnh còn lại để hoàn thành sáu mặt.'],
  ],
  CFOP: [
    ['Cross · Dấu cộng trắng', cross[1]],
    [
      'F2L · Hai tầng đầu',
      'Ghép góc trắng với cạnh tương ứng rồi đưa cả cặp vào khe. Tìm cặp kế tiếp khi tay vẫn đang xoay.',
    ],
    ['OLL · Định hướng', 'Đưa toàn bộ màu vàng lên mặt trên. Ở chặng này màu bên hông chưa cần khớp.'],
    pll,
  ],
  Roux: [
    ['Khối trái', 'Ghép khối 1×2×3 ở hai hàng dưới của mặt trái.'],
    ['Khối phải', 'Dựng khối 1×2×3 đối diện ở bên phải, giữ nguyên khối trái.'],
    ['CMLL · Bốn góc', 'Định hướng và hoán vị bốn góc trên, tạm bỏ qua các cạnh còn lại.'],
    ['LSE · Sáu cạnh cuối', 'Dùng lớp giữa M và mặt trên U để hoàn thành các cạnh cuối và căn lại tâm.'],
  ],
  ZZ: [
    ['EOLine · Định hướng cạnh', 'Định hướng cả 12 cạnh và đưa hai cạnh trắng trước và sau về đáy.'],
    ['ZZ F2L · Dựng khối', 'Ghép hai tầng đầu bằng các nước R, U và L, giữ nguyên hướng cạnh.'],
    ['OCLL · Hướng góc', 'Các cạnh trên đã đúng hướng. Xoay hướng các góc để hoàn thành mặt vàng.'],
    pll,
  ],
}
const cache = new Map()
let worker, release
function solve(tokens, method, cb) {
  const key = method + '|' + tokens.join(' ')
  if (cache.has(key)) {
    cb(cache.get(key))
    return
  }
  let active = true
  clearTimeout(release)
  function fail() {
    if (active) cb({ failed: true })
  }
  try {
    if (!worker) {
      const url = URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' }))
      worker = new Worker(url)
      URL.revokeObjectURL(url)
    }
    const own = worker
    function cleanup() {
      own.removeEventListener('message', result)
      own.removeEventListener('error', fail)
    }
    function result(e) {
      cleanup()
      if (!active) return
      release = setTimeout(() => {
        if (worker === own) {
          own.terminate()
          worker = null
        }
      }, 30000)
      if (!e.data) return fail()
      const paths = method ? e.data : [e.data]
      const positions = states(3, [...tokens, 'z2', ...paths.flat()])
      const g = grid(3, positions.at(-1))
      if (g.D[4] !== 'U' || Object.values(g).some((a) => a.some((v) => v !== a[4]))) return fail()
      if (method === 'CFOP' || method === 'Cơ bản') {
        const after = grid(3, positions[tokens.length + 1 + paths[0].length])
        if (
          [1, 3, 5, 7].some((i) => after.D[i] !== 'U') ||
          ['R', 'L', 'F', 'B'].some((k) => after[k][7] !== after[k][4])
        )
          return fail()
      }
      const value = { paths }
      if (cache.size > 50) cache.delete(cache.keys().next().value)
      cache.set(key, value)
      cb(value)
    }
    own.addEventListener('message', result)
    own.addEventListener('error', fail)
    own.postMessage({ tokens: whiteDownMoves(tokens), method })
    return () => {
      active = false
      cleanup()
      if (!cache.has(key)) {
        own.terminate()
        worker = null
      }
    }
  } catch {
    fail()
  }
}
export default function Methods({ n, label, moves, full, toggleFull, speed, setSpeed, goTimer }) {
  const [method, choose] = useState(n === 3 ? 'CFOP' : ''),
    [part, select] = useState(0),
    [step, setStep] = useState(0),
    [answer, setAnswer] = useState(null)
  const player = useRef()
  const stages = lessons[method],
    lesson = stages?.[part]
  const paths = answer?.paths
  const total = paths?.flat().length || 0
  const solution = paths?.[part] || []
  const start = useMemo(
    () => [...moves, ...(n === 3 ? ['z2'] : []), ...(paths?.slice(0, part).flat() || [])],
    [n, moves, paths, part],
  )
  const isCross = part === 0 && (method === 'CFOP' || method === 'Cơ bản')
  const initialView = isCross ? crossView : defaultView
  useEffect(() => {
    if (n !== 3) {
      setAnswer({ paths: [undo(n, moves)] })
      return
    }
    return solve(moves, method, setAnswer)
  }, [method, moves, n])
  function pick(name) {
    if (name === method) return
    choose(name)
    select(0)
    setStep(0)
    setAnswer(null)
  }
  function jump(i) {
    if (i === part) return
    select(i)
    setStep(0)
  }
  const ready = solution.length > 0
  const cap =
    n === 3
      ? part === 0
        ? 'Sau khi trộn, xoay cả khối 180° quanh tâm xanh lá. Giữ xanh lá ở trước, trắng ở dưới và vàng ở trên.'
        : 'Giữ tâm trắng ở dưới và tâm xanh lá ở trước như chặng đầu.'
      : typeof n === 'number'
        ? 'Giữ màu trắng ở trên và xanh lá ở trước khi bắt đầu.'
        : 'Đối chiếu hình trộn ban đầu với khối của bạn trước khi giải.'
  return (
    <div className="methods">
      {n === 3 && (
        <div className="methodTabs">
          {['', ...Object.keys(lessons)].map((name) => (
            <button key={name} onClick={() => pick(name)} className={method === name ? 'chosen' : ''}>
              {name || 'Rút gọn'}
            </button>
          ))}
        </div>
      )}
      <div className="lessonLayout">
        <section className="panel lesson">
          <h2>
            {method ? <Layers /> : <Sparkles />}
            {method || 'Cách giải'} · {label}
          </h2>
          <div className="scrambleLabel">Dãy trộn hiện tại</div>
          <p className="original">{moves.join(' ')}</p>
          {lesson && (
            <div className="stages">
              {stages.map(([name], i) => (
                <button
                  key={i}
                  onClick={() => jump(i)}
                  className={part === i ? 'chosen' : ''}
                  title={name}
                  aria-label={'Chặng ' + (i + 1) + ' ' + name}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
          <div className="flex">
            <h3>{lesson ? lesson[0] : n === 3 ? 'Lời giải rút gọn' : 'Giải theo thứ tự ngược'}</h3>
            {paths && <span className="count">{solution.length} nước</span>}
          </div>
          {lesson && <p>{lesson[1]}</p>}
          {!answer && <p>Đang tính các nước giải…</p>}
          {answer?.failed && (
            <div>
              <p>Không tính được phương pháp này cho dãy đã chọn.</p>
              {!method && (
                <button
                  onClick={() => setAnswer({ paths: [undo(n, whiteDownMoves(moves))], reverse: true })}
                >
                  Dùng dãy đảo ngược
                </button>
              )}
            </div>
          )}
          {paths && !ready && (
            <p className="already">
              <Check />
              {lesson ? 'Chặng này đã hoàn tất. Bạn có thể chuyển tiếp.' : 'Khối Rubik đã được giải.'}
            </p>
          )}
          {ready && (
            <div className="formula">
              {solution.map((m, i) => (
                <button
                  key={i}
                  title={hint(n, m)}
                  className={step === i + 1 ? 'chosen' : ''}
                  onClick={() => player.current?.jump(i + 1)}
                >
                  {m}
                </button>
              ))}
            </div>
          )}
          <div className="tip">
            <Lightbulb />
            <div>
              {solution.some((m) => m.startsWith('M'))
                ? 'M là lớp dọc giữa, xoay cùng chiều với mặt trái L. M′ xoay ngược lại và M2 xoay 180°.'
                : lesson
                  ? 'Mỗi chặng bắt đầu từ kết quả chặng trước. Nhấn từng ký hiệu để xem riêng nước đó.'
                  : n === 3 && !answer?.reverse
                    ? 'Web so sánh các lời giải hai pha và dãy đảo ngược để chọn dãy ngắn nhất tìm được.'
                    : 'Làm ngược từng nước, bắt đầu từ cuối dãy trộn hiện tại.'}
            </div>
          </div>
          <div className="flex lessonFooter">
            <button onClick={goTimer}>Về bấm giờ</button>
            {lesson && (
              <button className="primary" onClick={() => jump((part + 1) % stages.length)}>
                {part === stages.length - 1 ? 'Tập lại' : 'Chặng tiếp'}
                <ArrowRight />
              </button>
            )}
          </div>
        </section>
        <div className="lessonRight">
          {ready ? (
            <Player
              ref={player}
              key={method + part}
              n={n}
              moves={solution}
              setup={start}
              onStep={setStep}
              {...{ full, toggleFull, speed, setSpeed, initialView }}
            />
          ) : (
            <div className="panel pending">
              <Illustration n={n} moves={start} time={null} view={initialView} />
            </div>
          )}
          <p>
            {cap} {lesson && paths ? 'Cả lời giải gồm ' + total + ' nước.' : ''}
          </p>
        </div>
      </div>
    </div>
  )
}
