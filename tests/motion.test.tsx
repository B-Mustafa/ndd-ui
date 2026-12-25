import test from "node:test"
import assert from "node:assert/strict"
import { act } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { JSDOM } from "jsdom"
import FAQ from "../demo/examples/faq"
import Chart from "../demo/samples/motion-tabs"
import { FlipCard } from "../registry/ui/flip-card"
import { TypeTide } from "../registry/ui/type-tide"
import { SplitFlap } from "../registry/ui/split-flap"
import VinylExample from "../demo/samples/vinyl-dial"
import { VinylDial } from "../registry/ui/vinyl-dial"

test("motion samples render semantic text and bounded values without a browser", () => {
  const markup = renderToStaticMarkup(
    <>
      <TypeTide text="Pulse" initialPosition={900} />
      <VinylDial value={Number.NaN} onChange={() => {}} label="Level" />
      <SplitFlap text="Aé" minCells={4} announce />
    </>,
  )
  const dom = new JSDOM(markup)
  const doc = dom.window.document
  assert.deepEqual(
    Array.from(doc.querySelectorAll("input"), (i) => i.value),
    ["100", "0"],
  )
  assert.equal(doc.querySelector('[aria-live="polite"]')?.textContent, "Aé")
  assert.equal(doc.querySelector('[aria-live="polite"]')?.nextElementSibling?.childElementCount, 4)
  dom.window.close()
})

async function setup(t: import("node:test").TestContext) {
  const dom = new JSDOM('<div id="root"></div>', { pretendToBeVisual: true })
  const w = dom.window
  const media = new w.EventTarget() as EventTarget & { matches: boolean }
  media.matches = false
  w.matchMedia = () => media as MediaQueryList
  const host = w.document.getElementById("root")!
  const globals = { window: w, document: w.document, IS_REACT_ACT_ENVIRONMENT: true }
  Object.assign(globalThis, globals)
  const { createRoot } = await import("react-dom/client")
  const root = createRoot(host)
  t.after(() => {
    act(() => root.unmount())
    w.close()
    for (const key of Object.keys(globals)) Reflect.deleteProperty(globalThis, key)
  })
  const pointer = (node: Element, event: string, x: number, y: number) => {
    const input = new w.MouseEvent(event, { bubbles: true, clientX: x, clientY: y, button: 0 })
    Object.defineProperties(input, { pointerId: { value: 3 }, pointerType: { value: "mouse" } })
    act(() => {
      node.dispatchEvent(input)
    })
  }
  return { media, root, host, w, pointer }
}
test("Type Tide respects reduced motion and keeps a native range", async (t) => {
  const { media, host, root, w, pointer } = await setup(t)
  const moved: number[] = []
  act(() => root.render(<TypeTide text="NDD" onPositionChange={(n) => moved.push(n)} />))
  const range = host.querySelector("input")!
  range.getBoundingClientRect = () => new w.DOMRect(0, 0, 100, 40)
  pointer(range, "pointermove", 79, 6)
  assert.equal(range.value, "79")
  media.matches = true
  act(() => {
    media.dispatchEvent(new w.Event("change"))
  })
  pointer(range, "pointermove", 24, 6)
  assert.deepEqual(moved, [79])
  assert.equal(host.querySelector('[style*="translateY"]'), null)
  act(() => {
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, "value")!.set!.call(range, "12")
    range.dispatchEvent(new w.Event("input", { bubbles: true }))
  })
  assert.deepEqual(moved, [79, 12])
})
test("Vinyl Dial clamps dragging across the seam and ignores disabled input", async (t) => {
  const { host, root, pointer, w } = await setup(t)
  const moved: number[] = []
  function render(disabled = false) {
    act(() =>
      root.render(
        <VinylDial value={42} label="Gain" onChange={(n) => moved.push(n)} disabled={disabled} />,
      ),
    )
  }
  render()
  const dial = host.firstElementChild as HTMLElement
  dial.setPointerCapture = () => {}
  dial.getBoundingClientRect = () => new w.DOMRect(0, 0, 200, 200)
  pointer(dial, "pointerdown", 100, 100)
  assert.deepEqual(moved, [])
  pointer(dial, "pointerdown", 100, 0)
  assert.deepEqual(moved, [])
  pointer(dial, "pointermove", 200, 100)
  pointer(dial, "pointermove", 110, 199)
  pointer(dial, "pointermove", 90, 199)
  pointer(dial, "pointerup", 90, 199)
  assert.deepEqual(moved, [74, 100])
  pointer(dial, "pointermove", 100, 0)
  render(true)
  assert.ok(host.querySelector("input")!.disabled)
  pointer(dial, "pointerdown", 100, 0)
  pointer(dial, "pointerup", 100, 0)
  assert.deepEqual(moved, [74, 100])
})
test("Split Flap animates only changed cells, cancels on reduced motion and announces one label", async (t) => {
  const { host, root, media, w } = await setup(t)
  let animations = 0,
    canceled = 0
  w.HTMLElement.prototype.animate = () => {
    animations++
    return {
      cancel: () => {
        canceled++
      },
    } as Animation
  }
  function frame(text: string) {
    act(() => root.render(<SplitFlap text={text} announce />))
  }
  frame("A05")
  assert.equal(animations, 0)
  frame("A06")
  assert.equal(animations, 4)
  assert.equal(host.querySelectorAll("[aria-live]").length, 1)
  assert.equal(host.querySelector("[aria-live]")!.textContent, "A06")
  media.matches = true
  media.dispatchEvent(new w.Event("change"))
  assert.equal(canceled, 4)
  frame("B28")
  assert.equal(animations, 4)
  assert.equal(host.querySelector("[aria-live]")!.textContent, "B28")
})

test("the FAQ connects its controls, opens one answer and can close all answers", async (t) => {
  const { host, root } = await setup(t)
  act(() => root.render(<FAQ />))
  const triggers = [...host.querySelectorAll("button")]
  const panels = [...host.querySelectorAll<HTMLElement>('[role="region"]')]
  assert.equal(triggers.length, 3)
  function check(index: number) {
    triggers.forEach((b, i) => {
      assert.equal(b.getAttribute("aria-controls"), panels[i].id)
      assert.equal(panels[i].getAttribute("aria-labelledby"), b.id)
      assert.equal(b.getAttribute("aria-expanded"), String(i === index))
      assert.equal(panels[i].getAttribute("aria-hidden"), String(i !== index))
      assert.equal(panels[i].style.gridTemplateRows, i === index ? "1fr" : "0fr")
    })
  }
  check(0)
  act(() => triggers[1].click())
  check(1)
  act(() => triggers[1].click())
  check(-1)
  assert.equal(host.querySelector("[role=region]"), panels[0])
})

test("the graph reuses its panel and bars, with an instant total under reduced motion", async (t) => {
  const { host, root, media } = await setup(t)
  media.matches = true
  act(() => root.render(<Chart />))
  const tabs = [...host.querySelectorAll<HTMLButtonElement>('[role="tab"]')]
  const panel = host.querySelector('[role="tabpanel"]')!
  const bar = panel.querySelector<HTMLElement>(".ndd-visitors-bar")!
  assert.equal(bar.style.height, "30%")
  assert.equal(host.querySelectorAll('[role="tabpanel"]').length, 1)
  for (const b of tabs) assert.equal(b.getAttribute("aria-controls"), panel.id)
  act(() => tabs[1].click())
  assert.equal(panel.getAttribute("aria-labelledby"), tabs[1].id)
  assert.equal(panel.querySelector("strong")?.textContent, "9,762")
  assert.equal(bar.style.height, "15%")
  act(() => tabs[2].click())
  assert.equal(host.querySelector('[role="tabpanel"]'), panel)
  assert.equal(host.querySelector(".ndd-visitors-bar"), bar)
  assert.equal(bar.style.height, "21%")
  assert.equal(panel.querySelector("strong")?.textContent, "31,042")
})

test("the pass reverses on one rotator and responds to changing motion preferences", async (t) => {
  const { host, root, media, w } = await setup(t)
  act(() => root.render(<FlipCard front="Front" back="Back" />))
  const button = host.querySelector("button")!
  const rotator = button.querySelector<HTMLElement>('[aria-hidden="false"]')!.parentElement!
  assert.equal(rotator.style.transformStyle, "preserve-3d")
  act(() => button.click())
  assert.equal(rotator.style.transform, "rotateY(-180deg)")
  act(() => button.click())
  assert.equal(rotator.style.transform, "rotateY(0deg)")
  media.matches = true
  act(() => {
    media.dispatchEvent(new w.Event("change"))
  })
  assert.equal(rotator.style.transition, "none")
})

test("a tap commits on release, cancellation and the lower gap leave volume alone", async (t) => {
  const { host, root, pointer, w } = await setup(t)
  const moved: number[] = []
  act(() => root.render(<VinylDial value={30} label="Level" onChange={(n) => moved.push(n)} />))
  const dial = host.firstElementChild as HTMLElement
  dial.setPointerCapture = () => {}
  dial.getBoundingClientRect = () => new w.DOMRect(0, 0, 200, 200)
  pointer(dial, "pointerdown", 100, 0)
  pointer(dial, "pointermove", 102, 0)
  assert.deepEqual(moved, [])
  pointer(dial, "pointerup", 100, 0)
  pointer(dial, "pointerdown", 200, 100)
  pointer(dial, "pointercancel", 200, 100)
  pointer(dial, "pointerup", 200, 100)
  pointer(dial, "pointerdown", 100, 200)
  pointer(dial, "pointerup", 100, 200)
  assert.deepEqual(moved, [50])
  assert.equal(w.document.activeElement, host.querySelector("input"))
})

test("Vinyl preview starts on request, ramps the gain, pauses and releases its audio context", async (t) => {
  const { host, root, w } = await setup(t)
  let opened = 0,
    closed = 0
  const levels: number[] = []
  class AudioStub {
    constructor() {
      opened++
    }
    state = "running"
    sampleRate = 8000
    createBuffer() {
      return { getChannelData: () => new Float32Array(this.sampleRate * 6) }
    }
    createBufferSource() {
      return { connect() {}, start() {} }
    }
    createGain() {
      return {
        connect() {},
        gain: {
          setTargetAtTime(v: number) {
            levels.push(v)
          },
        },
      }
    }
    async resume() {
      this.state = "running"
    }
    async suspend() {
      this.state = "suspended"
    }
    async close() {
      closed++
    }
  }
  Object.assign(globalThis, { AudioContext: AudioStub })
  t.after(() => {
    Reflect.deleteProperty(globalThis, "AudioContext")
  })
  act(() => root.render(<VinylExample />))
  assert.equal(opened, 0)
  const button = host.querySelector("button")!
  const range = host.querySelector("input")!
  await act(async () => button.click())
  assert.equal(button.getAttribute("aria-label"), "Pause record")
  assert.equal(range.parentElement!.dataset.playing, "true")
  act(() => {
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, "value")!.set!.call(range, "25")
    range.dispatchEvent(new w.Event("input", { bubbles: true }))
  })
  assert.deepEqual(levels, [0.63 ** 2, 0.25 ** 2])
  await act(async () => button.click())
  assert.equal(range.parentElement!.dataset.playing, "false")
  await act(async () => button.click())
  act(() => root.render(null))
  assert.deepEqual([opened, closed], [1, 1])
})
