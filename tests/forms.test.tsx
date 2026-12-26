import test from "node:test"
import assert from "node:assert/strict"
import { act, useState } from "react"
import { JSDOM } from "jsdom"
import { FileDropzone, type FileRejection } from "../registry/ui/file-dropzone"
import { MultiSelect, type MultiSelectOption } from "../registry/ui/multi-select"

async function setup(t: import("node:test").TestContext) {
  const w = new JSDOM("<main></main>", { pretendToBeVisual: true }).window
  const host = w.document.querySelector("main")!
  const globals = { window: w, document: w.document, IS_REACT_ACT_ENVIRONMENT: true }
  Object.assign(globalThis, globals)
  const { createRoot } = await import("react-dom/client")
  const root = createRoot(host)
  t.after(() => {
    act(() => root.unmount())
    w.close()
    for (const k of Object.keys(globals)) Reflect.deleteProperty(globalThis, k)
  })
  const field = () => host.querySelector<HTMLInputElement>("[role=combobox]")!
  const key = (key: string) =>
    act(() => {
      field().dispatchEvent(
        new w.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
      )
    })
  const fill = (text: string) =>
    act(() => {
      Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, "value")!.set!.call(
        field(),
        text,
      )
      field().dispatchEvent(new w.Event("input", { bubbles: true }))
    })
  const send = (event: string, files: File[]) =>
    act(() => {
      const ev = new w.Event(event, { bubbles: true, cancelable: true })
      Object.defineProperty(ev, event === "paste" ? "clipboardData" : "dataTransfer", {
        value: { files, types: ["Files"] },
      })
      host.querySelector(".ndd-drop-target")!.dispatchEvent(ev)
    })
  return { host, w, root, field, key, fill, send }
}

test("a mixed batch accepts valid files in order, accounts for earlier batches and reports every rejection", async (t) => {
  const { host, w, root, send } = await setup(t)
  const file = (name: string, length: number, type = "text/plain") =>
    new w.File(["a".repeat(length)], name, { type, lastModified: 10 })
  const first = file("screen.jpg", 3, "image/jpeg")
  let files: File[] = []
  const rejection: FileRejection[] = []
  const render = (disabled = false) =>
    act(() =>
      root.render(
        <FileDropzone
          label="Files"
          accept="image/*, .pdf"
          files={files}
          onFilesChange={(f) => {
            files = f
          }}
          maxFiles={3}
          maxSize={5}
          maxTotalSize={7}
          disabled={disabled}
          onReject={(e) => rejection.push(...e)}
          progress={() => 45}
        />,
      ),
    )
  render()
  send("dragenter", [first])
  assert.equal(host.querySelector(".ndd-drop-target")!.getAttribute("data-over"), "true")
  send("drop", [file("a.txt", 1), first, file("huge.pdf", 6), first])
  render()
  assert.equal(host.querySelector(".ndd-drop-target")!.getAttribute("data-over"), "false")
  assert.equal(host.querySelector("progress")!.value, 45)
  assert.deepEqual(files, [first])
  send("paste", [file("skip.pdf", 5), file("one.PDF", 3), file("two.pdf", 1), file("extra.pdf", 1)])
  assert.deepEqual(
    files.map((f) => f.name),
    ["screen.jpg", "one.PDF", "two.pdf"],
  )
  assert.deepEqual(
    rejection.map((e) => e.reason),
    ["type", "size", "duplicate", "total", "count"],
  )
  render()
  assert.match(host.querySelector("[role=alert]")!.textContent!, /skip.pdf/)
  act(() => host.querySelector<HTMLButtonElement>('[aria-label="Remove screen.jpg"]')!.click())
  render(true)
  send("drop", [first])
  assert.equal(files.length, 2)
  assert.equal(host.querySelector("input")!.disabled, true)
  render()
  send("paste", [first])
  assert.equal(files.length, 3)
})

test("file input resets for reselection and the picker never submits a parent form", async (t) => {
  const { root, w, host } = await setup(t)
  const file = new w.File(["hello"], "readme.txt", { type: "text/plain" })
  const batches: File[][] = []
  act(() =>
    root.render(
      <form>
        <FileDropzone
          label="Attachment"
          files={[]}
          onFilesChange={(files) => batches.push(files)}
          maxFiles={1}
        />
      </form>,
    ),
  )
  const input = host.querySelector("input")!
  assert.equal(input.multiple, false)
  assert.equal(host.querySelector("button")!.type, "button")
  Object.defineProperty(input, "files", { value: [file] })
  for (let n = 0; n < 2; n++) {
    act(() => {
      input.dispatchEvent(new w.Event("change", { bubbles: true }))
    })
    assert.equal(input.value, "")
  }
  assert.deepEqual(batches, [[file], [file]])
})

test("multi-select filters large lists, skips disabled rows and submits selected IDs", async (t) => {
  const { root, w, host, field, key, fill } = await setup(t)
  const options = Array.from({ length: 1200 }, (_, i) => ({
    value: String(i),
    label: "Option " + i,
    disabled: i === 1,
  }))
  function Form() {
    const [value, select] = useState<MultiSelectOption[]>([])
    return (
      <form>
        <MultiSelect
          name="items"
          label="Choices"
          maxSelected={2}
          value={value}
          onChange={select}
          options={options}
        />
      </form>
    )
  }
  act(() => root.render(<Form />))
  const ids = () => new w.FormData(host.querySelector("form")!).getAll("items")
  key("ArrowDown")
  assert.equal(host.querySelectorAll("[role=option]").length, 50)
  assert.match(host.querySelector("[role=status]")!.textContent!, /50 of 1200/)
  key("ArrowDown")
  assert.equal(
    w.document.getElementById(field().getAttribute("aria-activedescendant")!)!.textContent,
    "Option 2",
  )
  key("Enter")
  fill("OPTION 1199")
  key("Enter")
  assert.deepEqual(ids(), ["2", "1199"])
  assert.match(host.querySelector("[role=status]")!.textContent!, /limit/)
  fill("Option 33")
  key("Enter")
  assert.deepEqual(ids(), ["2", "1199"])
  key("Escape")
  assert.equal(field().getAttribute("aria-expanded"), "false")
  key("Backspace")
  assert.deepEqual(ids(), ["2"])
  act(() => host.querySelector<HTMLButtonElement>('[aria-label="Remove Option 2"]')!.click())
  assert.deepEqual(ids(), [])
  fill("no such option")
  assert.equal(host.querySelector("[role=status]")!.textContent, "No matches")
})
test("remote search cancels stale queries, keeps selected labels, retries errors and aborts on close", async (t) => {
  const { root, host, key, fill } = await setup(t)
  const requests: {
    query: string
    signal: AbortSignal
    resolve: (items: MultiSelectOption[]) => void
    reject: () => void
  }[] = []
  function load(query: string, signal: AbortSignal) {
    return new Promise<MultiSelectOption[]>((resolve, reject) =>
      requests.push({ query, signal, resolve, reject }),
    )
  }
  function Picker() {
    const [value, select] = useState<MultiSelectOption[]>([])
    return (
      <MultiSelect
        label="Reviewers"
        value={value}
        onChange={select}
        loadOptions={load}
        debounceMs={0}
      />
    )
  }
  const flush = () =>
    act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 12))
    })
  act(() => root.render(<Picker />))
  key("ArrowDown")
  await flush()
  fill("no")
  await flush()
  assert.equal(requests[0].signal.aborted, true)
  assert.equal(requests[1].query, "no")
  await act(async () => requests[1].resolve([{ value: "2", label: "Noor" }]))
  await act(async () => requests[0].resolve([{ value: "1", label: "Mia" }]))
  assert.equal(host.querySelector("[role=option]")!.textContent, "Noor")
  key("Enter")
  await flush()
  await act(async () => requests[2].reject())
  assert.ok(host.querySelector('[aria-label="Remove Noor"]'))
  const retry = host.querySelector<HTMLButtonElement>("[role=status] button")!
  act(() => retry.click())
  await flush()
  assert.equal(requests.length, 4)
  key("Escape")
  assert.equal(requests[3].signal.aborted, true)
  assert.equal(host.querySelector("[role=listbox]"), null)
})
