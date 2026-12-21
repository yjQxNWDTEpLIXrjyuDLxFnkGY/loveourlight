import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const tools = [
  ['word count', '/tools/word-count/'],
  ['soft sphere', '/tools/soft-sphere/'],
  ['compound interest', '/tools/compound-interest/'],
  ['.md viewer', '/tools/md-viewer/'],
  ['usage limits', '/tools/usage-limit/'],
]

const buttons = [
  { name: 'settings', path: '/tools/word-count/', feedback: 'backgroundColor' },
  { name: 'update projection', path: '/tools/compound-interest/', feedback: 'boxShadow' },
]

let server
let browser
let baseURL

before(async () => {
  server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  baseURL = `http://127.0.0.1:${server.httpServer.address().port}`
  browser = await chromium.launch({ channel: process.env.BROWSER_TEST_CHANNEL })
})

after(async () => {
  try {
    await browser?.close()
  } finally {
    await server?.close()
  }
})

async function checkEntrance(page, name, reducedMotion) {
  const heading = page.getByRole('heading', { name, exact: true, level: 1 })
  const entrance = await heading.evaluate((element) => {
    const tool = element.closest('main > *')
    const style = getComputedStyle(tool)
    return { name: style.animationName, duration: style.animationDuration, opacity: style.opacity }
  })

  if (reducedMotion === 'reduce') {
    assert.equal(entrance.name, 'none')
    assert.equal(entrance.opacity, '1')
  } else {
    assert.equal(entrance.name, 'fade-rise')
    assert.equal(entrance.duration, '0.3s')
    await page.waitForFunction(() => window.toolEntranceFinished)
  }
}

async function buttonSurface(button, feedback) {
  return button.evaluate(async (element, property) => {
    // Wait for the current squish or rebound to reach its end before sampling the surface.
    getComputedStyle(element, '::before').transform
    const transitions = element.getAnimations({ subtree: true }).filter(
      (animation) => animation.transitionProperty === 'transform',
    )
    await Promise.all(transitions.map((animation) => animation.finished))
    const surface = getComputedStyle(element, '::before')
    return {
      transform: surface.transform,
      transitionDuration: surface.transitionDuration.split(',')[0],
      feedback: surface[property],
      buttonScale: getComputedStyle(element).scale,
    }
  }, feedback)
}

for (const reducedMotion of ['no-preference', 'reduce']) {
  for (const [name, path] of tools) {
    test(`${name} entrance on direct load and home navigation (${reducedMotion})`, async (t) => {
      const page = await browser.newPage({ baseURL, reducedMotion })
      t.after(() => page.close())
      await page.addInitScript(() => {
        window.toolEntranceFinished = false
        document.addEventListener('animationend', (event) => {
          if (event.animationName === 'fade-rise' && event.target.matches('main > *')) {
            window.toolEntranceFinished = true
          }
        })
      })

      const response = await page.goto(path)
      assert.equal(response.status(), 200)
      await checkEntrance(page, name, reducedMotion)

      await page.goto('/')
      await page.getByRole('main').getByRole('link', { name, exact: true }).click()
      assert.equal(new URL(page.url()).pathname, path.slice(0, -1))
      await checkEntrance(page, name, reducedMotion)
    })
  }

  for (const { name, path, feedback } of buttons) {
    test(`${name} press and release (${reducedMotion})`, async (t) => {
      const page = await browser.newPage({ baseURL, reducedMotion })
      t.after(() => page.close())
      await page.goto(path)
      const button = page.getByRole('button', { name, exact: true })
      await button.hover()
      const idle = await buttonSurface(button, feedback)

      await page.mouse.down()
      const pressed = await buttonSurface(button, feedback)
      assert.equal(pressed.buttonScale, 'none')

      if (reducedMotion === 'reduce') {
        assert.equal(pressed.transform, 'none')
        assert.equal(pressed.transitionDuration, '0s')
        assert.notEqual(pressed.feedback, idle.feedback)
      } else {
        assert.equal(pressed.transform, 'matrix(1.09, 0, 0, 0.83, 0, 0)')
        assert.equal(pressed.transitionDuration, '0.11s')
      }

      await page.mouse.up()
      const released = await buttonSurface(button, feedback)
      assert.equal(released.transform, 'none')
      assert.equal(released.transitionDuration, reducedMotion === 'reduce' ? '0s' : '0.26s')
    })
  }
}
