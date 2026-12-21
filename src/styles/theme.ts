import { palette } from './palette'

export function startTheme() {
  const root = document.documentElement
  const dark = matchMedia('(prefers-color-scheme: dark)')
  const hover = matchMedia('(any-hover: hover)')
  let timer: number

  function refresh() {
    clearTimeout(timer)
    const now = new Date()
    const minutes = now.getHours() * 60 + now.getMinutes()
    const month = now.getMonth()
    const days = new Date(now.getFullYear(), month + 1, 0).getDate()
    const phase = month - 0.5 + (now.getDate() - 1 + minutes / 1440) / days
    root.dataset.theme = dark.matches ? 'dark' : 'light'
    for (const [key, value] of Object.entries(palette(minutes, phase, dark.matches))) {
      root.style.setProperty('--' + key, value)
    }
    window.dispatchEvent(new Event('palettechange'))
    timer = window.setTimeout(refresh, 60010 - now.getSeconds() * 1000 - now.getMilliseconds())
  }

  function trackInput(event: PointerEvent) {
    if (event.type === 'pointermove' && !event.movementX && !event.movementY) return
    root.toggleAttribute('data-mouse', event.pointerType === 'mouse' && hover.matches)
  }
  document.addEventListener('pointerdown', trackInput, { capture: true, passive: true })
  document.addEventListener('pointermove', trackInput, { capture: true, passive: true })
  dark.addEventListener('change', refresh)
  window.addEventListener('pageshow', refresh)
  document.addEventListener('visibilitychange', refresh)
  refresh()
}
