const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const serve = require('../scripts/serve.cjs')
const click = (p, name) => p.getByRole('button', { name, exact: true }).first().click()
const count = (p, n) => p.waitForSelector('.history h2 span:text-is("' + n + '")')
const metrics = (p) => p.locator('.metrics strong').allTextContents()
const digits = (p) => p.locator('.digits').innerText()
async function start(p) {
  await p.bringToFront()
  await p.keyboard.down('Space')
  await p.waitForSelector('.timer.ready')
  await p.keyboard.up('Space')
  await p.waitForSelector('.timer.running')
}
async function stop(p) {
  await p.bringToFront()
  await p.keyboard.press('Space')
  await p.waitForSelector('.timer.idle')
}
;(async () => {
  const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
  const server = await serve()
  try {
    const ctx = await b.newContext()
    ctx.setDefaultTimeout(5000)
    const errors = []
    ctx.on('weberror', (e) => errors.push(e.error().message))
    const url = 'http://127.0.0.1:' + server.address().port
    const timer = await ctx.newPage(),
      stats = await ctx.newPage()
    await timer.goto(url)
    await stats.goto(url)
    await click(stats, 'Thống kê')
    const check = async (n) => {
      await Promise.all([count(timer, n), count(stats, n)])
      assert.deepEqual(await metrics(timer), await metrics(stats))
      assert.deepEqual(
        await timer.locator('.results strong').allTextContents(),
        await stats.locator('.results strong').allTextContents(),
      )
    }
    await check(0)
    await click(timer, 'Tùy chọn lịch sử')
    await click(timer, 'Nhập / xuất dữ liệu')
    const history = Array.from({ length: 12 }, (_, i) =>
      [
        i + 1,
        new Date(1700000000000 + i * 50000).toISOString(),
        '3×3',
        10000 + i * 100,
        '',
        '',
        '"R U F2"',
        '',
        '',
      ].join(','),
    )
    await timer.locator('input[type=file]').setInputFiles({
      name: 'history.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(
        [
          'Lượt,Ngày,Loại,Thời gian gốc (ms),Phạt,Kết quả,Scramble,Quan sát (ms),Chênh lệch (ms)',
          ...history,
        ].join('\n'),
      ),
    })
    await check(12)
    assert.equal(await digits(timer), '11.10')
    await click(timer, 'Thống kê')
    await check(12)
    await click(timer, 'Bấm giờ')
    await stats.locator('.results button').first().click()
    await click(stats, '+2')
    await click(stats, 'Đóng')
    await timer.waitForSelector('.digits:text-is("13.10")')
    await check(12)
    await timer.locator('.results button').first().click()
    await click(timer, 'Xóa lượt')
    await click(timer, 'Xóa')
    await check(11)
    assert.equal(await digits(timer), '11.00')
    await click(stats, 'Tùy chọn lịch sử')
    await click(stats, 'Tạo phiên mới')
    await check(0)
    assert.equal(await digits(timer), '0.00')
    await click(timer, 'Phiên 2')
    await click(timer, 'Phiên 1')
    await check(11)
    assert.equal(await digits(timer), '11.00')
    await start(timer)
    await stop(timer)
    await check(12)
    await stats.reload()
    await click(stats, 'Thống kê')
    await check(12)
    // A switch in the other tab must not move an in-progress solve to a different session.
    await start(timer)
    await click(stats, 'Phiên 1')
    await click(stats, 'Phiên 2')
    await stop(timer)
    await check(0)
    await click(timer, 'Phiên 2')
    await click(timer, 'Phiên 1')
    await check(13)
    await click(timer, 'Hồ sơ người chơi')
    await timer.getByLabel('Tên người chơi').fill('Second')
    await click(timer, 'Thêm')
    await count(timer, 0)
    await start(timer)
    await stop(timer)
    await count(timer, 1)
    await count(stats, 13)
    assert.deepEqual(errors, [])
    console.log(
      'CSV, timer and stats, two tabs, penalties, deletion, session switches, reload, in-flight solves, profile isolation OK',
    )
  } finally {
    await b.close()
    server.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
