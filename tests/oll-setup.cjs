const { chromium } = require('playwright')
const Cube = require('cubejs'),
  assert = require('node:assert/strict')
const path = require('node:path')
;(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
  try {
    const p = await browser.newPage({ viewport: { width: 1190, height: 919 } })
    const errors = []
    p.setDefaultTimeout(3500)
    p.on('pageerror', (err) => errors.push(err.message))
    const btn = (name) => p.getByRole('button', { name, exact: true }).first().click()
    const shot = async (name) => {
      if (process.env.SCREENSHOTS)
        await p.screenshot({ path: path.join(process.env.SCREENSHOTS, name + '.png'), fullPage: true })
    }
    await p.goto(require('url').pathToFileURL(path.resolve('dist/CubeFlow.html')).href + '#cong-thuc')
    await p.locator('.caseSetup').waitFor()
    await p.waitForTimeout(250)
    await shot('oll-setup')
    await btn('Xem setup')
    await p.locator('.caseSetup button.chosen').waitFor()
    await p.locator('[title="Tạm dừng"]').waitFor()
    await btn('Xem giải')
    await p.locator('.algBottom > .formula button.chosen').waitFor()
    await p.locator('.caseSetup .formula button').nth(3).click()
    await p.locator('.caseSetup .formula button:nth-child(4).chosen').waitFor()
    await btn('Trường hợp tiếp theo')
    assert.equal(await p.locator('.caseSetup button.chosen').count(), 0)
    await p.locator('.loadAlgs').click()
    await p.setViewportSize({ width: 375, height: 850 })
    const entries = await p.evaluate(() => {
      const algs = [...document.querySelectorAll('.algList button')]
      const read = (selector) =>
        [...document.querySelectorAll(selector)].map((el) => el.textContent).join(' ')
      return new Promise((resolve) => {
        const data = []
        function next() {
          if (!algs.length) return resolve(data)
          algs.shift().click()
          requestAnimationFrame(() => {
            data.push([
              read('.algHeading h2'),
              read('.algBottom > .formula button'),
              read('.caseSetup .formula button'),
              document.body.scrollWidth <= innerWidth,
            ])
            next()
          })
        }
        next()
      })
    })
    assert.equal(entries.length, 57)
    assert.equal(new Set(entries.map((x) => x[0])).size, 57)
    for (const [name, alg, setup, fits] of entries) {
      assert(fits, name)
      assert.equal(setup, Cube.inverse(alg), name)
      assert(new Cube().move(setup).move(alg).isSolved(), name)
    }
    await shot('oll-mobile')
    await p.locator('.libTabs button').filter({ hasText: 'F2L' }).click()
    assert.equal(await p.locator('.caseSetup').count(), 1)
    await p.locator('.libTabs button').filter({ hasText: 'CFOP' }).click()
    await p.locator('.algList button').nth(2).click()
    await p.locator('.caseSetup').waitFor()
    assert.deepEqual(errors, [])
    console.log('All 57 OLL setup sequences, CFOP example, playback, mobile width OK')
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
