import test from "node:test"
import assert from "node:assert/strict"
import { act } from "react"
import { JSDOM } from "jsdom"
import { DataTable, type DataColumn } from "../registry/ui/data-table"
import OrderDesk from "../demo/examples/order-desk"

const rows = [
  { id: "B", hours: 11, status: "Ready" },
  { id: "A", hours: 3, status: "Draft" },
  { id: "C", hours: 9, status: "Ready" },
  { id: "D", hours: 24, status: "Ready" },
  { id: "E", hours: -2, status: "Draft" },
]
const columns: DataColumn<(typeof rows)[number]>[] = [
  { id: "id", label: "Project", value: (r) => r.id },
  { id: "hours", label: "Hours", value: (r) => r.hours, render: (r) => <b>{r.hours} h</b> },
  { id: "status", label: "Status", value: (r) => r.status },
]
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
  const get = (selector: string) => {
    const element = host.querySelector<HTMLElement>(selector)
    assert.ok(element, selector)
    return element
  }
  const click = (selector: string, shiftKey = false) =>
    act(() => {
      get(selector).dispatchEvent(
        new w.MouseEvent("click", { bubbles: true, shiftKey, cancelable: true }),
      )
    })
  const filter = (status: string) =>
    act(() => {
      const field = get(".ndd-dt-tools select") as HTMLSelectElement
      field.value = status
      field.dispatchEvent(new w.Event("change", { bubbles: true }))
    })
  const table = () =>
    act(() =>
      root.render(
        <DataTable
          label="Work"
          columns={columns}
          rows={rows}
          getRowId={(r) => r.id}
          filterColumn="status"
          pageSize={2}
          csvFilename="test"
        />,
      ),
    )
  return { w, host, get, click, filter, table, root }
}

test("numeric sorting cycles back to input order, returns to page one and leaves the dataset untouched", async (t) => {
  const { get, click, table } = await setup(t)
  const first = () => get("tbody [data-first=true]").textContent
  const button = "thead th:nth-child(3) button"
  table()
  click('[aria-label="Next page"]')
  assert.equal(first(), "C")
  click(button)
  assert.equal(first(), "E")
  assert.equal(get("th[aria-sort]").getAttribute("aria-sort"), "ascending")
  click(button)
  assert.equal(first(), "D")
  click(button)
  assert.equal(first(), "B")
  assert.equal(rows.map((row) => row.id).join(""), "BACDE")
})

test("range, page and all matches selection respect stable IDs, including filtered rows", async (t) => {
  const { get, click, table, host, filter } = await setup(t)
  table()
  const page = () => get("thead input") as HTMLInputElement
  click('[aria-label="Select B"]')
  assert.ok(page().indeterminate)
  click('[aria-label="Next page"]')
  click('[aria-label="Select C"]', true)
  assert.equal(get("[role=status]").textContent, "3 selected")
  filter("Draft")
  assert.equal(get("[role=status]").textContent, "3 selected · 2 filtered out")
  click("thead input")
  assert.equal(get("[role=status]").textContent, "4 selected · 2 filtered out")
  click("thead input")
  assert.equal(get("[role=status]").textContent, "2 selected · 2 filtered out")
  filter("Ready")
  assert.ok(page().checked)
  click(".ndd-dt-selection button")
  assert.equal(get("[role=status]").textContent, "3 selected")
  click(".ndd-dt-selection button")
  assert.equal(host.querySelector("[role=status]"), null)
  assert.equal(
    get(".ndd-dt-tools button").getAttribute("aria-label"),
    "Export 3 matching rows as CSV",
  )
})

test("CSV uses raw values, quotes embedded line breaks, distinguishes numbers and formula-like text and respects the selection", async (t) => {
  const { root, w, click, filter } = await setup(t)
  const source = [
    { id: 'One, "two"\nthree', hours: 3, status: "Ready" },
    { id: "=1+1", hours: -42, status: "Ready" },
    { id: "Skip", hours: 4, status: "Draft" },
  ]
  const files: Blob[] = []
  t.mock.method(URL, "createObjectURL", (blob: Blob) => {
    files.push(blob)
    return "blob:test"
  })
  t.mock.method(w.HTMLAnchorElement.prototype, "click", () => {})
  t.mock.timers.enable({ apis: ["setTimeout"] })
  act(() =>
    root.render(
      <DataTable
        label="Work"
        columns={columns}
        rows={source}
        getRowId={(r) => r.id}
        filterColumn="status"
        pageSize={1}
        csvFilename="report"
      />,
    ),
  )
  filter("Ready")
  click(".ndd-dt-tools button")
  const header = '\uFEFF"Project","Hours","Status"\r\n'
  const formula = '"\'=1+1","-42","Ready"'
  const read = async (i: number) => Buffer.from(await files[i].arrayBuffer()).toString("utf8")
  assert.equal(await read(0), header + '"One, ""two""\nthree","3","Ready"\r\n' + formula)
  click('[aria-label="Next page"]')
  click("tbody input")
  filter("Draft")
  click(".ndd-dt-tools button")
  assert.equal(await read(1), header + formula)
})

test("packing slip restores the opener and an undo only reverses the latest batch", async (t) => {
  const { get, click, root, w } = await setup(t)
  act(() => root.render(<OrderDesk />))
  const count = () => get(".fo-meter").textContent
  const opener = get(".fo-number")
  click(".fo-number")
  assert.equal(w.document.activeElement, get(".fo-back"))
  click(".fo-ticket .fo-apply")
  assert.equal(w.document.activeElement, opener)
  assert.equal(count(), "5 of 12 packed")
  click("thead input")
  assert.equal(get(".fo-apply").textContent, "Mark 2 packed")
  click(".fo-apply")
  assert.equal(w.document.activeElement, get(".fo-undo"))
  assert.equal(count(), "7 of 12 packed")
  click(".fo-undo")
  assert.equal(count(), "5 of 12 packed")
})
