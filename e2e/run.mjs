// End-to-end checks against the running app, in a real browser.
//
// Start the backend (port 8000) and frontend (port 5173) first, then:
//   npm install
//   npm test                    run the checks
//   npm run test:screenshots    also refresh docs/screenshots/
//
// Uses your installed Google Chrome. Set BROWSER_CHANNEL=msedge to use Edge instead.

import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SAMPLES = path.join(ROOT, 'samples')
const SHOTS = path.join(ROOT, 'docs', 'screenshots')
const APP = process.env.APP_URL ?? 'http://localhost:5173'
const TAKE_SCREENSHOTS = process.argv.includes('--screenshots')

const results = []
function check(name, ok, detail = '') {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`)
}

async function screenshot(page, file, options = {}) {
  if (!TAKE_SCREENSHOTS) return
  if (options.fullPage) {
    // Sections slide in when scrolled into view, so scroll through the page first.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 400) {
        window.scrollTo({ top: y, behavior: "instant" })
        await new Promise((r) => setTimeout(r, 60))
      }
      window.scrollTo({ top: 0, behavior: "instant" })
    })
  }
  await page.waitForTimeout(900) // let the fade-in animations finish
  await page.screenshot({ path: path.join(SHOTS, file), animations: 'disabled', ...options })
}

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'chrome', headless: true })
const consoleErrors = []

async function openApp(viewport) {
  const page = await browser.newPage({ viewport })
  page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()))
  page.on('pageerror', (e) => consoleErrors.push(String(e)))
  await page.goto(APP)
  await page.waitForSelector('text=Turn your resume into a')
  return page
}

const upload = (page, file) => page.setInputFiles('input[type=file]', path.join(SAMPLES, file))
const generate = (page) => page.click('button:has-text("Generate portfolio")')
const alertText = async (page) => (await page.waitForSelector('[role=alert]')).textContent()
const navLinks = (page) => page.$$eval('nav ul a', (links) => links.map((a) => a.textContent).join(','))
// The page clips sideways overflow (so it never scrolls), which would hide a layout bug.
// So also look for any real content (text, cards) sticking out past the right edge.
const horizontalOverflow = (page) =>
  page.evaluate(() => {
    const pageOverflow = document.documentElement.scrollWidth - window.innerWidth
    // Things inside a container that scrolls or hides on purpose (the mobile nav, code
    // blocks) are fine. The page-level `overflow-x: clip` is not a reason to ignore it.
    const insideScroller = (el) => {
      for (let p = el.parentElement; p; p = p.parentElement) {
        if (['auto', 'scroll', 'hidden'].includes(getComputedStyle(p).overflowX)) return true
      }
      return false
    }
    const content = [...document.querySelectorAll('h1, h2, h3, p, li, a, .glass')].filter(
      (el) => !el.closest('[aria-hidden="true"]') && !insideScroller(el),
    )
    const worst = Math.max(0, ...content.map((el) => el.getBoundingClientRect().right - window.innerWidth))
    return Math.round(Math.max(pageOverflow, worst))
  })

try {
  // ---------- Desktop: validation and errors ----------
  const page = await openApp({ width: 1440, height: 900 })
  await screenshot(page, '01-landing.png')
  check('Generate button disabled with no file', await page.isDisabled('button:has-text("Generate portfolio")'))

  await page.setInputFiles('input[type=file]', { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hi') })
  check('.txt rejected in the browser', await page.isVisible('text=Only PDF files are supported'))

  await upload(page, 'not-really-a-pdf.pdf')
  await generate(page)
  check('Renamed non-PDF rejected by backend', (await alertText(page)).includes("isn't a valid PDF"))
  check('File stays selected after a server error', await page.isVisible('text=not-really-a-pdf.pdf'))
  await screenshot(page, '09-error-invalid-pdf.png')

  await page.click('button[aria-label="Remove file"]')
  await upload(page, 'scanned-no-text.pdf')
  check('Old error cleared when a new file is picked', !(await page.isVisible('[role=alert]')))
  await generate(page)
  check('Scanned PDF shows "no text" error', (await alertText(page)).includes('scanned image'))

  await page.click('button[aria-label="Remove file"]')
  await upload(page, 'password-protected.pdf')
  await generate(page)
  check('Password-protected PDF shows error', (await alertText(page)).includes('password-protected'))

  // ---------- Desktop: full resume ----------
  await page.click('button[aria-label="Remove file"]')
  await upload(page, 'full-resume.pdf')
  await screenshot(page, '02-file-selected.png')

  // Slow the API down so the processing screen is visible.
  await page.route('**/api/resume/parse', async (route) => {
    await new Promise((r) => setTimeout(r, 2500))
    await route.continue()
  })
  let parseCalls = 0
  page.on('request', (r) => r.url().includes('/api/resume/parse') && parseCalls++)
  await generate(page)
  await page.waitForSelector('text=Creating your portfolio')
  await page.waitForTimeout(1000)
  await screenshot(page, '03-processing.png')
  await page.waitForSelector('h1:has-text("Riya Kapoor")', { timeout: 15000 })
  await page.unroute('**/api/resume/parse')
  check('One click sends exactly one request', parseCalls === 1, `requests=${parseCalls}`)

  const fullNav = await navLinks(page)
  check(
    'Nav lists every section',
    fullNav === 'About,Experience,Projects,Skills,Education,Certifications,Achievements,Contact',
    fullNav,
  )
  for (const text of [
    'Full Stack Developer',
    'Northwind Analytics',
    'CampusCart',
    'TypeScript',
    'CGPA: 8.7/10',
    'AWS Certified Cloud Practitioner',
    'Smart India Hackathon',
    'riya.kapoor@example.com',
  ]) {
    check(`Shows "${text}"`, (await page.locator(`text=${text}`).count()) > 0)
  }
  check('Hobbies section not shown', (await page.locator('text=Chess').count()) === 0)
  await screenshot(page, '04-portfolio-desktop.png', { fullPage: true })

  await page.click('button:has-text("Extracted data")')
  await page.waitForSelector('dialog[open]')
  await screenshot(page, '05-extracted-json.png')
  await page.keyboard.press('Escape')
  check('JSON viewer closes on Escape', (await page.locator('dialog[open]').count()) === 0)

  await page.emulateMedia({ media: 'print' })
  check('App toolbar hidden when printing', await page.$eval('button:has-text("Print")', (el) => el.offsetParent === null))
  await page.emulateMedia({ media: 'screen' })

  // ---------- Start over with a minimal resume ----------
  await page.click('button:has-text("Upload another")')
  await page.waitForSelector('text=Turn your resume into a')
  check('Start over clears the selected file', await page.isDisabled('button:has-text("Generate portfolio")'))

  await upload(page, 'minimal-resume.pdf')
  await generate(page)
  await page.waitForSelector('h1:has-text("Arjun Nair")')
  const minimalNav = await navLinks(page)
  check('Minimal resume shows only its own sections', minimalNav === 'Skills,Education,Contact', minimalNav)
  check('No empty About/Experience/Projects sections', (await page.locator('#about, #experience, #projects').count()) === 0)
  await screenshot(page, '07-portfolio-minimal.png', { fullPage: true })

  await page.click('button:has-text("Upload another")')
  await upload(page, 'unusual-headings-resume.pdf')
  await generate(page)
  await page.waitForSelector('h1:has-text("Meera Iyer")')
  check('Unusual headings: experience still found', (await page.locator('text=Orbit Retail').count()) > 0)
  await page.close()

  // ---------- Mobile and tablet ----------
  for (const [label, viewport, shots] of [
    ['mobile', { width: 390, height: 844 }, true],
    ['tablet', { width: 820, height: 1180 }, false],
  ]) {
    const p = await openApp(viewport)
    if (shots) await screenshot(p, '08-landing-mobile.png', { fullPage: true })
    await upload(p, 'full-resume.pdf')
    await generate(p)
    await p.waitForSelector('h1:has-text("Riya Kapoor")')
    const overflow = await horizontalOverflow(p)
    check(`No sideways scrolling on ${label}`, overflow <= 0, `overflow=${overflow}px`)
    if (shots) await screenshot(p, '06-portfolio-mobile.png', { fullPage: true })
    await p.close()
  }

  // ---------- Network problems (simulated) ----------
  const net = await openApp({ width: 1280, height: 800 })
  await upload(net, 'full-resume.pdf')

  await net.route('**/api/resume/parse', (route) => route.abort('failed'))
  await generate(net)
  check('Network failure shows a friendly message', (await alertText(net)).includes("Couldn't reach the server"))
  await net.unroute('**/api/resume/parse')

  await net.route('**/api/resume/parse', (route) =>
    route.fulfill({ status: 502, contentType: 'text/plain', body: 'Bad Gateway' }),
  )
  await generate(net)
  check('Backend down (proxy 502) shows a friendly message', (await alertText(net)).includes("isn't responding"))
  await net.unroute('**/api/resume/parse')

  await net.route('**/api/resume/parse', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '{"hello":"world"}' }),
  )
  await generate(net)
  check('Unexpected response shape handled', (await alertText(net)).includes('something unexpected'))
  await net.unroute('**/api/resume/parse')

  await net.route('**/api/resume/parse', async (route) => {
    await new Promise((r) => setTimeout(r, 3000))
    await route.continue().catch(() => {}) // the request was cancelled, that's fine
  })
  await generate(net)
  await net.waitForSelector('text=Creating your portfolio')
  await net.click('button:has-text("Cancel")')
  await net.waitForSelector('text=Turn your resume into a')
  check('Cancel goes back to upload with no error', (await net.locator('[role=alert]').count()) === 0)
  await net.close()

  // The failed requests above log "Failed to load resource" on purpose; anything else is a bug.
  const unexpected = consoleErrors.filter((e) => !/Failed to load resource|net::/.test(e))
  check('No unexpected console errors', unexpected.length === 0, unexpected.join(' | '))
} catch (err) {
  check('Test run finished without crashing', false, err.message.split('\n')[0])
} finally {
  await browser.close()
}

const failed = results.filter((r) => !r.ok).length
console.log(`\n${results.length - failed}/${results.length} passed`)
process.exit(failed ? 1 : 0)
