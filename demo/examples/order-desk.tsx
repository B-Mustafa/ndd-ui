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

import * as React from "react"
import { DataTable, type DataColumn } from "../../registry/ui/data-table"

const stock = [
  { name: "Grid notebook", color: "#f75a32", ink: "#271d1b", price: 460 },
  { name: "Weekly planner", color: "#153cbd", ink: "#b7e8ff", price: 850 },
  { name: "Pocket sketchbook", color: "#ecde89", ink: "#28221e", price: 325 },
  { name: "Studio journal", color: "#193b36", ink: "#cdedbb", price: 675 },
]
const orders = [
  { id: "F-4082", buyer: "Mira Patel", city: "Ahmedabad", item: 0, qty: 2, packed: false },
  { id: "F-4081", buyer: "Amir Shah", city: "Pune", item: 1, qty: 1, packed: true },
  { id: "F-4080", buyer: "Noor Ali", city: "Mumbai", item: 2, qty: 3, packed: false },
  { id: "F-4079", buyer: "Kavya Jain", city: "Jaipur", item: 3, qty: 2, packed: false },
  { id: "F-4078", buyer: "Dev Rao", city: "Bengaluru", item: 1, qty: 4, packed: true },
  { id: "F-4077", buyer: "Vikram Roy", city: "Kolkata", item: 0, qty: 1, packed: false },
  { id: "F-4076", buyer: "Anika Bose", city: "Mumbai", item: 3, qty: 1, packed: false },
  { id: "F-4075", buyer: "Zoya Khan", city: "Pune", item: 2, qty: 2, packed: true },
  { id: "F-4074", buyer: "Diya Shah", city: "Ahmedabad", item: 0, qty: 2, packed: false },
  { id: "F-4073", buyer: "Kabir Joshi", city: "Delhi", item: 2, qty: 1, packed: false },
  { id: "F-4072", buyer: "Rhea Nair", city: "Kochi", item: 3, qty: 4, packed: true },
  { id: "F-4071", buyer: "Aarav Soni", city: "Surat", item: 1, qty: 2, packed: false },
]
type Order = (typeof orders)[number]
function Cover({ index }: { index: number }) {
  const book = stock[index]
  return (
    <svg className="fo-cover" viewBox="0 0 62 80" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="60" height="78" rx="3" fill={book.color} />
      <path d="M5 1v78" stroke="#0003" strokeWidth="3" />
      <path d="M11 10h18m-18 4h12M43 70h10" stroke={book.ink} strokeWidth="2.5" />
      <g stroke={book.ink} strokeWidth="1.5">
        {Array.from({ length: 8 }, (_, i) => {
          if (index === 0)
            return <path key={i} d={"M" + (12 + i * 5.8) + " 21v40M12 " + (21 + i * 5.7) + "h41"} />
          if (index === 1) return <circle key={i} cx="33" cy={30 + i * 3} r="13" />
          if (index === 2) return <path key={i} d={"M12 " + (22 + i * 3) + "l20 18 20-18"} />
          return (
            <ellipse
              key={i}
              cx="33"
              cy="40"
              rx="20"
              ry="9"
              transform={"rotate(" + i * 22.5 + " 33 40)"}
            />
          )
        })}
      </g>
    </svg>
  )
}
const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
})
const deskCss = `
.fo-desk{--ndd-surface:#fffefa;--ndd-fg:#252525;--ndd-line:#dbdbd4;--ndd-muted:#62635e;--ndd-accent:#2047be;--ndd-radius:6px;--ndd-font:Inter,Arial,sans-serif;container:fold / inline-size;background:#f7f6f0;color:#252525;color-scheme:light;text-align:left;font:500 14px/1.4 var(--ndd-font);letter-spacing:-.025em;width:100%}
.fo-desk *{box-sizing:border-box}
.fo-desk [hidden]{display:none!important}
.fo-inner{padding:clamp(14px,3.6cqw,42px)}
.fo-head,.fo-logo,.fo-progress,.fo-item,.fo-notice,.fo-end,.fo-ticket-top{display:flex;align-items:center;gap:12px}
.fo-head,.fo-end,.fo-ticket-top{justify-content:space-between}
.fo-head{margin-bottom:24px}
.fo-logo h2{font:630 clamp(23px,3.3cqw,43px)/1.1 var(--ndd-font);margin:0;color:#242524;letter-spacing:-.067em}
.fo-logo svg{width:clamp(30px,4.2cqw,55px)}
.fo-meter{text-align:right;font-size:12px;font-weight:560;letter-spacing:-.015em;font-variant-numeric:tabular-nums}
.fo-progress{gap:3px;margin-top:6px}
.fo-progress i{height:10px;width:8px;border-radius:1px;background:#d5d5cc;transform:skew(-16deg)}
.fo-progress i[data-done=true]{background:#2047be}
.fo-desk button{font:inherit;cursor:pointer}
.fo-desk button:focus-visible{outline:2px solid #2047be;outline-offset:3px}
.fo-desk .ndd-dt{font-size:13.5px}
.fo-desk .ndd-dt td{padding-block:10px}
.fo-desk .ndd-dt .fo-number{font:550 13px/1.35 ui-monospace,monospace;color:#2047be;padding:3px 0;border:0;min-height:30px;background:none;text-decoration:underline;text-underline-offset:3px;text-decoration-color:#2047be66;white-space:nowrap}
.fo-desk .ndd-dt td[data-end=true]{white-space:nowrap}
.fo-desk .fo-number:enabled:hover{background:none;text-decoration-color:currentColor}
.fo-cover{flex:none;display:block;width:29px;transform:rotate(-6deg);filter:drop-shadow(1px 2px 1px #0003)}
.fo-item{gap:10px;font-weight:570}
.fo-customer small{font-size:12px;display:block;color:#62635e}
.fo-state{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;white-space:nowrap}
.fo-state:before{content:"";width:9px;height:9px;border:1.6px solid #c77215;border-radius:50%}
.fo-state[data-packed=true]:before{background:#2047be;border-color:#2047be}
.fo-notice{padding:9px 14px;margin:0 0 15px;background:#e0e9fb;color:#183e9a;border-radius:6px;justify-content:space-between;flex-wrap:wrap}
.fo-desk .fo-apply,.fo-desk .ndd-dt button.fo-apply{display:inline-flex;align-items:center;padding:9px 13px;background:#2047be;border:0;border-radius:6px;font-size:13px;font-weight:570;color:#fff}
.fo-desk .fo-apply:hover,.fo-desk .ndd-dt button.fo-apply:hover{background:#123196}
.fo-undo,.fo-back{border:0;background:none;color:inherit;padding:5px 0;text-decoration:underline;text-underline-offset:3px}
.fo-back{color:#2047be}
.fo-ticket{margin:14px auto 12px;padding:clamp(17px,4cqw,38px);max-width:510px;box-shadow:0 7px 24px #25231a14;background:#fffefa;border-top:6px solid #2047be}
.fo-ticket-top{flex-wrap:wrap;gap:8px;font:600 13px ui-monospace,monospace;text-transform:uppercase}
.fo-ticket .fo-cover{width:clamp(56px,14cqw,102px);margin:4px}
.fo-ticket .fo-item{border-block:1px dashed #aba99c;margin:20px 0;padding:24px 0;gap:22px;font-size:clamp(16px,3cqw,25px);letter-spacing:-.04em}
.fo-ticket small{display:block;font-size:13px;letter-spacing:0;color:#62635e;margin-top:6px;font-weight:450}
.fo-ticket .fo-end{flex-wrap:wrap}
@container ndd-table (581px <= width <= 740px){
 .fo-desk .ndd-dt :is(th,td){padding-inline:7px}
 .fo-desk .ndd-dt .ndd-dt-check{padding-right:0}
 .fo-item{gap:6px}
 .fo-cover{width:23px}
}
@container fold (max-width:626px){
 .fo-logo{gap:6px}
 .fo-progress{gap:2px}
 .fo-progress i{width:5px}
 .fo-head{margin-bottom:16px}
 .fo-desk .ndd-dt td{padding-block:3px}
 .fo-desk .ndd-dt-key{flex:none}
 .fo-customer small{display:inline}
 .fo-customer small:before{content:" · "}
 .fo-item{gap:6px}
 .fo-cover{width:20px}
}
@media(prefers-reduced-motion:no-preference){
 .fo-progress i{transition:background .25s}
 .fo-cover{transition:transform .3s cubic-bezier(.2,.72,.22,1.3)}
 .fo-desk tr:hover .fo-cover{transform:translateY(-2px) rotate(4deg) scale(1.12)}
 .fo-ticket,.fo-notice{animation:fo-enter .24s ease-out}
 @keyframes fo-enter{from{opacity:0;transform:translateY(6px)}}
}
`

export default function OrderDesk() {
  const [records, setRecords] = React.useState(orders)
  const [detail, inspect] = React.useState<string>()
  const [selected, select] = React.useState<string[]>([])
  const [undo, setUndo] = React.useState<{ before: Order[]; message: string }>()
  const opener = React.useRef<HTMLButtonElement | null>(null)
  const back = React.useRef<HTMLButtonElement>(null)
  const undoButton = React.useRef<HTMLButtonElement>(null)
  const title = React.useRef<HTMLHeadingElement>(null)
  const current = records.find((row) => row.id === detail)
  const packed = records.filter((row) => row.packed).length
  React.useEffect(() => {
    if (undo && !opener.current) undoButton.current?.focus()
  }, [undo])
  React.useEffect(() => {
    if (detail) back.current?.focus()
    else if (opener.current) {
      const target = opener.current.isConnected ? opener.current : title.current
      target?.focus()
      opener.current = null
    }
  }, [detail])
  function update(group: readonly Order[], next: boolean) {
    const ids = new Set(group.map((row) => row.id))
    const message =
      (group.length === 1 ? group[0].id : group.length + " orders") +
      (next ? " marked packed" : " returned to packing")
    setUndo({ before: records, message })
    setRecords(records.map((row) => (ids.has(row.id) ? { ...row, packed: next } : row)))
    select([])
    inspect(undefined)
  }
  const columns: DataColumn<Order>[] = [
    {
      id: "id",
      label: "Order",
      value: (row) => row.id,
      render: (row) => (
        <button
          className="fo-number"
          type="button"
          aria-label={"Open packing slip " + row.id}
          onClick={(e) => {
            opener.current = e.currentTarget
            inspect(row.id)
          }}
        >
          {row.id} <span aria-hidden="true">↗</span>
        </button>
      ),
    },
    {
      id: "item",
      label: "Item",
      value: (row) => stock[row.item].name + " × " + row.qty,
      render: (row) => (
        <span className="fo-item">
          <Cover index={row.item} />
          <span>
            {stock[row.item].name} × {row.qty}
          </span>
        </span>
      ),
    },
    {
      id: "buyer",
      label: "Ship to",
      value: (row) => row.buyer + ", " + row.city,
      render: (row) => (
        <span className="fo-customer">
          {row.buyer}
          <small>{row.city}</small>
        </span>
      ),
    },
    {
      id: "status",
      label: "Status",
      value: (row) => (row.packed ? "Packed" : "To pack"),
      render: (row) => (
        <span className="fo-state" data-packed={row.packed}>
          {row.packed ? "Packed" : "To pack"}
        </span>
      ),
    },
    {
      id: "amount",
      label: "Total",
      align: "end",
      value: (row) => row.qty * stock[row.item].price,
      render: (row) => money.format(row.qty * stock[row.item].price),
    },
  ]
  return (
    <section className="fo-desk" aria-label="Folio Press order desk">
      <style>{deskCss}</style>
      <div className="fo-inner">
        <div className="fo-head">
          <div className="fo-logo">
            <svg aria-hidden="true" viewBox="0 0 48 48" fill="#2047be">
              <path d="M3 11 25 3l20 8-22 8zM3 15l18 8v22L3 36zM25 23l20-8v20L25 45z" />
              <path d="m13 8 19 8v9l5-2v-9L18 6z" fill="#ffb840" />
            </svg>
            <h2 tabIndex={-1} ref={title}>
              Order desk
            </h2>
          </div>
          <div className="fo-meter" aria-live="polite">
            {packed} of {records.length} packed
            <div className="fo-progress" aria-hidden="true">
              {records.map((order, i) => (
                <i key={order.id} data-done={i < packed} />
              ))}
            </div>
          </div>
        </div>
        <div hidden={!!current}>
          {undo && (
            <div className="fo-notice">
              <span role="status">{undo.message}</span>
              <button
                type="button"
                className="fo-undo"
                ref={undoButton}
                onClick={() => {
                  setRecords(undo.before)
                  setUndo(undefined)
                  select([])
                  title.current?.focus()
                }}
              >
                Undo
              </button>
            </div>
          )}
          <DataTable
            label="Orders"
            rows={records}
            columns={columns}
            getRowId={(row) => row.id}
            filterColumn="status"
            pageSize={4}
            csvFilename="orders.csv"
            selectedIds={selected}
            onSelectionChange={select}
            selectionActions={(chosen) => {
              const pending = chosen.filter((order) => !order.packed)
              return pending.length ? (
                <button type="button" className="fo-apply" onClick={() => update(pending, true)}>
                  Mark {pending.length} packed
                </button>
              ) : (
                <button type="button" className="fo-apply" onClick={() => update(chosen, false)}>
                  Return {chosen.length} to packing
                </button>
              )
            }}
          />
        </div>
        {current && (
          <>
            <button type="button" ref={back} className="fo-back" onClick={() => inspect(undefined)}>
              <span aria-hidden="true">← </span>Back to orders
            </button>
            <article className="fo-ticket" aria-label={"Packing slip " + current.id}>
              <div className="fo-ticket-top">
                <span>Folio Press</span>
                <span>Packing slip / {current.id}</span>
              </div>
              <div className="fo-item">
                <Cover index={current.item} />
                <div>
                  {stock[current.item].name}
                  <small>
                    {current.qty} × {money.format(stock[current.item].price)} ·{" "}
                    {money.format(stock[current.item].price * current.qty)}
                  </small>
                </div>
              </div>
              <div className="fo-end">
                <div>
                  <strong>{current.buyer}</strong>
                  <small>
                    {current.city} · {current.packed ? "Packed" : "To pack"}
                  </small>
                </div>
                <button
                  type="button"
                  className="fo-apply"
                  onClick={() => update([current], !current.packed)}
                >
                  {current.packed ? "Return to packing" : "Mark packed"}
                </button>
              </div>
            </article>
          </>
        )}
      </div>
    </section>
  )
}
