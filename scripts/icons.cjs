// Rasterize the project's vector mark into launcher assets.
const fs = require('fs'),
  { chromium } = require('playwright')
;(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  try {
    const page = await browser.newPage()
    const svg = fs.readFileSync('assets/icon.svg', 'utf8')
    const png = []
    for (const size of [16, 32, 48, 128, 192, 256, 512]) {
      const data = await page.evaluate(
        async ({ svg, size }) => {
          const img = new Image()
          img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
          await img.decode()
          const c = document.createElement('canvas')
          c.width = c.height = size
          const ctx = c.getContext('2d')
          if (size !== 192 && size !== 512) {
            ctx.beginPath()
            ctx.roundRect(0, 0, size, size, size * 0.22)
            ctx.clip()
          }
          ctx.drawImage(img, 0, 0, size, size)
          return c.toDataURL().split(',')[1]
        },
        { svg, size },
      )
      const bytes = Buffer.from(data, 'base64')
      if ([192, 512].includes(size)) fs.writeFileSync('assets/icon-' + size + '.png', bytes)
      else png.push({ size, bytes })
    }
    const ico = Buffer.alloc(6 + png.length * 16)
    ico[2] = 1
    ico[4] = png.length
    let offset = ico.length
    for (const [i, { size, bytes }] of png.entries()) {
      const j = 6 + i * 16
      ico[j] = ico[j + 1] = size % 256
      ico[j + 4] = 1
      ico[j + 6] = 32
      ico.writeUInt32LE(bytes.length, j + 8)
      ico.writeUInt32LE(offset, j + 12)
      offset += bytes.length
    }
    fs.writeFileSync('assets/CubeFlow.ico', Buffer.concat([ico, ...png.map((p) => p.bytes)]))
  } finally {
    await browser.close()
  }
})()
