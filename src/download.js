// Android WebView does not pass blob: URLs to the system download manager.
export async function download(blob, name) {
  if (!blob) return
  const bridge = window.CubeFiles
  if (bridge) {
    if (!bridge.begin(name)) return
    try {
      for (let offset = 0; offset < blob.size; offset += 49152) {
        const b = new Uint8Array(await blob.slice(offset, offset + 49152).arrayBuffer())
        let data = ''
        for (let i = 0; i < b.length; i += 8192) data += String.fromCharCode(...b.subarray(i, i + 8192))
        if (!bridge.append(btoa(data))) throw Error('export failed')
      }
      bridge.finish()
    } catch {
      bridge.cancel()
    }
    return
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
