import { RotorField } from "../registry/ui/rotor-field"
import { Stepper } from "../registry/ui/stepper"
import { ContourKnot } from "../registry/ui/contour-knot"
import { PrismFold } from "../registry/ui/prism-fold"
import { CompareSlider } from "../registry/ui/compare-slider"
import { MotionTabs } from "../registry/ui/motion-tabs"
import { DotTerrain } from "../registry/ui/dot-terrain"
import { LightTrails } from "../registry/ui/light-trails"
import { Orbit } from "../registry/ui/orbit"
import { FlipCard } from "../registry/ui/flip-card"
import test from "node:test"
import assert from "node:assert/strict"
import { JSDOM } from "jsdom"
import { act } from "react"
import { createRoot } from "react-dom/client"
import { renderToStaticMarkup } from "react-dom/server"
import { SectionMenu } from "../registry/ui/section-menu"
import { Hyperbeam } from "../registry/ui/hyperbeam"
import { MeltGradient } from "../registry/ui/melt-gradient"
import { Eclipse } from "../registry/ui/eclipse"
import { PolarVeil } from "../registry/ui/polar-veil"
import { Keyscape } from "../registry/ui/keyscape"
import { RippleGlass } from "../registry/ui/ripple-glass"
import { SilkField } from "../registry/ui/silk-field"
import { GlowButton } from "../registry/ui/glow-button"

const items = [
  { label: "Overview", href: "#intro" },
  { label: "Examples", href: "#examples" },
]

test("all components render on the server, with no browser globals", () => {
  assert.match(
    renderToStaticMarkup(<CompareSlider before="A" after="B" label="Proof" />),
    /type="range"/,
  )
  assert.match(renderToStaticMarkup(<SilkField />), /aria-hidden="true"/)
  assert.match(renderToStaticMarkup(<GlowButton>Try</GlowButton>), /type="button"/)
  const menu = renderToStaticMarkup(<SectionMenu label="Docs" items={items} currentHref="#intro" />)
  assert.match(menu, /aria-expanded="false"/)
  assert.match(menu, /aria-current="page"/)
  assert.match(renderToStaticMarkup(<SectionMenu label="Empty" items={[]} />), /disabled/)
})

function fixture(t: test.TestContext) {
  const dom = new JSDOM('<div id="app"></div><button id="outside"></button>', {
    pretendToBeVisual: true,
  })
  const w = dom.window
  const globals = {
    window: w,
    document: w.document,
    Node: w.Node,
    IS_REACT_ACT_ENVIRONMENT: true,
    getComputedStyle: w.getComputedStyle.bind(w),
  }
  Object.assign(globalThis, globals)
  const node = w.document.getElementById("app")!
  const root = createRoot(node)
  t.after(() => {
    act(() => root.unmount())
    dom.window.close()
    for (const name of Object.keys(globals)) Reflect.deleteProperty(globalThis, name)
  })
  return { w, node, root }
}

test("menu supports keyboard navigation, Escape, outside click and focus exit", (t) => {
  const { w, root, node } = fixture(t)
  act(() => root.render(<SectionMenu label="Docs" items={items} />))
  const button = node.querySelector("button")!
  const links = node.querySelectorAll("a")
  const key = (value: string) =>
    act(() => {
      document.activeElement!.dispatchEvent(
        new w.KeyboardEvent("keydown", { key: value, bubbles: true }),
      )
    })
  button.focus()
  key("ArrowDown")
  assert.equal(document.activeElement, links[0])
  key("End")
  assert.equal(document.activeElement, links[1])
  key("ArrowDown")
  assert.equal(document.activeElement, links[0])
  key("Escape")
  assert.equal(document.activeElement, button)
  assert.equal(button.getAttribute("aria-expanded"), "false")
  key("ArrowUp")
  assert.equal(document.activeElement, links[1])
  act(() => document.getElementById("outside")!.focus())
  assert.equal(button.getAttribute("aria-expanded"), "false")
  act(() => button.click())
  assert.equal(button.getAttribute("aria-expanded"), "true")
  act(() => {
    document.body.dispatchEvent(new w.Event("pointerdown", { bubbles: true }))
  })
  assert.equal(button.getAttribute("aria-expanded"), "false")
})

test("button forwards events, respects reduced motion and disables native clicks", (t) => {
  const { w, root, node } = fixture(t)
  let clicks = 0
  let reduce = true
  Object.assign(w, { matchMedia: () => ({ matches: reduce }) })
  act(() => root.render(<GlowButton onClick={() => clicks++}>Go</GlowButton>))
  const button = node.querySelector("button")!
  button.click()
  assert.equal(clicks, 1)
  const move = () =>
    button.dispatchEvent(new w.MouseEvent("pointermove", { bubbles: true, clientX: 50 }))
  move()
  assert.equal(button.style.getPropertyValue("--ndd-x"), "")
  reduce = false
  move()
  assert.equal(button.style.getPropertyValue("--ndd-x"), "50px")
  act(() =>
    root.render(
      <GlowButton disabled onClick={() => clicks++}>
        Go
      </GlowButton>,
    ),
  )
  button.click()
  assert.equal(clicks, 1)
})

for (const Effect of [
  Hyperbeam,
  MeltGradient,
  Eclipse,
  PolarVeil,
  Keyscape,
  RippleGlass,
  RotorField,
  SilkField,
  DotTerrain,
  Orbit,
  LightTrails,
  PrismFold,
  ContourKnot,
])
  test(Effect.name + " pauses offscreen, handles reduced motion and releases resources", (t) => {
    const { w, root } = fixture(t)
    const media = Object.assign(new w.EventTarget(), { matches: true })
    Object.assign(w, { matchMedia: () => media })
    let strokes = 0,
      observers = 0
    const ctx = {
      setTransform() {},
      transform() {},
      closePath() {},
      getImageData() {
        return { data: new Uint8ClampedArray(256 * 4) }
      },
      createImageData(width: number, height: number) {
        return { width, height, data: new Uint8ClampedArray(width * height * 4) }
      },
      putImageData() {},
      drawImage() {
        strokes++
      },
      clearRect() {},
      beginPath() {},
      save() {},
      restore() {},
      arc() {},
      ellipse() {},
      scale() {},
      translate() {},
      rotate() {},
      fill() {
        strokes++
      },
      fillRect() {
        strokes++
      },
      createRadialGradient() {
        return { addColorStop() {} }
      },
      createLinearGradient() {
        return { addColorStop() {} }
      },
      moveTo() {},
      lineTo() {},
      stroke() {
        strokes++
      },
    }
    Object.defineProperties(w.HTMLCanvasElement.prototype, {
      clientWidth: { get: () => 360 },
      clientHeight: { get: () => 220 },
      getContext: { value: () => ctx },
    })
    const frames = new Map<number, FrameRequestCallback>()
    let intersect: (entries: { isIntersecting: boolean }[]) => void
    class Observer {
      observe() {
        observers++
      }
      disconnect() {
        observers--
      }
    }
    const stubs = {
      ResizeObserver: Observer,
      IntersectionObserver: class extends Observer {
        constructor(callback: typeof intersect) {
          super()
          intersect = callback
        }
      },
      requestAnimationFrame: (cb: FrameRequestCallback) => {
        frames.set(1, cb)
        return 1
      },
      cancelAnimationFrame: (id: number) => {
        frames.delete(id)
      },
    }
    Object.assign(globalThis, stubs)
    t.after(() => {
      for (const name of Object.keys(stubs)) Reflect.deleteProperty(globalThis, name)
    })
    act(() => root.render(<Effect density={Number.NaN} />))
    assert.ok(strokes > 0)
    assert.equal(frames.size, 0)
    media.matches = false
    media.dispatchEvent(new w.Event("change"))
    assert.equal(frames.size, 1)
    intersect!([{ isIntersecting: false }])
    assert.equal(frames.size, 0)
    intersect!([{ isIntersecting: true }])
    assert.equal(frames.size, 1)
    act(() => root.render(<Effect paused />))
    assert.equal(frames.size, 0)
    act(() => root.render(null))
    assert.equal(observers, 0)
  })

test("Flip Card exposes only the active face and works without motion", (t) => {
  const { w, root, node } = fixture(t)
  const media = Object.assign(new w.EventTarget(), { matches: true })
  Object.assign(w, { matchMedia: () => media })
  const changes: boolean[] = []
  act(() => root.render(<FlipCard front="Front" back="Back" onFlip={(v) => changes.push(v)} />))
  const trigger = node.querySelector("button")!
  const face = () => trigger.querySelector<HTMLElement>('[aria-hidden="false"]')!
  assert.equal(face().textContent, "Front")
  assert.equal(face().style.transition, "none")
  act(() => trigger.click())
  assert.equal(trigger.getAttribute("aria-pressed"), "true")
  assert.equal(face().textContent, "Back")
  act(() => trigger.click())
  assert.deepEqual(changes, [true, false])
})

test("Motion Tabs keeps a single tab stop, moves focus, and preserves panel state", (t) => {
  const { node, w, root } = fixture(t)
  const calls: string[] = []
  const panes = [
    { id: "a", label: "First", content: <input aria-label="draft" /> },
    { id: "b", label: "Second", content: "second" },
    { id: "c", label: "Third", content: "third" },
  ]
  act(() =>
    root.render(<MotionTabs label="View" items={panes} onSelect={(value) => calls.push(value)} />),
  )
  const tabs = node.querySelectorAll<HTMLButtonElement>("[role=tab]")
  const select = (key: string) =>
    act(() => {
      document.activeElement!.dispatchEvent(new w.KeyboardEvent("keydown", { key, bubbles: true }))
    })
  const check = (i: number) => {
    assert.equal(tabs[i], document.activeElement)
    assert.equal(tabs[i].getAttribute("aria-selected"), "true")
    assert.equal(node.querySelectorAll('[role=tab][tabindex="0"]').length, 1)
    const panel = node.querySelector("[role=tabpanel]:not([hidden])")!
    assert.equal(panel.id, tabs[i].getAttribute("aria-controls"))
    assert.equal(panel.getAttribute("aria-labelledby"), tabs[i].id)
  }
  tabs[0].focus()
  check(0)
  node.querySelector("input")!.value = "still here"
  select("ArrowLeft")
  check(2)
  select("ArrowRight")
  check(0)
  select("End")
  check(2)
  select("Home")
  check(0)
  assert.equal(node.querySelector("input")!.value, "still here")
  act(() => tabs[1].click())
  assert.deepEqual(calls, ["c", "a", "c", "a", "b"])
  act(() => root.render(<MotionTabs label="View" items={[]} />))
  assert.equal(node.querySelector("[role=tablist]"), null)
})

test("Stepper labels its actions and respects controlled bounds and disabled state", (t) => {
  const { root, node } = fixture(t)
  const calls: number[] = []
  const show = (value: number, disabled = false) =>
    act(() =>
      root.render(
        <Stepper
          value={value}
          onChange={(next) => calls.push(next)}
          label="copies"
          min={1}
          max={3}
          disabled={disabled}
        />,
      ),
    )
  show(0)
  const [less, more] = node.querySelectorAll("button")
  assert.equal(less.getAttribute("aria-label"), "Decrease copies")
  assert.equal(more.getAttribute("aria-label"), "Increase copies")
  assert.equal(node.querySelector("output")?.textContent, "1")
  assert.ok(less.disabled)
  act(() => more.click())
  show(3)
  assert.ok(more.disabled)
  act(() => less.click())
  show(2, true)
  assert.ok(less.disabled && more.disabled)
  assert.deepEqual(calls, [2, 2])
})
