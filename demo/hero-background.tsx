import { useEffect, useRef } from "react"

// The field belongs to the page. Listen on the section so controls stay clickable
// and native touch scrolling works anywhere over the effect.
export function HeroBackground({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const pose = useRef({ time: 0, x: 0, y: 0, pressure: 0, ring: 2 })
  useEffect(() => {
    const canvas = ref.current!
    const context = canvas.getContext("2d")
    if (!context) return
    const c = context
    const host = canvas.parentElement!
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const state = pose.current
    let w = 0,
      h = 0,
      frame = 0,
      last = 0,
      visible = true
    let targetX = state.x,
      targetY = state.y,
      pressure = 0
    const { cos, sin, PI } = Math
    function paint() {
      const { time: t, x: mx, y: my, pressure: k, ring } = state
      const step = Math.max(5.3, w / 228)
      const rows = Math.min(92, Math.ceil(h / 5.5) + 12)
      const radius = Math.min(w * 0.43, h * 0.56)
      c.clearRect(0, 0, w, h)
      const light = document.documentElement.dataset.theme === "light"
      const colors = light ? ["#b8540a", "#c45106", "#e06006"] : ["#f56a14", "#ff832a", "#ffc082"]
      // Draw the surface from back to front. An offset between successive rows
      // creates a continuous ridge when the projected points converge.
      for (let row = 0; row < rows; row++) {
        const v = row / (rows - 1)
        const pitch = step * (0.78 + 0.54 * v)
        const phase = 6.1 * v + t * 0.29
        const roll = Math.sin(phase * 1.7 - 1.2)
        const y0 = 0.07 + v * 0.99
        const weight = sin(v * PI)
        const size = 0.65 + v * 1.1
        c.fillStyle = colors[0]
        let ink = 0
        for (let i = -1; i < w / pitch + 2; i++) {
          const x = (i + 0.46 * sin(phase) + v * 2) * pitch
          const u = x / w
          const wave =
            cos(6.6 * u + phase * 0.48 - 1.98) * 0.28 +
            sin(9.4 * u - phase + 0.8) * 0.115 +
            roll * 0.08
          const crest = sin(12 * u - 2.6 * phase)
          const y = h * (y0 + weight * (wave + 0.035 * crest))
          const dx = x - mx,
            dy = y - my
          let lift = 0,
            glow = 0
          if (k > 0.002 || ring < 1) {
            const d = Math.sqrt(dx * dx + dy * dy) / radius
            if (d < 1.6) {
              const falloff = Math.max(0, 1 - d / 1.6) ** 2
              const pulse =
                ring < 1
                  ? cos(23 * (d - ring)) * Math.max(0, 1 - 3 * Math.abs(d - ring)) * (1 - ring)
                  : 0
              lift = falloff * (k * cos(4 * d) * 0.28 + pulse * 0.38)
              glow = falloff * (k + Math.abs(pulse))
            }
          }
          const shine = Math.max(0, crest) ** 4
          const shade = glow > 0.52 || shine > 0.96 ? 2 : shine > 0.55 || glow > 0.1 ? 1 : 0
          if (shade !== ink) {
            ink = shade
            c.fillStyle = colors[ink]
          }
          c.globalAlpha = Math.min(1, weight * (0.27 + shine * 0.56 + 0.14 * v) + glow * 0.85)
          const s = size * (1 + shine * 0.53 + glow * 0.9)
          c.fillRect(x + dx * lift, y + dy * lift - lift * radius * 0.38, s, s)
        }
      }
      c.globalAlpha = 1
    }
    function animate(now: number) {
      frame = requestAnimationFrame(animate)
      if (last && now - last < 1000 / 32) return
      const dt = last ? Math.min(0.06, (now - last) / 1000) : 0
      last = now
      state.time += dt
      const ease = 1 - Math.exp(-10 * dt)
      state.x += (targetX - state.x) * ease
      state.y += (targetY - state.y) * ease
      state.pressure += (pressure - state.pressure) * ease
      state.ring += dt * 0.95
      paint()
    }
    function sync() {
      cancelAnimationFrame(frame)
      last = 0
      if (!visible || document.hidden) return
      w = host.clientWidth
      h = host.clientHeight
      if (!w || !h) return
      if (motion.matches) {
        state.pressure = pressure = 0
        state.ring = 2
      }
      const scale = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(w * scale)
      canvas.height = Math.round(h * scale)
      c.setTransform(scale, 0, 0, scale, 0, 0)
      paint()
      if (!motion.matches && !paused) frame = requestAnimationFrame(animate)
    }
    function steer(e: PointerEvent) {
      if (paused || motion.matches || !e.isPrimary) return
      const box = host.getBoundingClientRect()
      targetX = e.clientX - box.left
      targetY = e.clientY - box.top
      if (state.pressure < 0.05 || e.type === "pointerdown") {
        state.x = targetX
        state.y = targetY
      }
      pressure = 1
      if (e.type === "pointerdown") state.ring = 0
    }
    function end() {
      pressure = 0
    }
    function release(e: PointerEvent) {
      if (e.pointerType !== "mouse") end()
    }
    const resize = new ResizeObserver(sync)
    const inView = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    const theme = new MutationObserver(sync)
    resize.observe(host)
    inView.observe(host)
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })
    host.addEventListener("pointermove", steer)
    host.addEventListener("pointerdown", steer)
    host.addEventListener("pointerup", release)
    host.addEventListener("pointerleave", end)
    host.addEventListener("pointercancel", end)
    document.addEventListener("visibilitychange", sync)
    motion.addEventListener("change", sync)
    sync()
    return () => {
      resize.disconnect()
      inView.disconnect()
      theme.disconnect()
      host.removeEventListener("pointermove", steer)
      host.removeEventListener("pointerdown", steer)
      host.removeEventListener("pointerup", release)
      host.removeEventListener("pointerleave", end)
      host.removeEventListener("pointercancel", end)
      document.removeEventListener("visibilitychange", sync)
      motion.removeEventListener("change", sync)
      cancelAnimationFrame(frame)
    }
  }, [paused])
  return <canvas className="hero-background" aria-hidden="true" ref={ref} />
}
