import { act } from "react"
import { CompareSlider } from "../registry/ui/compare-slider"
import test from "node:test"
import assert from "node:assert/strict"
import { JSDOM } from "jsdom"

test("Compare Slider clamps the starting point and announces changes to the native control", async (t) => {
  const dom = new JSDOM('<div id="root"></div>', { pretendToBeVisual: true })
  const w = dom.window
  const node = w.document.getElementById("root")!
  const globals = { window: w, document: w.document, IS_REACT_ACT_ENVIRONMENT: true }
  Object.assign(globalThis, globals)
  // React DOM checks for native input event support when the module first loads.
  const { createRoot } = await import("react-dom/client")
  const root = createRoot(node)
  t.after(() => {
    act(() => root.unmount())
    w.close()
    for (const key of Object.keys(globals)) Reflect.deleteProperty(globalThis, key)
  })
  const changes: number[] = []
  act(() =>
    root.render(
      <CompareSlider
        before="before"
        after="after"
        label="Color grade"
        initialPosition={120}
        onPositionChange={(v) => changes.push(v)}
      />,
    ),
  )
  const slider = node.querySelector("input")!
  const rail = node.querySelector<HTMLElement>('[aria-hidden="true"] > span')!
  assert.equal(rail.style.left, "100%")
  assert.equal(rail.style.opacity, "0")
  assert.equal(slider.type, "range")
  assert.equal(slider.value, "100")
  assert.equal(slider.getAttribute("aria-label"), "Color grade")
  act(() => {
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, "value")!.set!.call(slider, "35")
    slider.dispatchEvent(new w.Event("input", { bubbles: true }))
  })
  assert.deepEqual(changes, [35])
  assert.equal(slider.getAttribute("aria-valuetext"), "35% before, 65% after")
  assert.equal(
    node.querySelector<HTMLElement>('[style*="clip-path"]')!.style.clipPath,
    "inset(0 65% 0 0)",
  )

  assert.equal(rail.style.left, "35%")
  assert.equal(rail.style.opacity, "1")
  act(() => {
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, "value")!.set!.call(slider, "0")
    slider.dispatchEvent(new w.Event("input", { bubbles: true }))
  })
  assert.equal(slider.getAttribute("aria-valuetext"), "0% before, 100% after")
  assert.equal(rail.style.left, "0%")
  assert.equal(rail.style.opacity, "0")
  assert.deepEqual(changes, [35, 0])
})
