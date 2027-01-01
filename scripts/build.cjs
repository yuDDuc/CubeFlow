const esbuild = require('esbuild'),
  fs = require('fs'),
  zlib = require('zlib'),
  crypto = require('crypto')
const read = (path) => fs.readFileSync(path, 'utf8')
const write = (file, bytes) => fs.writeFileSync('dist/' + file, bytes)
for (const dir of ['dist', 'dist/web', 'dist/native']) fs.mkdirSync(dir, { recursive: true })
const opts = {
  bundle: true,
  minify: true,
  write: false,
  legalComments: 'inline',
  target: ['es2021', 'chrome105', 'safari16.4'],
}
const worker = esbuild.transformSync(
  [
    'node_modules/cubejs/lib/cube.js',
    'node_modules/cubejs/lib/solve.js',
    'src/phases.js',
    'src/solver.js',
  ]
    .map(read)
    .join('\n'),
  { minify: true, target: 'es2021' },
).code
const js = esbuild.buildSync({
  ...opts,
  entryPoints: ['src/app.jsx'],
  alias: { react: 'preact/compat', 'react-dom/client': 'preact/compat/client' },
  define: { 'process.env.NODE_ENV': '"production"', WORKER_SRC: JSON.stringify(worker) },
}).outputFiles[0].text
const puzzles = esbuild.buildSync({
  ...opts,
  stdin: {
    contents: "import {TwistyPlayer} from 'cubing/twisty';window.CubeTwisty=TwistyPlayer",
    resolveDir: process.cwd(),
  },
}).outputFiles[0].text
const pack = zlib.gzipSync(puzzles, { level: 9 }).toString('base64')
let css = esbuild.transformSync(read('src/style.css'), { loader: 'css', minify: true }).code
function font(name, path, w, range = '') {
  const base64 = fs.readFileSync('node_modules/@fontsource' + path).toString('base64')
  css +=
    '@font-face{font-family:' +
    name +
    ';font-style:normal;font-weight:' +
    w +
    ';font-display:swap;src:url(data:font/woff2;base64,' +
    base64 +
    ') format("woff2");' +
    range +
    '}'
}
for (const w of [400, 600])
  for (const part of ['latin', 'vietnamese'])
    font(
      'BeVN',
      '/be-vietnam-pro/files/be-vietnam-pro-' + part + '-' + w + '-normal.woff2',
      w === 400 ? '400 500' : '600 700',
      part === 'latin'
        ? ''
        : 'unicode-range:U+102-103,U+110-111,U+128-129,U+168-169,U+1A0-1A1,U+1AF-1B0,U+300-301,U+303-304,U+308-309,U+323,U+329,U+1EA0-1EF9;',
    )
font('Manrope', '-variable/manrope/files/manrope-latin-wght-normal.woff2', '200 800')
const licenses =
  'Selected algorithms from @moishy/algsets, originally compiled from SpeedCubeDB and other sources. https://github.com/moishy-r/moishy-cubing/tree/23812ab1b85691ce7599048b0081ab320692ecaf/packages/algsets\n' +
  read('assets/algsets-LICENSE.txt') +
  '\n' +
  'Cubing.js 0.66.1 © The js.cubing.net team (MPL 2.0 https://mozilla.org/MPL/2.0/). Source available at https://registry.npmjs.org/cubing/-/cubing-0.66.1.tgz\n@cubing/lazy-promise © Lucas Garron, MIT.\n' +
  [
    '@fontsource/be-vietnam-pro',
    '@fontsource-variable/manrope',
    'preact',
    'lucide-react',
    'cubejs',
    'three',
    'random-uint-below',
  ]
    .map((m) => {
      const p = 'node_modules/' + m + '/'
      return read(p + fs.readdirSync(p).find((f) => /^license/i.test(f)))
    })
    .join('\n')
const manifest = {
  name: 'CubeFlow · Đồng hồ Rubik',
  short_name: 'CubeFlow',
  lang: 'vi',
  id: './',
  display: 'standalone',
  start_url: './index.html',
  scope: './',
  theme_color: '#6747ed',
  background_color: '#f5f6fb',
  icons: [192, 512].map((n) => ({
    src: 'icon-' + n + '.png',
    sizes: n + 'x' + n,
    type: 'image/png',
    purpose: 'any maskable',
  })),
}
const head =
  '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#6747ed"><title>CubeFlow · Đồng hồ Rubik</title>'
const body =
  '<style>' +
  css +
  '</style></head><body><div id="root"></div><script>' +
  js.replace(/<\/script/gi, '<\\/script') +
  '</script>'
const tail = '</body></html>'
const pwa =
  '<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-192.png"><link rel="icon" href="icon-192.png">'
const reg =
  '<script>if("serviceWorker" in navigator&&location.protocol!=="file:")navigator.serviceWorker.register("./sw.js").catch(console.warn)</script>'
write(
  'CubeFlow.html',
  head +
    body +
    '<script type="application/octet-stream" id="puzzles-pack">' +
    pack +
    '</script><!--' +
    licenses.replaceAll('--', '—') +
    '-->' +
    tail,
)
for (const folder of ['web/', 'native/']) {
  write(
    folder + 'index.html',
    head + (folder === 'web/' ? pwa : '') + body + (folder === 'web/' ? reg : '') + tail,
  )
  write(folder + 'puzzles.js', puzzles)
  write(folder + 'licenses.txt', licenses)
}
write('web/manifest.webmanifest', JSON.stringify(manifest))
for (const icon of manifest.icons) write('web/' + icon.src, fs.readFileSync('assets/' + icon.src))
const files = [
  'index.html',
  'puzzles.js',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'licenses.txt',
]
const hash = crypto.createHash('sha256')
for (const f of files) hash.update(fs.readFileSync('dist/web/' + f))
const version = hash.digest('hex').slice(0, 14)
write(
  'web/sw.js',
  `const prefix='cubeflow-'+self.registration.scope+'-', cacheName=prefix+'${version}'
const assets=${JSON.stringify(files)}
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
 await clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return
 const path=url.pathname===new URL(self.registration.scope).pathname?'index.html':e.request
 e.respondWith(caches.open(cacheName).then(c=>c.match(path,{ignoreSearch:true})).then(hit=>hit||fetch(e.request)))
})`,
)
console.log('CubeFlow', {
  startup: fs.statSync('dist/native/index.html').size,
  portable: fs.statSync('dist/CubeFlow.html').size,
  lazyPuzzles: Buffer.byteLength(puzzles),
  version,
})
