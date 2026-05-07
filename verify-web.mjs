import { chromium } from 'playwright-chromium'

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 1366, height: 940 } })
await page.goto('http://localhost:8080/index.html', { waitUntil: 'networkidle' })
await page.evaluate(() => localStorage.clear())
await page.reload({ waitUntil: 'networkidle' })

const initiallyLocked = await page.locator('#stage-2.locked').count()
await page.locator('[data-stage="1"][data-option="1"]').click()
const unlocked = await page.locator('#stage-2.locked').count()
const progressText = await page.locator('#progressText').textContent()

if (initiallyLocked !== 1 || unlocked !== 0 || progressText?.trim() !== '1 / 6') {
  throw new Error(`Unexpected quiz gate state: initiallyLocked=${initiallyLocked}, unlocked=${unlocked}, progress=${progressText}`)
}

await page.evaluate(() => localStorage.setItem('case10-question5-progress-v2', '5'))
await page.reload({ waitUntil: 'networkidle' })
for (const order of [1, 2, 3, 4, 5]) {
  await page.locator(`#sorter button[data-order="${order}"]`).click()
}
await page.locator('#checkSort').click()
const sortText = await page.locator('#sortFeedback').textContent()
if (!sortText?.includes('排序正確')) {
  throw new Error(`Sorter did not validate correctly: ${sortText}`)
}

await page.screenshot({ path: 'web-preview.png', fullPage: true })
await browser.close()
