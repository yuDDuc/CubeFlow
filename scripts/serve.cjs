const http = require('node:http'),
  fs = require('node:fs'),
  path = require('node:path')
const dir = path.join(__dirname, '..', 'dist', 'web')
function serve(port = 0) {
  const valid = new Set(fs.readdirSync(dir))
  const types = {
    html: 'text/html; charset=utf-8',
    js: 'application/javascript',
    png: 'image/png',
    webmanifest: 'application/manifest+json',
    txt: 'text/plain; charset=utf-8',
  }
  const server = http.createServer((req, res) => {
    const file = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html'
    if (!valid.has(file)) {
      res.writeHead(404)
      res.end()
      return
    }
    res.writeHead(200, { 'Content-Type': types[file.split('.').at(-1)], 'Cache-Control': 'no-cache' })
    fs.createReadStream(path.join(dir, file)).pipe(res)
  })
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)))
}
if (require.main === module)
  serve(Number(process.env.PORT || 4173)).then((s) =>
    console.log('http://127.0.0.1:' + s.address().port),
  )
module.exports = serve
