const { chromium } = require('playwright')
const assert = require('node:assert/strict'),
  Cube = require('cubejs'),
  path = require('node:path')
;(async () => {
  const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
  const { grid, states } = await import('../src/cube.js')
  const { oll } = await import('../src/grip.js')
  try {
    const p = await b.newPage({ viewport: { width: 1190, height: 950 } })
    p.setDefaultTimeout(4800)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    const shot = async (name) => {
      if (process.env.SCREENSHOTS)
        await p.screenshot({ path: path.join(process.env.SCREENSHOTS, name + '.png'), fullPage: true })
    }
    const btn = (name) => p.getByRole('button', { name, exact: true }).first().click()
    await p.goto(require('url').pathToFileURL(path.resolve('dist/CubeFlow.html')).href + '#oll-23')
    await p.waitForSelector('.gripNote')
    await p.waitForTimeout(240)
    await shot('grip-pc')
    assert.match(await p.locator('.algHeading h2').innerText(), /Chữ U.*Đèn pha/)
    const colors = () =>
      p
        .locator('.gripFace')
        .first()
        .locator('rect')
        .evaluateAll((ts) => ts.map((t) => t.getAttribute('fill')))
    assert.deepEqual((await colors()).slice(0, 3), ['#ffda22', '#404040', '#ffda22'])
    await p.setViewportSize({ width: 390, height: 864 })
    await p.waitForTimeout(220)
    await shot('grip-phone')
    await p.getByLabel('Tìm công thức').fill('den pha')
    assert.equal(await p.locator('.algList button').count(), 1)
    let total = 0
    for (const [name, n] of Object.entries({
      CFOP: 4,
      F2L: 41,
      OLL: 57,
      PLL: 21,
      ZBLL: 493,
      COLL: 40,
      CMLL: 42,
    })) {
      await p
        .locator('.libTabs button')
        .filter({ hasText: new RegExp('^' + name) })
        .click()
      await p.locator('.caseSetup').waitFor()
      await btn('Xem setup')
      await p.locator('.caseSetup .chosen').waitFor()
      assert((await colors()).every((v) => v === '#22c55e'))
      await btn('Xem giải')
      await p.waitForSelector('.algBottom > .formula .chosen')
      await btn('Tạm dừng')
      if (name === 'F2L') await shot('grip-pair')
      if (name === 'ZBLL') await shot('grip-zbll')
      const rows = await p.evaluate(async () => {
        const read = (s) => [...document.querySelectorAll(s)].map((e) => e.textContent).join(' ')
        const tick = () => new Promise((resolve) => setTimeout(resolve, 0))
        while (document.querySelector('.loadAlgs')) {
          document.querySelector('.loadAlgs').click()
          await tick()
        }
        const rows = []
        for (const button of document.querySelectorAll('.algList button')) {
          button.click()
          await tick()
          rows.push([
            read('.algHeading h2'),
            read('.algBottom > .formula button'),
            read('.caseSetup .formula button'),
            read('.gripText p'),
            document.body.scrollWidth <= innerWidth,
          ])
        }
        return rows
      })
      assert.equal(rows.length, n, name)
      for (const [title, alg, setup, note, fits] of rows) {
        assert(fits, title)
        assert(note.length > 15 && !note.includes('undefined'), title)
        assert.equal(setup, Cube.inverse(alg), title)
        assert(new Cube().move(setup).move(alg).isSolved(), title)
        if (name === 'OLL') {
          const id = +title.split(' ')[1]
          assert.equal(note, oll[id])
          const state = grid(3, states(3, ['z2', ...setup.split(' ')]).at(-1))
          if (id === 23)
            assert.equal(
              state.F.slice(0, 3)
                .map((c) => (c === 'D' ? 1 : 0))
                .join(''),
              '101',
            )
        }
      }
      total += n
      console.log(name, n, 'OK')
    }
    assert.deepEqual(errors, [])
    console.log('Verified', total)
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
