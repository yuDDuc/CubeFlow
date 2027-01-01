const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
;(async () => {
  const b = await chromium.launch({ channel: 'msedge' })
  try {
    const p = await b.newPage({ viewport: { width: 360, height: 790 } })
    p.setDefaultTimeout(4000)
    await p.goto(
      process.argv[2] ||
        require('url').pathToFileURL(path.resolve('dist/CubeFlow.html')).href + '#oll-23',
    )
    const input = p.getByLabel('Tìm công thức')
    const group = p.getByLabel('Nhóm công thức')
    const check = async (q, expected) => {
      await input.fill(q)
      const heading = await p.locator('.algHeading h2').innerText()
      assert(heading.includes(expected), q + ' => ' + heading)
      console.log(q, heading)
    }
    await check('hinh vuong', 'OLL 5')
    await check('con ca', 'OLL 9')
    await check('co le', 'OLL 29')
    await check('Anti-Sune', 'OLL 26')
    await check('OLL 23', 'Đèn pha')
    for (const [key, term] of [
      ['F2L', 'F2L 41'],
      ['PLL', 'T perm'],
      ['ZBLL', 'ZBLL T 1'],
      ['COLL', 'Anti-Sune'],
      ['CMLL', 'CMLL U 1'],
    ]) {
      await p
        .locator('.libTabs button')
        .filter({ hasText: new RegExp('^' + key) })
        .click()
      await check(term, key)
      await input.fill('')
      const options = await group.locator('option').allTextContents()
      for (const opt of options.slice(1)) {
        await group.selectOption({ label: opt })
        await p.locator('.algHeading h2').waitFor()
        assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth), key + opt)
      }
      console.log(key, options.length - 1, 'groups')
    }
  } finally {
    await b.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
