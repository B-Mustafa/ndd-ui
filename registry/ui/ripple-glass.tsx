"use client"

/*
MIT License

Copyright (c) 2026 NDD Studio

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
import { useEffect, useRef, type CSSProperties } from "react"

export interface RippleGlassProps {
  /** A CSS color, including a theme variable such as var(--accent). */
  color?: string
  /** Render 8 to 96 units of ripple frequency. */
  density?: number
  /** Motion multiplier from 0 to 3. Zero freezes the frame. */
  speed?: number
  paused?: boolean
  className?: string
  style?: CSSProperties
}

function clamp(value: number, fallback: number, min: number, max: number) {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
}

export function RippleGlass({
  color = "#ee5894",
  density = 48,
  speed = 0.8,
  paused = false,
  className,
  style,
}: RippleGlassProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const phase = useRef(0)
  const offset = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const surface = document.createElement("canvas")
    const buffer = surface.getContext("2d")
    if (!buffer) return
    let field: ImageData | undefined
    let palette: Uint8ClampedArray | undefined
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const count = Math.round(clamp(density, 48, 8, 96))
    const rate = clamp(speed, 0.8, 0, 3)
    let visible = true
    let frame: number | null = null
    let last = 0
    let width = 0
    let height = 0

    let targetX = 0,
      targetY = 0
    const follow = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      targetX = clamp(event.clientX - box.left, 0, 0, box.width) / (box.width || 1) - 0.5
      targetY = clamp(event.clientY - box.top, 0, 0, box.height) / (box.height || 1) - 0.5
    }
    const center = () => {
      targetX = targetY = 0
    }

    const draw = () => {
      if (!width || !height) return
      const { sin, cos, min, max, round, sqrt } = Math
      const t = phase.current
      // Sample a palette once. Use a bounded buffer for the refracted field.
      if (!palette) {
        const ramp = buffer.createLinearGradient(0, 0, 256, 0)
        ramp.addColorStop(0, "#07051b")
        ramp.addColorStop(0.2, "#322079")
        ramp.addColorStop(0.43, getComputedStyle(canvas).color)
        ramp.addColorStop(0.58, "#ffd5ae")
        ramp.addColorStop(0.69, "#fff8ed")
        ramp.addColorStop(0.78, "#abdcff")
        ramp.addColorStop(1, "#271444")
        buffer.fillStyle = ramp
        buffer.fillRect(0, 0, 256, 1)
        palette = buffer.getImageData(0, 0, 256, 1).data
      }
      const scale = min(1, 380 / max(width, height))
      const w = max(1, round(width * scale)),
        h = max(1, round(height * scale))
      if (!field || field.width !== w || field.height !== h) {
        surface.width = w
        surface.height = h
        field = buffer.createImageData(w, h)
      }
      const pixels = field.data
      const cx = (0.5 + 0.1 * cos(t * 0.48) + offset.current.x * 0.7) * w
      const cy = (0.5 + 0.07 * sin(t * 0.75) + offset.current.y * 0.7) * h
      const freq = 18 + count * 0.49
      const size = max(w, h)
      const tilt = 0.88 + 0.52 * sin(t * 0.39)
      const nx = cos(tilt),
        ny = sin(tilt)
      let k = 0
      for (let j = 0; j < h; j++) {
        const y = (j - cy) / size
        const dy = y * (1.1 + 0.13 * sin(t * 0.51)) + 0.028 * cos(12 * y + t * 0.5)
        for (let i = 0; i < w; i++) {
          const x = (i - cx) / size
          const dx = x + 0.055 * sin(t * 0.6 + 7 * y + 2 * x)
          const r = sqrt(dx * dx + dy * dy + 0.00065)
          const theta = r * freq - 2.3 * t + sin(10 * x + t * 0.62) * 0.43
          const refraction = (nx * dx + ny * dy) / r
          const value =
            0.47 +
            0.29 * sin(theta) * refraction +
            0.12 * cos(theta * 2 + 0.6) +
            0.15 * sin(4 * dx - 3 * y + t * 0.38)
          const idx = min(255, max(0, round(255 * value))) * 4
          pixels[k++] = palette[idx]
          pixels[k++] = palette[idx + 1]
          pixels[k++] = palette[idx + 2]
          pixels[k++] = 255
        }
      }
      buffer.putImageData(field, 0, 0)
      ctx.drawImage(surface, 0, 0, width, height)
    }

    const tick = (now: number) => {
      if (now - last >= 32) {
        if (last) phase.current += Math.min(0.07, (now - last) / 1000) * rate
        offset.current.x += (targetX - offset.current.x) * 0.11
        offset.current.y += (targetY - offset.current.y) * 0.11
        last = now
        draw()
      }
      frame = requestAnimationFrame(tick)
    }

    const sync = () => {
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
      last = 0
      if (!visible || document.hidden || !width || !height) return
      draw()
      if (!paused && rate && !motion.matches) frame = requestAnimationFrame(tick)
    }

    const resize = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      const scale = Math.min(window.devicePixelRatio || 1, 2, 4096 / (Math.max(width, height) || 1))
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      sync()
    }

    const size = new ResizeObserver(resize)
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    canvas.addEventListener("pointermove", follow)
    canvas.addEventListener("pointerleave", center)
    canvas.addEventListener("pointercancel", center)
    size.observe(canvas)
    viewport.observe(canvas)
    motion.addEventListener("change", sync)
    document.addEventListener("visibilitychange", sync)
    resize()
    return () => {
      if (frame !== null) cancelAnimationFrame(frame)
      canvas.removeEventListener("pointermove", follow)
      canvas.removeEventListener("pointerleave", center)
      canvas.removeEventListener("pointercancel", center)
      size.disconnect()
      viewport.disconnect()
      motion.removeEventListener("change", sync)
      document.removeEventListener("visibilitychange", sync)
    }
  }, [color, density, paused, speed, className, style])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={className}
      style={{ display: "block", width: "100%", aspectRatio: "16 / 9", color, ...style }}
    />
  )
}
