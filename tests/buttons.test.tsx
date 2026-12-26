import test from "node:test"
import assert from "node:assert/strict"
import { act, createRef } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { JSDOM } from "jsdom"
import { RelayButton } from "../registry/ui/relay-button"
import { RibbonButton } from "../registry/ui/ribbon-button"
import { CarbonCopy } from "../registry/ui/carbon-copy"
import { PixelHeart } from "../registry/ui/pixel-heart"
import { DeleteButton } from "../registry/ui/delete-button"
import { IrisButton } from "../registry/ui/iris-button"
import { ZipButton } from "../registry/ui/zip-button"
import { LaunchButton } from "../registry/ui/launch-button"
import { TapeButton } from "../registry/ui/tape-button"
import TapeExample from "../demo/samples/tape-button"

async function mount(t: import("node:test").TestContext) {
  const dom = new JSDOM("<main></main>", { pretendToBeVisual: true })
  const { window } = dom
  const document = window.document
  Object.assign(globalThis, { window, document, IS_REACT_ACT_ENVIRONMENT: true })
  const { createRoot } = await import("react-dom/client")
  const root = createRoot(document.querySelector("main")!)
  t.after(() => {
    act(() => root.unmount())
    dom.window.close()
    for (const name of ["window", "document", "IS_REACT_ACT_ENVIRONMENT"])
      Reflect.deleteProperty(globalThis, name)
  })
  return { document, root }
}

test("buttons render without browser globals, protect forms and opt in to motion", () => {
  const html = renderToStaticMarkup(
    <form>
      <RelayButton step={2}>Next</RelayButton>
      <RibbonButton saved />
      <CarbonCopy text="demo" />
      <PixelHeart liked={false} count={-3} />
      <TapeButton playing={false} />
      <DeleteButton onDelete={async () => {}} />
      <IrisButton revealed={false} />
      <ZipButton open={false} />
      <LaunchButton />
    </form>,
  )
  const dom = new JSDOM(html)
  const doc = dom.window.document
  assert.equal(doc.querySelectorAll("button[type=button]").length, 9)
  assert.equal(doc.querySelectorAll("button[aria-pressed=true]").length, 1)
  assert.equal(
    doc.querySelectorAll("svg:not([aria-hidden=true], [aria-hidden=true] svg)").length,
    0,
  )
  assert.equal(doc.querySelector(".ndd-heart")?.getAttribute("aria-label"), "Like, 0")
  for (const style of doc.querySelectorAll("style"))
    assert.match(style.textContent ?? "", /prefers-reduced-motion:\s*no-preference/)
  dom.window.close()
})

test("native props, blocked activation and refs survive the motion layer", async (t) => {
  const { root, document } = await mount(t)
  const ref = createRef<HTMLButtonElement>()
  let clicks = 0
  function paint(blocked = false) {
    act(() =>
      root.render(
        <RelayButton
          ref={ref}
          disabled={blocked}
          type="submit"
          className="custom"
          onClick={(e) => {
            clicks++
            if (clicks === 1) e.preventDefault()
          }}
        >
          Move
        </RelayButton>,
      ),
    )
  }
  paint(true)
  const control = ref.current!
  assert.ok(control.classList.contains("custom"))
  assert.equal(control.type, "submit")
  control.click()
  assert.equal(clicks, 0)
  paint()
  act(() => control.click())
  assert.equal(document.querySelector("[data-fired]"), null)
  act(() => control.click())
  assert.equal(clicks, 2)
  assert.equal(document.querySelector("[data-fired]")?.getAttribute("data-fired"), "1")
  assert.equal(ref.current, control)
})

test("bookmark, count and playback reflect owner state on every render", async (t) => {
  const { root, document } = await mount(t)
  for (const state of [false, true, false]) {
    act(() =>
      root.render(
        <>
          <RibbonButton saved={state} />
          <PixelHeart liked={state} count={state ? 1300 : 1299} />
          <TapeButton playing={state} />
        </>,
      ),
    )
    assert.equal(document.querySelectorAll('button[aria-pressed="' + state + '"]').length, 3)
    assert.equal(
      document.querySelector(".ndd-heart")?.getAttribute("aria-label"),
      state ? "Like, 1,300" : "Like, 1,299",
    )
  }
})

test("copy waits for permission, ignores stale writes and handles denial", async (t) => {
  const { root, document } = await mount(t)
  const calls: string[] = []
  const results: boolean[] = []
  let finish = () => {}
  const original = Object.getOwnPropertyDescriptor(navigator, "clipboard")
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: {
      writeText: (s: string) => {
        calls.push(s)
        return s === "denied"
          ? Promise.reject(new Error("denied"))
          : new Promise<void>((resolve) => {
              finish = resolve
            })
      },
    },
  })
  t.after(() => {
    if (original) Object.defineProperty(navigator, "clipboard", original)
    else Reflect.deleteProperty(navigator, "clipboard")
  })
  const show = (text: string) =>
    act(() => root.render(<CarbonCopy text={text} onResult={(ok) => results.push(ok)} />))
  show("old")
  const btn = document.querySelector("button")!
  act(() => btn.click())
  act(() => btn.click())
  assert.equal(btn.getAttribute("aria-busy"), "true")
  assert.deepEqual(calls, ["old"])
  show("new")
  await act(async () => finish())
  assert.equal(btn.dataset.copy, "idle")
  assert.deepEqual(results, [])
  act(() => btn.click())
  await act(async () => finish())
  assert.equal(btn.dataset.copy, "done")
  show("denied")
  await act(async () => btn.click())
  assert.equal(btn.dataset.copy, "error")
  assert.equal(btn.querySelector(".ndd-copy-label[aria-hidden=false]")?.textContent, "Try again")
  assert.deepEqual(results, [true, false])
})

test("tape preview starts only on activation and releases audio on stop and unmount", async (t) => {
  const { root, document } = await mount(t)
  let opened = 0,
    closed = 0,
    started = 0
  class AudioStub {
    constructor() {
      opened++
    }
    sampleRate = 8000
    async resume() {}
    createBuffer() {
      return { getChannelData: () => new Float32Array(this.sampleRate * 4) }
    }
    createBufferSource() {
      return {
        connect() {},
        start() {
          started++
        },
      }
    }
    async close() {
      closed++
    }
  }
  Object.assign(globalThis, { AudioContext: AudioStub })
  t.after(() => {
    Reflect.deleteProperty(globalThis, "AudioContext")
  })
  act(() => root.render(<TapeExample />))
  const button = document.querySelector("button")!
  assert.equal(opened, 0)
  await act(async () => button.click())
  assert.equal(button.getAttribute("aria-pressed"), "true")
  await act(async () => button.click())
  assert.equal(closed, 1)
  await act(async () => button.click())
  act(() => root.render(null))
  assert.deepEqual([opened, started, closed], [2, 2, 2])
})

test("Delete Button awaits a single action, retries rejection and locks after success", async (t) => {
  const { root, document } = await mount(t)
  const w = document.defaultView!
  t.mock.timers.enable({ apis: ["setTimeout"] })
  let calls = 0,
    errors = 0,
    finish = () => {}
  const request = async () => {
    calls++
    if (calls === 1) throw new Error("offline")
    await new Promise<void>((resolve) => {
      finish = resolve
    })
  }
  act(() => root.render(<DeleteButton onDelete={request} onError={() => errors++} />))
  const button = document.querySelector("button")!
  const label = () => button.querySelector('[aria-hidden="false"]')!.textContent
  const down = () =>
    button.dispatchEvent(new w.KeyboardEvent("keydown", { key: " ", bubbles: true }))
  const hold = async () => {
    await act(async () => {
      down()
      t.mock.timers.tick(1200)
    })
  }
  assert.equal(label(), "Hold to delete")
  act(() => {
    button.click()
    down()
    t.mock.timers.tick(1100)
  })
  assert.equal(calls, 0)
  act(() => {
    button.dispatchEvent(new w.KeyboardEvent("keyup", { key: " ", bubbles: true }))
    t.mock.timers.tick(1300)
  })
  assert.equal(calls, 0)
  assert.equal(button.dataset.holding, "false")
  await hold()
  assert.equal(errors, 1)
  assert.equal(label(), "Hold to retry")
  await hold()
  await hold()
  assert.equal(button.getAttribute("aria-busy"), "true")
  assert.equal(label(), "Deleting…")
  assert.equal(calls, 2)
  await act(async () => finish())
  assert.equal(button.getAttribute("aria-busy"), "false")
  assert.equal(label(), "Deleted")
  await hold()
  assert.equal(calls, 2)
})

test("zip, iris and launch follow their owner and block repeated launch clicks while busy", async (t) => {
  const { document, root } = await mount(t)
  const ref = createRef<HTMLButtonElement>()
  let calls = 0
  for (const state of ["idle", "launching", "error", "done"] as const) {
    const open = state === "launching"
    act(() =>
      root.render(
        <>
          <ZipButton open={open} aria-controls="files" />
          <IrisButton revealed={open} />
          <LaunchButton
            status={state}
            onClick={() => calls++}
            ref={ref}
            disabled={state === "done"}
          />
        </>,
      ),
    )
    const [zip, iris, launch] = document.querySelectorAll("button")
    assert.equal(zip.getAttribute("aria-expanded"), String(open))
    assert.equal(zip.getAttribute("aria-controls"), "files")
    assert.equal(iris.getAttribute("aria-pressed"), String(open))
    assert.equal(launch.getAttribute("aria-busy"), String(open))
    assert.equal(ref.current, launch)
    act(() => launch.click())
    assert.equal(calls, state === "idle" || open ? 1 : 2)
  }
})

test("a hold cannot survive pointer exit, lost capture, cancellation, Escape, blur, disable or unmount", async (t) => {
  const { document, root } = await mount(t)
  const w = document.defaultView!
  t.mock.timers.enable({ apis: ["setTimeout"] })
  let calls = 0
  const render = (disabled = false) =>
    act(() =>
      root.render(
        <DeleteButton
          holdDuration={700}
          onDelete={async () => {
            calls++
          }}
          disabled={disabled}
        />,
      ),
    )
  render()
  const button = document.querySelector("button")!
  button.setPointerCapture = () => {}
  const pointer = (name: string, x = 0) => {
    const e = new w.MouseEvent(name, { bubbles: true, clientX: x })
    Object.defineProperty(e, "pointerId", { value: 4 })
    button.dispatchEvent(e)
  }
  for (const cancel of [
    () => pointer("pointermove", 20),
    () => pointer("pointercancel"),
    () => pointer("lostpointercapture"),
    () => w.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape" })),
    () => w.dispatchEvent(new w.Event("blur")),
    () => document.dispatchEvent(new w.Event("visibilitychange")),
    () => render(true),
    () => root.render(null),
  ]) {
    render()
    act(() => pointer("pointerdown"))
    assert.equal(button.dataset.holding, "true")
    act(() => {
      t.mock.timers.tick(699)
      cancel()
    })
    act(() => t.mock.timers.tick(710))
    assert.equal(calls, 0)
    if (button.isConnected) assert.equal(button.dataset.holding, "false")
  }
})
