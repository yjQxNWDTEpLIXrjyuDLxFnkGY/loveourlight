import { useEffect, useRef, useState } from 'react'
import { sampleOscillationFrame } from './oscillation'
import './SoftSpherePage.css'

const W = 800
const H = 460
const FLOOR_Y = H - 70
const N = 72
const R = 105

type Constraint = { a: number; b: number; t: 'e' | 's' | 'c'; r: number }

export function SoftSpherePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const softRef = useRef(60)
  const gravRef = useRef(100)
  const oscillationRef = useRef<{ low: boolean; nextAt: number } | null>(null)
  const [softness, setSoftness] = useState(60)
  const [gravity, setGravity] = useState(100)
  const [dropKey, setDropKey] = useState(0)
  const [oscillating, setOscillating] = useState(false)

  gravRef.current = gravity

  function changeSoftness(value: number) {
    oscillationRef.current = null
    softRef.current = value
    setOscillating(false)
    setSoftness(value)
  }

  function toggleOscillation() {
    if (oscillationRef.current) {
      changeSoftness(softRef.current)
    } else {
      oscillationRef.current = { low: true, nextAt: performance.now() }
      setOscillating(true)
    }
  }

  useEffect(() => {
    const cv = canvasRef.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return

    let px: number[] = []
    let py: number[] = []
    let ox: number[] = []
    let oy: number[] = []
    let vx: number[] = []
    let vy: number[] = []
    let A0 = 0
    let cons: Constraint[] = []
    let drag: { x: number; y: number } | null = null
    let last = performance.now()
    let raf = 0
    let alive = true

    function area() {
      let s = 0
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N
        s += px[i] * py[j] - px[j] * py[i]
      }
      return Math.abs(s) / 2
    }

    function init() {
      px = []
      py = []
      ox = []
      oy = []
      vx = []
      vy = []
      const cx = W / 2
      const cy = FLOOR_Y - R - 120
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2
        px.push(cx + R * Math.cos(a))
        py.push(cy + R * Math.sin(a))
        ox.push(px[i])
        oy.push(py[i])
        vx.push(0)
        vy.push(0)
      }
      cons = []
      const add = (i: number, j: number, t: Constraint['t']) => {
        const a = i % N
        const b = ((j % N) + N) % N
        cons.push({ a, b, t, r: Math.hypot(px[a] - px[b], py[a] - py[b]) })
      }
      for (let i = 0; i < N; i++) {
        add(i, i + 1, 'e')
        add(i, i + 2, 's')
        for (let k = -2; k <= 2; k++) add(i, i + N / 2 + k, 'c')
      }
      A0 = area()
    }

    let pointer: number | null = null
    function pos(e: PointerEvent) {
      const r = cv!.getBoundingClientRect()
      if (!r.width || !r.height || !Number.isFinite(e.clientX + e.clientY)) return null
      return {
        x: ((e.clientX - r.left) * W) / r.width,
        y: ((e.clientY - r.top) * H) / r.height,
      }
    }

    const onDown = (e: PointerEvent) => {
      if (pointer !== null) return
      const p = pos(e)
      if (!p || !cv!.isConnected) return
      cv!.setPointerCapture(e.pointerId)
      pointer = e.pointerId
      drag = p
    }
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== pointer) return
      const p = pos(e)
      if (!p) return
      drag.x = p.x
      drag.y = p.y
    }
    const release = () => {
      const id = pointer
      pointer = null
      drag = null
      if (id !== null && cv!.hasPointerCapture(id)) cv!.releasePointerCapture(id)
    }
    const onUp = (e: PointerEvent) => {
      if (e.pointerId === pointer) release()
    }
    const suspend = () => {
      release()
      last = performance.now()
    }

    cv.addEventListener('pointerdown', onDown)
    cv.addEventListener('pointermove', onMove)
    cv.addEventListener('pointerup', onUp)
    cv.addEventListener('pointercancel', onUp)
    cv.addEventListener('lostpointercapture', onUp)
    window.addEventListener('blur', suspend)
    document.addEventListener('visibilitychange', suspend)

    function floor(i: number) {
      if (py[i] > FLOOR_Y) {
        py[i] = FLOOR_Y
        px[i] += (ox[i] - px[i]) * 0.7
      }
    }

    function step(dt: number) {
      const s = softRef.current / 100
      const g = 900 * (gravRef.current / 100)
      const p0 = 1800 * Math.pow(0.05, Math.pow(s, 0.8))
      const kc = Math.min(0.5, 500 * Math.pow(1 - s, 3) * dt * dt) / 4
      const ks = Math.min(0.5, (500 * Math.pow(1 - s, 3) + 8) * dt * dt) / 4
      const A = Math.max(area(), A0 * 0.12)
      const P = (p0 * A0) / A
      const fx = new Array(N).fill(0)
      const fy = new Array(N).fill(0)
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N
        const nx = py[j] - py[i]
        const ny = -(px[j] - px[i])
        fx[i] += 0.5 * P * nx
        fy[i] += 0.5 * P * ny
        fx[j] += 0.5 * P * nx
        fy[j] += 0.5 * P * ny
      }
      for (let i = 0; i < N; i++) {
        vx[i] += fx[i] * dt
        vy[i] += (fy[i] + g) * dt
        if (drag) {
          const d = Math.hypot(px[i] - drag.x, py[i] - drag.y)
          if (d < 70) {
            const w = 1 - d / 70
            vx[i] += (drag.x - px[i]) * 18 * w * dt
            vy[i] += (drag.y - py[i]) * 18 * w * dt
          }
        }
        vx[i] *= 0.996
        vy[i] *= 0.996
        ox[i] = px[i]
        oy[i] = py[i]
        px[i] += vx[i] * dt
        py[i] += vy[i] * dt
      }
      for (let it = 0; it < 4; it++) {
        for (const c of cons) {
          const k = c.t === 'e' ? 1 : c.t === 's' ? ks : kc
          let dx = px[c.b] - px[c.a]
          let dy = py[c.b] - py[c.a]
          const d = Math.hypot(dx, dy) || 1e-6
          const diff = ((d - c.r) / d) * 0.5 * k
          px[c.a] += dx * diff
          py[c.a] += dy * diff
          px[c.b] -= dx * diff
          py[c.b] -= dy * diff
        }
        for (let i = 0; i < N; i++) floor(i)
      }
      for (let i = 0; i < N; i++) {
        floor(i)
        vx[i] = (px[i] - ox[i]) / dt
        vy[i] = (py[i] - oy[i]) / dt
      }
    }

    function cssVar(name: string) {
      return getComputedStyle(cv!).getPropertyValue(name).trim()
    }

    function draw() {
      const wall = cssVar('--ss-wall')
      const table = cssVar('--ss-table')
      const body1 = cssVar('--ss-body1')
      const body2 = cssVar('--ss-body2')

      ctx!.fillStyle = wall
      ctx!.fillRect(0, 0, W, H)
      ctx!.fillStyle = table
      ctx!.fillRect(0, FLOOR_Y, W, H - FLOOR_Y)

      let minX = 1e9
      let maxX = -1e9
      let minY = 1e9
      let maxY = -1e9
      for (let i = 0; i < N; i++) {
        minX = Math.min(minX, px[i])
        maxX = Math.max(maxX, px[i])
        minY = Math.min(minY, py[i])
        maxY = Math.max(maxY, py[i])
      }
      const cx = (minX + maxX) / 2
      const w = maxX - minX
      const h = maxY - minY

      const path = new Path2D()
      for (let i = 0; i <= N; i++) {
        const k = i % N
        if (i) path.lineTo(px[k], py[k])
        else path.moveTo(px[k], py[k])
      }
      path.closePath()

      const mx = Math.max(w, h)
      ctx!.save()
      ctx!.fillStyle = body2
      ctx!.fill(path)
      ctx!.clip(path)

      let gr = ctx!.createRadialGradient(
        cx - w * 0.15,
        minY + h * 0.32,
        w * 0.03,
        cx,
        minY + h * 0.55,
        mx * 0.7,
      )
      gr.addColorStop(0, body1)
      gr.addColorStop(0.55, body1)
      gr.addColorStop(1, body2)
      ctx!.fillStyle = gr
      ctx!.fillRect(minX - 10, minY - 10, w + 20, h + 20)

      ctx!.lineJoin = 'round'
      ctx!.strokeStyle = 'rgba(222,150,150,0.16)'
      ctx!.lineWidth = 26
      ctx!.stroke(path)
      ctx!.strokeStyle = 'rgba(120,80,95,0.20)'
      ctx!.lineWidth = 16
      ctx!.stroke(path)
      ctx!.strokeStyle = 'rgba(110,70,85,0.18)'
      ctx!.lineWidth = 5
      ctx!.stroke(path)

      gr = ctx!.createLinearGradient(0, minY + h * 0.45, 0, maxY)
      gr.addColorStop(0, 'rgba(100,70,85,0)')
      gr.addColorStop(1, 'rgba(100,70,85,0.30)')
      ctx!.fillStyle = gr
      ctx!.fillRect(minX - 10, minY, w + 20, h + 10)

      gr = ctx!.createRadialGradient(
        cx - w * 0.2,
        minY + h * 0.28,
        0,
        cx - w * 0.2,
        minY + h * 0.28,
        mx * 0.5,
      )
      gr.addColorStop(0, 'rgba(255,250,248,0.55)')
      gr.addColorStop(1, 'rgba(255,250,248,0)')
      ctx!.fillStyle = gr
      ctx!.fillRect(minX - 10, minY - 10, w + 20, h + 20)

      ctx!.save()
      ctx!.translate(cx - w * 0.22, minY + h * 0.2)
      ctx!.rotate(-0.5)
      ctx!.scale(1, 0.4)
      gr = ctx!.createRadialGradient(0, 0, 0, 0, 0, w * 0.13)
      gr.addColorStop(0, 'rgba(255,255,255,0.5)')
      gr.addColorStop(1, 'rgba(255,255,255,0)')
      ctx!.fillStyle = gr
      ctx!.beginPath()
      ctx!.arc(0, 0, w * 0.13, 0, Math.PI * 2)
      ctx!.fill()
      ctx!.restore()
      ctx!.restore()

      ctx!.lineWidth = 1.2
      ctx!.strokeStyle = 'rgba(150,110,120,0.45)'
      ctx!.stroke(path)
    }

    // Observe the completed frame without modifying any healthy particles.
    let suspectSeconds = 0
    function needsDrop(frame: number) {
      let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity
      for (let i = 0; i < N; i++) {
        const x = px[i], y = py[i]
        if (!Number.isFinite(x) || !Number.isFinite(y) ||
            !Number.isFinite(vx[i]) || !Number.isFinite(vy[i]) ||
            Math.abs(x) > W * 100 || Math.abs(y) > H * 100) return true
        left = Math.min(left, x)
        right = Math.max(right, x)
        top = Math.min(top, y)
        bottom = Math.max(bottom, y)
      }
      // A high bounce can return naturally. At zero gravity it may stay above the canvas.
      const outside = right < 0 || left > W || (bottom < 0 && gravRef.current === 0) || top > H
      const ratio = area() / A0
      const distorted = ratio < 0.015 || ratio > 9 || right-left > 3*W || bottom-top > 3*H
      // Ignore deliberate squashing. Count simulated time, never time spent in another tab.
      suspectSeconds = !drag && (outside || distorted) ? suspectSeconds + frame : 0
      return suspectSeconds >= 1.5
    }

    function loop(t: number) {
      // React can detach the canvas before effect cleanup cancels the last frame.
      if (!alive || !cv!.isConnected) return
      if (!Number.isFinite(t) || t <= last) {
        raf = requestAnimationFrame(loop)
        return
      }
      const frame = Math.min((t - last) / 1000, 1 / 30)
      last = t

      const oscillation = oscillationRef.current
      if (oscillation && t >= oscillation.nextAt) {
        const { softness, durationMs } = sampleOscillationFrame(oscillation.low)
        softRef.current = softness
        setSoftness(softness)
        oscillationRef.current = { low: !oscillation.low, nextAt: t + durationMs }
      }

      const sub = 12
      for (let i = 0; i < sub; i++) step(frame / sub)
      if (needsDrop(frame)) {
        release()
        suspectSeconds = 0
        init()
      }
      draw()
      raf = requestAnimationFrame(loop)
    }

    init()
    raf = requestAnimationFrame(loop)

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      cv.removeEventListener('pointerdown', onDown)
      cv.removeEventListener('pointermove', onMove)
      cv.removeEventListener('pointerup', onUp)
      cv.removeEventListener('pointercancel', onUp)
      cv.removeEventListener('lostpointercapture', onUp)
      window.removeEventListener('blur', suspend)
      document.removeEventListener('visibilitychange', suspend)
      release()
    }
  }, [dropKey])

  return (
    <div className="ss">
      <header>
        <h1 className="tool-heading">soft sphere</h1>
        <p className="tool-description">squish and bounce the stress away.</p>
      </header>

      <canvas
        ref={canvasRef}
        className="ss__canvas"
        width={W}
        height={H}
        aria-label="soft sphere"
      />

      <div className="ss__panel">
        <div className="ss__row">
          <label htmlFor="ss-soft">softness</label>
          <input
            id="ss-soft"
            type="range"
            min={0}
            max={100}
            value={softness}
            onChange={(e) => changeSoftness(Number(e.target.value))}
          />
          <span className="ss__val">{softness}</span>
        </div>
        <div className="ss__row">
          <label htmlFor="ss-grav">gravity</label>
          <input
            id="ss-grav"
            type="range"
            min={0}
            max={200}
            value={gravity}
            onChange={(e) => setGravity(Number(e.target.value))}
          />
          <span className="ss__val">{gravity}%</span>
        </div>
        <div className="ss__actions">
          <button type="button" className="soft-button" aria-pressed={oscillating} onClick={toggleOscillation}>
            oscillate
          </button>
          <button
            type="button"
            className="soft-button"
            onClick={() => setDropKey((k) => k + 1)}
          >
            drop again
          </button>
        </div>
      </div>
    </div>
  )
}
