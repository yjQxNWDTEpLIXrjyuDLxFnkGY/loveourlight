import { useEffect, useRef } from 'react'
import type { project } from './project'

const compact = new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 })

export function ProjectionChart({ rows, end, showVariance }: ReturnType<typeof project>) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const draw = () => {
      const { width, height } = canvas.getBoundingClientRect()
      if (width === 0 || height === 0) return
      const density = window.devicePixelRatio || 1
      canvas.width = Math.round(width * density)
      canvas.height = Math.round(height * density)
      context.scale(canvas.width / width, canvas.height / height)

      const style = getComputedStyle(canvas)
      const series = showVariance ? (['low', 'high', 'estimated'] as const) : (['estimated'] as const)
      const amounts = rows.flatMap((row) => series.map((key) => row[key]))
      const lower = Math.min(0, ...amounts)
      const upper = Math.max(0, ...amounts)
      const scale = Math.max(-lower, upper) || 1
      const min = lower / scale
      const max = upper / scale || (lower === 0 ? 1 : 0)
      const font = style.getPropertyValue('--font-ui')
      context.font = `12px ${font}`
      const ticks = [0, 1, 2, 3, 4].map((tick) => min + (max - min) * tick / 4)
      const labels = ticks.map((tick) => compact.format(tick * scale))
      const left = Math.min(width / 3, 10 + Math.max(...labels.map((label) => context.measureText(label).width)))
      const right = width - 10
      const top = 12
      const bottom = height - 26
      const x = (year: number) => left + (right - left) * (end.year === 0 ? 0 : year / end.year)
      const y = (value: number) => bottom - (bottom - top) * ((value - min) / (max - min))

      context.lineWidth = 1
      context.strokeStyle = style.getPropertyValue('--c-border')
      context.fillStyle = style.getPropertyValue('--c-muted')
      context.textAlign = 'right'
      context.textBaseline = 'middle'
      ticks.forEach((tick, index) => {
        const at = y(tick)
        context.beginPath()
        context.moveTo(left, at)
        context.lineTo(right, at)
        context.stroke()
        context.fillText(labels[index], left - 7, at, left - 7)
      })
      context.textAlign = 'left'
      context.fillText('start', left, bottom + 15)
      if (end.year > 0) {
        context.textAlign = 'right'
        context.fillText('end', right, bottom + 15)
      }

      for (const key of series) {
        context.strokeStyle = style.getPropertyValue(`--compound-${key}`)
        context.fillStyle = context.strokeStyle
        context.lineWidth = key === 'estimated' ? 2.5 : 1.5
        context.setLineDash(key === 'low' ? [2, 4] : key === 'high' ? [6, 4] : [])
        context.beginPath()
        rows.forEach((row, index) => {
          const point = [x(row.year), y(row[key] / scale)] as const
          if (index === 0) context.moveTo(...point)
          else context.lineTo(...point)
        })
        context.stroke()
        context.beginPath()
        context.arc(x(end.year), y(end[key] / scale), key === 'estimated' ? 3.5 : 2.5, 0, 2 * Math.PI)
        context.fill()
      }
    }

    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    const colorScheme = window.matchMedia('(prefers-color-scheme: dark)')
    colorScheme.addEventListener('change', draw)
    draw()
    return () => {
      observer.disconnect()
      colorScheme.removeEventListener('change', draw)
    }
  }, [rows, end, showVariance])

  return <canvas ref={canvasRef} className="compound__chart" aria-hidden="true" />
}
