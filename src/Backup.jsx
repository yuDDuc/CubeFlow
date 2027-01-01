import React, { useState, useRef } from 'react'
import { Download, Upload } from 'lucide-react'
import { download } from './download'
import { storageKey, photoStore } from './Profiles'
import { events } from './events'

function check(value) {
  if (!value) throw Error('Tệp CubeFlow không hợp lệ. Kiểm tra định dạng JSON hoặc CSV.')
}
function puzzle(r) {
  const event = events.find((e) => e[0] === r.event)
  check(event)
  const n = event[2]
  const valid = (seq) =>
    typeof seq === 'string' &&
    seq.length > 0 &&
    seq.length <= 1800 &&
    seq.split(' ').length <= 150 &&
    (typeof n === 'number'
      ? seq
          .split(' ')
          .every((m) =>
            (n >= 6
              ? /^(?:[URFDLB]w?|3[URFDLB]w)['2]?$/
              : n >= 4
                ? /^[URFDLB]w?['2]?$/
                : /^[URFDLB]['2]?$/
            ).test(m),
          )
      : /^[a-zA-Z0-9(][a-zA-Z0-9(), '+/\-]*$/.test(seq))
  check(valid(r.seq))
  const batch = r.batch || []
  check(Array.isArray(batch) && batch.length <= 500 && batch.every(valid))
  return { event: r.event, n, seq: r.seq, batch }
}
function row(r) {
  check(Number.isSafeInteger(r.id) && r.id > 0 && r.id < 8640000000000000)
  check(['', '+2', 'DNF'].includes(r.penalty))
  check(
    (r.ms === null && r.penalty === 'DNF') ||
      (Number.isSafeInteger(r.ms) && r.ms >= 0 && r.ms <= 864000000),
  )
  check(Number.isInteger(r.session) && r.session > 0)
  return {
    ...puzzle(r),
    id: r.id,
    ms: r.ms,
    penalty: r.penalty,
    session: r.session,
    inspectionMs: Number.isFinite(r.inspectionMs) ? r.inspectionMs : null,
  }
}
function csv(text) {
  const [header, ...lines] = text.trim().split(/\r?\n/)
  check(header.startsWith('Lượt,Ngày,Loại,Thời gian gốc (ms),Phạt,Kết quả,Scramble') && lines.length)
  const rows = lines.reverse().map((line) => {
    const parts = line.match(/^\d+,([^,]+),([^,]+),(\d*),([^,]*),[^,]*,"([^"]+)"(?:,([^,]*).*)?$/)
    check(parts)
    const [, date, label, ms, penalty, sequence, inspection] = parts
    const event = events.find((e) => e[1] === label)?.[0]
    const batch = sequence.split(' | ')
    return row({
      id: Date.parse(date),
      event,
      ms: ms === '' ? null : Number(ms),
      penalty,
      seq: batch[0],
      batch: event === '333mbf' ? batch : [],
      session: 1,
      inspectionMs: inspection ? Number(inspection) : null,
    })
  })
  check(new Set(rows.map((r) => r.id)).size === rows.length)
  return rows
}
function asDataURL(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}
export function Backup({ data, accounts, wall, exportHistory, close, merge }) {
  const input = useRef()
  const [error, report] = useState('')
  const [busy, wait] = useState(false)
  const { user, users, save } = accounts
  async function backup() {
    wait(true)
    try {
      const photo = wall.blob ? await asDataURL(wall.blob) : null
      const json = JSON.stringify({ type: 'CubeFlow', version: 1, name: user.name, data, photo })
      await download(
        new Blob([json], { type: 'application/json' }),
        'CubeFlow-' + new Date().toISOString().slice(0, 10) + '.json',
      )
    } catch {
      report('Không xuất được hồ sơ.')
    } finally {
      wait(false)
    }
  }
  async function restore(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    wait(true)
    report('')
    try {
      check(file.size < 25 * 1024 * 1024)
      const text = await file.text()
      if (file.name.toLowerCase().endsWith('.csv')) {
        const seen = new Set(data.rows.map((r) => r.id))
        const fresh = csv(text)
          .filter((r) => !seen.has(r.id))
          .map((r) => ({ ...r, session: data.session }))
        if (!fresh.length) return report('Các lượt trong tệp đã có trong hồ sơ này.')
        merge(fresh)
        close()
        return
      }
      const archive = JSON.parse(text)
      const d = archive.data
      check(
        archive.type === 'CubeFlow' &&
          archive.version === 1 &&
          typeof archive.name === 'string' &&
          d &&
          Array.isArray(d.rows),
      )
      const rows = d.rows.map(row)
      check(new Set(rows.map((r) => r.id)).size === rows.length)
      check(
        Array.isArray(d.sessions) &&
          d.sessions.length <= 10000 &&
          d.sessions.every((i) => Number.isInteger(i) && i > 0 && i <= 1000000) &&
          d.sessions.includes(d.session),
      )
      const sessions = [...new Set([...d.sessions, ...rows.map((r) => r.session)])]
      const state = {
        ...puzzle(d),
        rows,
        sessions,
        session: d.session,
        hold: [0, 300, 500, 1000].includes(d.hold) ? d.hold : 300,
        speed: [0.25, 0.5, 0.75, 1, 1.5, 2].includes(d.speed) ? d.speed : 1,
        inspection: !!d.inspection,
        dark: !!d.dark,
        last: rows.some((r) => r.id === d.last) ? d.last : null,
        stars: Array.isArray(d.stars)
          ? d.stars.filter((v) => typeof v === 'string' && /^[A-Z0-9]+-\d+$/.test(v)).slice(0, 1000)
          : [],
        theme: ['plain', 'iris', 'night', 'peach', 'sea', 'photo'].includes(d.theme) ? d.theme : 'plain',
      }
      const id = crypto.randomUUID?.() || String(Date.now())
      const base = archive.name.trim().slice(0, 20) || 'Người chơi'
      let name = base,
        i = 1
      while (users.list.some((p) => p.name === name)) name = base + ' (' + ++i + ')'
      if (archive.photo) {
        check(/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(archive.photo))
        const photo = new Blob(
          [Uint8Array.from(atob(archive.photo.split(',')[1]), (c) => c.charCodeAt(0))],
          { type: 'image/jpeg' },
        )
        const bitmap = await createImageBitmap(photo)
        bitmap.close()
        await photoStore(id, photo)
      }
      try {
        localStorage.setItem(storageKey(id), JSON.stringify(state))
        save({ active: id, list: [...users.list, { id, name }] })
      } catch {
        localStorage.removeItem(storageKey(id))
        throw Error('Thiếu dung lượng để lưu hồ sơ mới.')
      }
      close()
    } catch (err) {
      report(
        err.name === 'Error'
          ? err.message
          : 'Không đọc được tệp CubeFlow. Kiểm tra tệp và dung lượng còn trống.',
      )
    } finally {
      wait(false)
    }
  }
  return (
    <div className="backup">
      <h3>
        {user.name} · {data.rows.length} lượt
      </h3>
      <p>
        JSON lưu tất cả các phiên, dãy trộn hiện tại, cài đặt và hình nền. Khi nhập, CubeFlow tạo hồ sơ
        mới để giữ nguyên dữ liệu cũ.
      </p>
      <button className="wide primary" disabled={busy} onClick={backup}>
        <Download />
        Xuất hồ sơ JSON
      </button>
      <p>
        CSV chỉ xuất loại Rubik trong phiên đang xem. Nhập CSV của CubeFlow sẽ thêm các lượt vào phiên
        này và bỏ qua lượt trùng.
      </p>
      <button
        className="wide secondary"
        disabled={busy || !data.rows.some((r) => r.session === data.session && r.event === data.event)}
        onClick={exportHistory}
      >
        <Download />
        Xuất phiên CSV
      </button>
      <input
        ref={input}
        type="file"
        hidden
        accept=".json,.csv,application/json,text/csv"
        onChange={restore}
      />
      <button className="wide secondary" disabled={busy} onClick={() => input.current.click()}>
        <Upload />
        Nhập JSON hoặc CSV
      </button>
      {error && (
        <p role="alert" className="danger">
          {error}
        </p>
      )}
    </div>
  )
}
