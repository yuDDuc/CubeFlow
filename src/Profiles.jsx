import React, { useEffect, useState, useRef } from 'react'
import { Check, ImagePlus, Plus, PencilLine } from 'lucide-react'

const registry = 'CubeFlow-users-v1'
const original = { id: 'default', name: 'Người chơi 1' }
export const storageKey = (id) => (id === 'default' ? 'CubeFlow-v1' : 'CubeFlow-user-' + id)
function readRegistry() {
  try {
    const users = JSON.parse(localStorage.getItem(registry))
    if (users?.list?.some((p) => p.id === users.active)) return users
  } catch {}
  return { active: original.id, list: [original] }
}
export function Profiles({ children }) {
  const [users, update] = useState(readRegistry)
  const user = users.list.find((p) => p.id === users.active)
  function save(next) {
    localStorage.setItem(registry, JSON.stringify(next))
    update(next)
    navigator.storage?.persist?.().catch(() => {})
  }
  return children({ user, users, save })
}

export function SwitchUser({ user, users, save, close }) {
  const [editing, edit] = useState(false)
  const [name, setName] = useState('')
  const [error, report] = useState('')
  function choose(active, list = users.list) {
    try {
      save({ active, list })
      close()
    } catch {
      report('Không lưu được hồ sơ. Hãy kiểm tra quyền lưu trữ của trình duyệt.')
    }
  }
  function submit(e) {
    e.preventDefault()
    const label = name.trim()
    if (!label) return report('Nhập tên người chơi.')
    if (
      users.list.some(
        (p) =>
          (!editing || p.id !== user.id) && p.name.toLocaleLowerCase() === label.toLocaleLowerCase(),
      )
    )
      return report('Tên này đã có người dùng.')
    if (editing)
      choose(
        user.id,
        users.list.map((p) => (p.id === user.id ? { ...p, name: label } : p)),
      )
    else {
      const id = crypto.randomUUID?.() || String(Date.now())
      choose(id, [...users.list, { id, name: label }])
    }
  }
  return (
    <>
      <div className="userList">
        {users.list.map((p) => (
          <button key={p.id} onClick={() => choose(p.id)} aria-pressed={p.id === user.id}>
            <span className="avatar">{p.name[0].toUpperCase()}</span>
            {p.name}
            {p.id === user.id && <Check />}
          </button>
        ))}
      </div>
      <p>
        Mỗi hồ sơ có lịch sử, phiên, hình nền và cài đặt riêng trên trình duyệt này. Mở lại sẽ vào hồ sơ
        vừa dùng.
      </p>
      <form onSubmit={submit} className="userForm">
        <input
          aria-label="Tên người chơi"
          placeholder="Tên người chơi"
          maxLength={26}
          value={name}
          onInput={(e) => {
            setName(e.target.value)
            report('')
          }}
        />
        <button className="primary">
          {!editing && <Plus />}
          {editing ? 'Lưu tên' : 'Thêm'}
        </button>
      </form>
      {error && (
        <p role="alert" className="danger">
          {error}
        </p>
      )}
      <button
        className="rename"
        onClick={() => {
          setName(editing ? '' : user.name)
          edit(!editing)
          report('')
        }}
      >
        <PencilLine />
        {editing ? 'Hủy đổi tên' : 'Đổi tên hồ sơ đang dùng'}
      </button>
    </>
  )
}

// Keep large image blobs apart from the timing records.
export function photoStore(id, blob) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('CubeFlow-wallpapers', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('photos')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction('photos', blob ? 'readwrite' : 'readonly')
      const store = tx.objectStore('photos')
      const request = blob ? store.put(blob, id) : store.get(id)
      tx.oncomplete = () => {
        db.close()
        resolve(request.result)
      }
      tx.onabort = () => {
        db.close()
        reject(tx.error)
      }
    }
  })
}
const themes = [
  ['plain', 'Mặc định', 'var(--bg)'],
  [
    'iris',
    'Tử đinh hương',
    'radial-gradient(ellipse at 5% 10%,#e9d6ff,transparent 65%),linear-gradient(133deg,#8d70eb,#9795fe 48%,#c6f3ff)',
  ],
  [
    'sea',
    'Biển xanh',
    'radial-gradient(ellipse at 95% 95%,#7ae4d6,transparent 55%),linear-gradient(145deg,#c6f3f6,#53a2ce 50%,#215c91)',
  ],
  [
    'peach',
    'Hoàng hôn',
    'radial-gradient(ellipse at 2% 95%,#9d6baf,transparent 52%),linear-gradient(135deg,#ff995f,#ffe1b5 52%,#ec8992)',
  ],
  [
    'night',
    'Trời đêm',
    'radial-gradient(ellipse at 90% 10%,#615391,transparent 58%),linear-gradient(125deg,#15233c,#0d122a)',
  ],
]
export function useWallpaper(id, theme) {
  const [blob, setBlob] = useState(null)
  const [error, report] = useState('')
  useEffect(() => {
    let alive = true
    photoStore(id)
      .then((b) => {
        if (alive) setBlob(b)
      })
      .catch(() => {
        if (alive && theme === 'photo') report('Không đọc được ảnh đã lưu.')
      })
    return () => {
      alive = false
    }
  }, [id])
  useEffect(() => {
    const url = theme === 'photo' && blob ? URL.createObjectURL(blob) : null
    const root = document.documentElement
    const bg = url ? 'url("' + url + '")' : themes.find((t) => t[0] === theme)?.[2]
    root.classList.toggle('wallpaper', !!bg && theme !== 'plain')
    root.style.setProperty('--wallpaper', bg || 'none')
    return () => {
      if (url) URL.revokeObjectURL(url)
    }
  }, [theme, blob])
  return { id, theme, blob, setBlob, error, report }
}
export function Wallpaper({ wall, select }) {
  const picker = useRef()
  const [busy, wait] = useState(false)
  const { id, theme, blob, setBlob, error, report } = wall
  async function upload(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    wait(true)
    report('')
    try {
      if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 20 * 1024 * 1024) throw Error()
      const img = await createImageBitmap(file)
      const scale = Math.min(1, 1920 / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(img.width * scale))
      canvas.height = Math.max(1, Math.round(img.height * scale))
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      img.close()
      const photo = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88))
      if (!photo) throw Error()
      await photoStore(id, photo)
      setBlob(photo)
      select('photo')
    } catch {
      report('Không lưu được ảnh. Thử ảnh JPG, PNG hoặc WebP dưới 20 MB và kiểm tra dung lượng trống.')
    } finally {
      wait(false)
    }
  }
  return (
    <div className="wallChoices">
      <div className="flex">
        <h3>Hình nền</h3>
        <button disabled={busy} onClick={() => picker.current.click()}>
          <ImagePlus />
          {busy ? 'Đang lưu…' : 'Chọn ảnh'}
        </button>
      </div>
      <input
        hidden
        type="file"
        ref={picker}
        accept="image/jpeg,image/png,image/webp"
        onChange={upload}
      />
      <div className="swatches">
        {themes.map(([key, name, background]) => (
          <button
            key={key}
            style={{ background }}
            title={name}
            aria-label={name}
            aria-pressed={theme === key}
            onClick={() => select(key)}
          >
            {theme === key && <Check />}
          </button>
        ))}
        {blob && (
          <button
            title="Ảnh của bạn"
            aria-label="Ảnh của bạn"
            aria-pressed={theme === 'photo'}
            onClick={() => select('photo')}
          >
            <ImagePlus />
            {theme === 'photo' && <Check />}
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="danger">
          {error}
        </p>
      )}
    </div>
  )
}
