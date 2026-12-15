import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
const {
  BASE_URL: base,
  ADMIN_TOKEN: owner,
  LNBITS_CORE_PATH: core,
  ORDERS_SOURCE: original
} = process.env
assert.ok(/^http:\/\/127\.0\.0\.1:\d+$/.test(base))
const require = createRequire(core + '/package.json')
const {chromium} = require('playwright')
const zx = require('zxing-wasm/reader')
zx.setZXingModuleOverrides({
  wasmBinary: readFileSync(
    require.resolve('zxing-wasm/reader/zxing_reader.wasm')
  )
})
async function decode(image) {
  const [qr] = await zx.readBarcodesFromImageFile(
    new Blob([image], {type: 'image/png'})
  )
  assert.ok(qr?.text, 'QR unreadable')
  return qr.text
}
const browser = await chromium.launch()
try {
  for (const [width, height] of [
    [1440, 960],
    [390, 844]
  ]) {
    for (const dark of [false, true]) {
      for (const legacy of original ? [true, false] : [false]) {
        const context = await browser.newContext({
          viewport: {width, height},
          timezoneId: 'UTC'
        })
        const page = await context.newPage()
        const name =
          (legacy ? 'orders' : 'orderdesk') +
          '-' +
          width +
          (dark ? '-dark' : '-light')
        let step = 'setup'
        const errors = []
        page.on('pageerror', e => errors.push(e.name))
        page.on('console', m => {
          if (m.type() === 'error' || /content security policy/i.test(m.text()))
            errors.push(
              m
                .text()
                .split('?')[0]
                .replace(/[a-z0-9_=-]{16,}/gi, '[redacted]')
                .slice(0, 120)
            )
        })
        page.setDefaultTimeout(18000)
        const ui = legacy
          ? page
          : page.frameLocator('iframe.wasm-extension-frame')
        const button = (name, root = ui) =>
          root.getByRole('button', {name, exact: true})
        async function shot(label, selectors) {
          await page.waitForTimeout(380)
          await page.screenshot({
            path: 'dist/' + name + '-' + label + '.png',
            fullPage: true,
            mask: selectors ? [ui.locator(selectors)] : [],
            style: legacy
              ? 'tbody td:nth-child(9),tbody td:last-child,.q-card__section:nth-child(3) .text-subtitle2 + .text-caption { color: transparent !important; overflow-wrap: anywhere !important; }'
              : undefined,
            maskColor: '#787680'
          })
        }
        try {
          await page.addInitScript(() => {
            if (window === window.top && location.protocol === 'http:')
              localStorage.setItem('lnbits.disclaimerShown', 'true')
          })
          await context.addCookies([
            {name: 'cookie_access_token', value: owner, url: base},
            {name: 'is_lnbits_user_authorized', value: 'true', url: base}
          ])
          step = 'admin'
          await page.goto(
            base + (legacy ? '/orders/' : '/ext/orderdesk') + '?dark=' + dark
          )
          const row = ui
            .locator('tbody tr')
            .filter({hasText: 'Corner Roasters'})
          await row.first().waitFor()
          await ui
            .locator(dark ? 'body.body--dark' : 'body.body--light')
            .waitFor()
          const hidden = null
          await shot('admin', hidden)
          step = 'settings'
          await ui.locator('#settingsCard button').first().click()
          await ui
            .getByText('Fiat denomination', {exact: true})
            .first()
            .waitFor()
          await shot('settings', hidden)
          await ui.getByText('Business details', {exact: true}).click()
          await ui.getByText('Business name', {exact: true}).first().waitFor()
          await button(legacy ? 'Cancel' : 'Update').click()
          const expected = process.env[legacy ? 'OLD_URL' : 'NEW_URL']
          if (!legacy) {
            step = 'shipping'
            await button('Mark shipped').first().click()
            await button('Mark unshipped').first().waitFor()
            await button('Mark unshipped').first().click()
            await button('Mark shipped').first().waitFor()
            const search = ui.locator('#ordersCard input').first()
            await search.fill('Nonexistent shop')
            await row.first().waitFor({state: 'hidden'})
            await search.fill('Corner')
            await row.first().waitFor()
            if (width === 1440 && !dark) {
              step = 'csv'
              await ui
                .locator('#ordersCard button')
                .filter({hasText: 'CSV'})
                .first()
                .click()
              await page.getByText('Download CSV?').waitFor()
              const wait = page.waitForEvent('download')
              await button('OK', page).click()
              const file = await wait
              const csv = readFileSync(await file.path(), 'utf8')
              assert.ok(
                csv.includes('Corner Roasters') && !csv.includes('Hash')
              )
              await file.delete()
              step = 'owner label'
              await button('Print shipping label').click()
              await page.getByText('Print QR labels (1)?').waitFor()
              await button('Cancel', page).click()
            }
          }
          await page.goto('about:blank')
          await context.clearCookies()
          step = 'tracking'
          await page.goto(expected + '?dark=' + dark)
          await ui.getByText('Roasted beans', {exact: true}).first().waitFor()
          await ui
            .locator(dark ? 'body.body--dark' : 'body.body--light')
            .waitFor()
          await shot(
            'public',
            '.q-card__section:nth-child(3) .text-subtitle2 + .text-caption'
          )
          if (!legacy && width === 1440 && !dark) {
            step = 'invoice'
            await button('Print Order').click()
            await page.getByText('Print invoice?').waitFor()
            await button('OK', page).click()
            const invoice = page.frameLocator(
              'iframe[title="Invoice print preview"]'
            )
            assert.ok(
              (await invoice.locator('table').innerText()).includes(
                'Roasted beans'
              )
            )
            step = 'tracking QR'
            await button('Print Label').click()
            await page.getByText('Print QR labels (1)?').waitFor()
            await button('OK', page).click()
            const preview = page.frameLocator(
              'iframe[title="QR label print preview"]'
            )
            const svg = await preview
              .locator('svg')
              .evaluate(node => new XMLSerializer().serializeToString(node))
            const proof = await context.newPage()
            const source =
              'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64')
            await proof.setContent(
              '<img width="720" height="720" src="' + source + '">'
            )
            assert.ok(
              (await decode(await proof.locator('img').screenshot())) ===
                expected
            )
            await proof.close()
          }
          if (!legacy) assert.deepEqual(errors, [])
          else if (errors.length)
            console.log('Original page errors', errors.length)
          console.log('PASS', name)
        } catch (e) {
          console.warn(
            'action',
            e.message
              .split('\n')
              .slice(0, 3)
              .join(' ')
              .split('?')[0]
              .replace(/[a-z0-9_=-]{16,}/gi, '[redacted]')
              .slice(0, 180)
          )
          throw new Error(
            name + ' ' + step + ' ' + e.name + ' ' + errors.join(',')
          )
        } finally {
          await context.close()
        }
      }
    }
  }
} finally {
  await browser.close()
}
