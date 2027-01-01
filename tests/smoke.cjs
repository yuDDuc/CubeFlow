const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  path = require('node:path'),
  fs = require('node:fs')
const serve = require('../scripts/serve.cjs')
const url = (file) => require('node:url').pathToFileURL(path.resolve('dist/' + file)).href
;(async () => {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || 'msedge',
    headless: true,
  })
  const server = await serve()
  try {
    const errors = []
    for (const mode of ['portable', 'native', 'pwa']) {
      const mobile = mode !== 'portable'
      const p = await browser.newPage({
        viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 855 },
        isMobile: mobile,
        hasTouch: mobile,
      })
      p.setDefaultTimeout(6000)
      p.on('pageerror', (e) => {
        console.error(e)
        errors.push(e.message)
      })
      const btn = (name) => p.getByRole('button', { name, exact: true }).first().click()
      const click = (s) => p.locator(s).first().click()
      const wait = (t) => p.waitForTimeout(t)
      await p.goto(
        mode === 'portable'
          ? url('CubeFlow.html')
          : mode === 'native'
            ? url('native/index.html')
            : 'http://127.0.0.1:' + server.address().port + '/',
      )
      await p.waitForSelector('.model')
      await wait(220)
      assert.equal(await p.evaluate(() => typeof window.CubeTwisty), 'undefined')
      assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth))
      if (process.env.SCREENSHOTS)
        await p.screenshot({ path: path.join(process.env.SCREENSHOTS, mode + '.png'), fullPage: true })
      if (mode === 'pwa') {
        await p.evaluate(() => navigator.serviceWorker.ready.then(() => true))
        await p.context().setOffline(true)
        await p.reload()
        await p.waitForSelector('.model')
      }
      const seq = await p.locator('.moves').innerText()
      assert.equal(await p.locator('#solution').count(), 0)
      assert.equal(await p.locator('nav').getByText('Cách giải').count(), 1)
      await btn('Cách giải')
      await p.waitForSelector('.algDetails')
      await btn('Giải dãy trộn hiện tại')
      assert.equal(await p.locator('.moves').innerText(), seq)
      await p.locator('.formula button').last().click()
      await wait(1810)
      assert((await p.locator('.lesson h3').innerText()).includes('trắng'))
      for (const method of ['Cơ bản', 'ZZ', 'Roux']) {
        await btn(method)
        await p.locator('.formula button').first().waitFor()
      }
      await btn('Về bấm giờ')
      assert.equal(await p.locator('#solution').count(), 0)
      assert.equal(await p.locator('.moves').innerText(), seq)
      await btn('Phát video')
      await wait(300)
      await btn('Tạm dừng')
      await btn('Ảnh')
      const task = p.waitForEvent('download')
      await btn('Tải ảnh PNG')
      const image = await task
      assert(fs.statSync(await image.path()).size > 5000)
      if (!mobile) {
        await p.keyboard.down('Space')
        await wait(420)
        await p.keyboard.up('Space')
      } else {
        await p.locator('#digits').scrollIntoViewIfNeeded()
        const d = await p.locator('#digits').boundingBox()
        const session = await p.context().newCDPSession(p)
        await session.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ x: d.x + d.width / 2, y: d.y + d.height / 2 }],
        })
        await wait(420)
        await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      }
      await wait(350)
      assert.equal(await p.locator('#solution').count(), 0)
      assert(await p.locator('.timer.running').evaluate((el) => el.offsetWidth >= innerWidth - 2))
      assert.notEqual(await p.locator('.digits').innerText(), '0.00')
      if (mobile) await p.locator('#digits').tap()
      else await p.keyboard.press('Space')
      await p.waitForSelector('.results button')
      await click('.results button')
      await btn('+2')
      await btn('Đóng')
      await p.reload()
      await p.waitForSelector('.results button')
      assert((await p.locator('.results').innerText()).includes('+2'))
      await click('.selectType')
      await p.locator('.eventMenu button').nth(11).click()
      await p.waitForSelector('twisty-player')
      await btn('Ảnh')
      await p.waitForSelector('twisty-player')
      await wait(400)
      await btn('Cách giải')
      await btn('Giải dãy trộn hiện tại')
      await p.waitForSelector('twisty-player')
      await btn('Trộn mới')
      await btn('Bấm giờ')
      assert.equal(await p.locator('#solution').count(), 0)
      await p.close()
      console.log(mode + ' OK')
    }
    assert.deepEqual(errors, [])
  } finally {
    server.close()
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
