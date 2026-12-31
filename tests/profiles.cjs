const { chromium } = require('playwright')
const assert = require('node:assert/strict'),
  path = require('node:path'),
  fs = require('node:fs')
;(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  const errors = []
  p.setDefaultTimeout(4500)
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  const b = (name) => p.getByRole('button', { name, exact: true }).first().click()
  const snap = async (name) => {
    if (process.env.SCREENSHOTS)
      await p.screenshot({ path: path.join(process.env.SCREENSHOTS, name + '.png'), fullPage: true })
  }
  const check = async (s) => p.locator(s).first().waitFor()
  const press = async () => p.keyboard.press('Space')
  const add = (ms) => p.evaluate((ms) => (window.t += ms), ms)
  const store = () => p.evaluate(() => JSON.parse(localStorage.getItem('CubeFlow-v1')))
  const data = async () => (await store()).rows
  const backup = async () => {
    await b('Cài đặt')
    await b('Nhập / xuất dữ liệu')
  }
  const save = async (name) => {
    const dl = p.waitForEvent('download')
    await b(name)
    const item = await dl
    return {
      name: item.suggestedFilename(),
      mimeType: name.endsWith('JSON') ? 'application/json' : 'text/csv',
      buffer: fs.readFileSync(await item.path()),
    }
  }
  try {
    await p.addInitScript(() => {
      window.t = 300
      performance.now = () => window.t
    })
    await p.goto(require('url').pathToFileURL(path.resolve('dist/CubeFlow.html')).href)
    await check('#digits')
    await b('Cài đặt')
    await b('Biển xanh')
    await snap('settings')
    await b('Xong')
    await b('Quan sát 15 giây theo WCA')
    await press()
    await check('.inspection')
    await press()
    await check('.inspecting')
    await add(8000)
    await p.getByText('8 giây đã qua').waitFor()
    await add(4000)
    await p.getByText('12 giây đã qua').waitFor()
    await p.keyboard.down('Space')
    await check('.ready')
    await add(2999)
    await p.keyboard.up('Space')
    await check('.running')
    await add(15310)
    await press()
    await check('.results button')
    assert.equal((await data())[0].penalty, '')
    assert.equal((await data())[0].inspectionMs, 14999)
    await press()
    await check('.inspection')
    await p.keyboard.down('Space')
    await check('.ready')
    await add(15000)
    await check('.overdue')
    await p.keyboard.up('Space')
    await check('.running')
    await add(12420)
    await press()
    await check('.faster')
    assert.equal((await data())[0].penalty, '+2')
    assert.equal(await p.locator('#digits .difference').innerText(), '−0.89 s')
    await snap('timing')
    await press()
    await check('.inspection')
    await add(17000)
    await check('.idle')
    assert.equal((await data())[0].penalty, 'DNF')
    assert.equal((await data()).length, 3)
    await press()
    await check('.inspection')
    await p.keyboard.press('Escape')
    await check('.idle')
    await b('Cài đặt')
    await p.locator('input[type=file]').setInputFiles('assets/icon-192.png')
    await check('.swatches [title="Ảnh của bạn"][aria-pressed=true]')
    await b('Xong')
    await p.reload()
    await check('html.wallpaper')
    assert.equal(await p.locator('.digits').innerText(), 'DNF')
    assert.equal(await p.locator('.inspectSwitch').getAttribute('aria-pressed'), 'true')
    await backup()
    const json = await save('Xuất hồ sơ JSON'),
      csv = await save('Xuất phiên CSV')
    assert(JSON.parse(json.buffer).photo.length > 100)
    await b('Đóng')
    await b('Hồ sơ người chơi')
    await p.getByLabel('Tên người chơi').fill('Minh')
    await b('Thêm')
    await check('.empty')
    await p.reload()
    await check('.empty')
    assert.equal(await p.locator('.account').getAttribute('title'), 'Minh')
    assert.equal(await p.locator('html.wallpaper').count(), 0)
    await backup()
    await p.locator('input[type=file]').setInputFiles(csv)
    await check('.results button')
    assert.equal(await p.locator('.results button').count(), 3)
    await backup()
    await p.locator('input[type=file]').setInputFiles(csv)
    await check('[role=alert]')
    await p.locator('input[type=file]').setInputFiles(json)
    await check('html.wallpaper')
    assert.equal(await p.locator('.account').getAttribute('title'), 'Người chơi 1 (2)')
    assert.equal(await p.locator('.results button').count(), 3)
    await b('Hồ sơ người chơi')
    await p.locator('.userList button').first().click()
    await check('.results button')
    assert.equal((await data()).length, 3)
    for (const width of [320, 390, 780, 781, 920, 1140, 1366]) {
      await p.setViewportSize({ width, height: 844 })
      assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth), 'layout ' + width)
    }
    assert.deepEqual(errors, [])
    console.log('WCA 8/12/14.999/15/17, delta, reload, photo, profiles, JSON/CSV OK')
  } catch (e) {
    console.log((await p.locator('body').innerText()).slice(-400))
    throw e
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
