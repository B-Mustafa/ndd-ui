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

import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react"

export type DataColumn<T> = {
  id: string
  label: string
  /** Plain data for search, sort, filtering and CSV. Return numbers for numeric sorting. */
  value: (row: T) => string | number
  /** Optional presentation, independent of the plain value. */
  render?: (row: T) => ReactNode
  align?: "start" | "end"
}

export interface DataTableProps<T> {
  /** Accessible table name. */
  label: string
  /** Supply the complete local dataset. */
  rows: readonly T[]
  columns: readonly DataColumn<T>[]
  /** A stable, unique string for each record, independent of position. */
  getRowId: (row: T) => string
  pageSize?: number
  /** ID of a column to filter by exact value. */
  filterColumn?: string
  /** Enable export of selected rows, or of all matches if nothing is selected. */
  csvFilename?: string
  selectable?: boolean
  /** Omit for internal state, or supply together with onSelectionChange. */
  selectedIds?: readonly string[]
  onSelectionChange?: (ids: string[]) => void
  /** Receives all selected records, including those hidden by filters. */
  selectionActions?: (rows: readonly T[], clear: () => void) => ReactNode
  className?: string
  style?: CSSProperties
}

const tableCss = `
.ndd-dt{--dt-bg:var(--ndd-surface,#fff);--dt-ink:var(--ndd-fg,#1a1b1e);--dt-muted:var(--ndd-muted,#616368);--dt-line:var(--ndd-line,#e1e2e4);--dt-tone:var(--ndd-accent,#2959db);--dt-tint:color-mix(in srgb,var(--dt-tone) 8%,var(--dt-bg));--dt-quiet:color-mix(in srgb,var(--dt-ink) 3.5%,var(--dt-bg));container:ndd-table / inline-size;width:100%;min-width:0;color:var(--dt-ink);font:470 14px/1.4 var(--ndd-font,system-ui,sans-serif);letter-spacing:-.015em;text-align:left}
.ndd-dt *{box-sizing:border-box}
.ndd-dt :is(input,select,button){margin:0;font:inherit;color:inherit;letter-spacing:inherit}
.ndd-dt button,.ndd-dt select,.ndd-dt-search{border-radius:var(--ndd-radius,8px);border:1px solid var(--dt-line);background:var(--dt-bg);padding:.5em .8em;min-height:36px;max-width:100%}
.ndd-dt :is(button,select){cursor:pointer}
.ndd-dt button,.ndd-dt-search,.ndd-dt-tools,.ndd-dt-pager,.ndd-dt-selection,.ndd-dt-pages{display:flex;align-items:center;justify-content:center;gap:8px}
.ndd-dt button{font-weight:550;line-height:1.15}
.ndd-dt button:disabled{opacity:.38;cursor:default}
.ndd-dt button:enabled:hover{background:var(--dt-quiet)}
.ndd-dt :is(button,select,input):focus-visible,.ndd-dt-search:focus-within{outline:2px solid var(--dt-tone);outline-offset:2px}
.ndd-dt .ndd-dt-search input{border:0;outline:none;box-shadow:none;background:transparent;padding:0;width:100%;min-width:0;cursor:text}
.ndd-dt input::placeholder{color:var(--dt-muted)}
.ndd-dt input[type=checkbox]{appearance:auto;width:16px;height:16px;accent-color:var(--dt-tone);cursor:pointer;vertical-align:middle}
.ndd-dt-search{min-width:116px;flex:1;max-width:360px;margin-right:auto;justify-content:start}
.ndd-dt svg{flex:none;vertical-align:middle}
.ndd-dt-tools,.ndd-dt-pager,.ndd-dt-selection{justify-content:space-between;font-size:13px;flex-wrap:wrap}
.ndd-dt-tools{margin-bottom:12px}
.ndd-dt-tools select{padding-right:.45em;max-width:42%;text-overflow:ellipsis}
.ndd-dt-selection{justify-content:flex-start;padding:9px 12px;background:var(--dt-tint);border-radius:var(--ndd-radius,8px);margin-bottom:10px}
.ndd-dt-selection span{margin-right:auto;font-weight:580}
.ndd-dt-selection button{min-height:30px;padding:6px 9px}
.ndd-dt-shell{border:1px solid var(--dt-line);border-radius:var(--ndd-radius,10px);overflow:auto;background:var(--dt-bg);scrollbar-width:thin}
.ndd-dt table{width:100%;border-collapse:collapse;border-spacing:0;color:inherit;font:inherit;letter-spacing:inherit;text-align:left;font-variant-numeric:tabular-nums}
.ndd-dt :is(th,td){padding:12px;text-align:left;overflow-wrap:anywhere;vertical-align:middle}
.ndd-dt th{background:var(--dt-quiet);font-size:12px;color:var(--dt-muted);padding-block:6px}
.ndd-dt th button{font-weight:550;background:none;border:0;padding:4px 0;min-height:28px;text-align:inherit;gap:6px;justify-content:flex-start}
.ndd-dt th button:enabled:hover,.ndd-dt th[aria-sort] button{color:var(--dt-ink)}
.ndd-dt th:not([aria-sort]) svg{opacity:.55}
.ndd-dt [data-end=true]{text-align:right}
.ndd-dt th[data-end=true] button{margin-left:auto}
.ndd-dt td{border-top:1px solid var(--dt-line)}
.ndd-dt .ndd-dt-check{width:30px;padding-right:4px;overflow-wrap:normal}
.ndd-dt tbody tr:hover{background:var(--dt-quiet)}
.ndd-dt tbody tr[data-selected=true]{background:var(--dt-tint)}
.ndd-dt-pager{color:var(--dt-muted);padding-top:12px;font-variant-numeric:tabular-nums}
.ndd-dt-pages button{color:var(--dt-ink);width:34px;min-height:32px;padding:0}
.ndd-dt .ndd-dt-empty{text-align:center;padding:30px 12px;color:var(--dt-muted)}
.ndd-dt-empty button{margin:12px auto 0;color:var(--dt-ink)}
.ndd-dt-mobile,.ndd-dt-key{display:none}
@media(prefers-reduced-motion:no-preference){
 .ndd-dt tbody tr{transition:background-color .14s}
 .ndd-dt-selection{animation:ndd-dt-in .17s ease-out}
 @keyframes ndd-dt-in{from{opacity:0;transform:translateY(-3px)}}
}
@container ndd-table (max-width:580px){
 .ndd-dt-tools select{flex:1;max-width:100%;min-width:0}
 .ndd-dt-search{flex:1 0 100%;max-width:none}
 .ndd-dt :is(table,tbody){display:block}
 .ndd-dt thead{display:none}
 .ndd-dt-mobile{display:flex;align-items:center;gap:10px;background:var(--dt-quiet);padding:8px 12px;color:var(--dt-muted);font-size:12px;flex-wrap:wrap}
 .ndd-dt-mobile label{display:flex;align-items:center;gap:8px;cursor:pointer}
 .ndd-dt-mobile select{min-width:0;max-width:60%;font-weight:550;padding:4px;min-height:30px;margin-left:auto}
 .ndd-dt tbody tr{display:block;position:relative;padding:12px;border-top:1px solid var(--dt-line)}
 .ndd-dt tbody tr:has(.ndd-dt-check){padding-left:41px}
 .ndd-dt td{display:flex;align-items:center;gap:12px;justify-content:space-between;border:0;padding:3px 0;text-align:right;font-size:13px}
 .ndd-dt td.ndd-dt-check{position:absolute;top:14px;left:12px;width:auto}
 .ndd-dt td[data-first=true]{text-align:left;font-size:14px;font-weight:590;justify-content:start;margin-bottom:4px}
 .ndd-dt-key{display:inline;color:var(--dt-muted);font-size:12px;text-align:left}
 .ndd-dt .ndd-dt-empty{display:block}
 .ndd-dt-selection span{flex-basis:100%}
 .ndd-dt-pages{gap:5px}
}
`

const compareText = new Intl.Collator("en", { numeric: true, sensitivity: "base" })

function csvCell(value: string | number) {
  const text = String(value)
  // Quote every field and prefix formula-like text, leaving numeric negatives intact.
  const safe =
    typeof value === "string" && /^(?:[\t\r\n]|\s*[=+\-@＝＋－＠])/.test(text) ? "'" + text : text
  return '"' + safe.replace(/"/g, '""') + '"'
}

function saveRows(filename: string, headers: string[], values: (string | number)[][]) {
  const csv = [headers, ...values].map((row) => row.map(csvCell).join(",")).join("\r\n")
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }))
  const link = document.createElement("a")
  link.href = url
  link.download = filename.toLowerCase().endsWith(".csv") ? filename : filename + ".csv"
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}

export function DataTable<T>({
  label,
  rows,
  columns,
  getRowId,
  pageSize = 5,
  filterColumn,
  csvFilename,
  selectable = true,
  selectedIds,
  onSelectionChange,
  selectionActions,
  className = "",
  style,
}: DataTableProps<T>) {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("")
  const [sort, setSort] = useState<{ id: string; desc: boolean }>()
  const [page, setPage] = useState(0)
  const [localIds, setLocalIds] = useState<string[]>([])
  const anchor = useRef<string | null>(null)
  const size = Number.isFinite(pageSize) ? Math.max(1, Math.floor(pageSize)) : 5
  const filterIndex = columns.findIndex((c) => c.id === filterColumn)
  const sortIndex = columns.findIndex((c) => c.id === sort?.id)
  const data = useMemo(
    () =>
      rows.map((row) => ({
        id: getRowId(row),
        row,
        cells: columns.map((column) => column.value(row)),
      })),
    [rows, columns, getRowId],
  )
  const choices = useMemo(
    () =>
      filterIndex < 0
        ? []
        : Array.from(new Set(data.map((entry) => String(entry.cells[filterIndex]))))
            .filter(Boolean)
            .sort(compareText.compare),
    [data, filterIndex],
  )
  const ordered = useMemo(() => {
    if (sortIndex < 0) return data
    const direction = sort?.desc ? -1 : 1
    return [...data].sort((a, b) => {
      const av = a.cells[sortIndex],
        bv = b.cells[sortIndex]
      return (
        direction *
        (typeof av === "number" && typeof bv === "number"
          ? av - bv
          : compareText.compare(String(av), String(bv)))
      )
    })
  }, [data, sortIndex, sort?.desc])
  const term = query.trim().toLowerCase()
  const matches = useMemo(
    () =>
      ordered.filter(
        (entry) =>
          (filterIndex < 0 || !filter || String(entry.cells[filterIndex]) === filter) &&
          (!term || entry.cells.some((value) => String(value).toLowerCase().includes(term))),
      ),
    [ordered, term, filterIndex, filter],
  )
  const pages = Math.max(1, Math.ceil(matches.length / size))
  const current = Math.min(page, pages - 1)
  const offset = current * size
  const visible = matches.slice(offset, offset + size)
  const ids = new Set(selectable ? (selectedIds ?? localIds) : [])
  const picked = ordered.filter((entry) => ids.has(entry.id))
  const pickedMatches = matches.filter((entry) => ids.has(entry.id)).length
  const hidden = picked.length - pickedMatches
  const checked = visible.filter((entry) => ids.has(entry.id)).length
  const complete = checked > 0 && checked === visible.length
  const exported = picked.length ? picked : matches
  function change(next: Set<string>) {
    const list = Array.from(next)
    if (selectedIds === undefined) setLocalIds(list)
    onSelectionChange?.(list)
  }
  function clear() {
    anchor.current = null
    change(new Set())
  }
  function mark(records: typeof data, include: boolean) {
    const next = new Set(picked.map((entry) => entry.id))
    for (const entry of records) {
      if (include) next.add(entry.id)
      else next.delete(entry.id)
    }
    change(next)
  }
  function toggle(index: number, include: boolean, range: boolean) {
    const origin = range ? matches.findIndex((entry) => entry.id === anchor.current) : -1
    anchor.current = matches[index].id
    mark(
      origin < 0
        ? [matches[index]]
        : matches.slice(Math.min(index, origin), Math.max(index, origin) + 1),
      include,
    )
  }
  function reset() {
    setPage(0)
    anchor.current = null
  }
  function clearFilters() {
    setQuery("")
    setFilter("")
    reset()
  }
  function order(next?: typeof sort) {
    setSort(next)
    reset()
  }
  const pageBox = selectable && (
    <input
      type="checkbox"
      aria-label="Select current page"
      disabled={!visible.length}
      checked={complete}
      ref={(node) => {
        if (node) node.indeterminate = checked > 0 && !complete
      }}
      onChange={(e) => {
        anchor.current = null
        mark(visible, e.currentTarget.checked)
      }}
    />
  )
  return (
    <section className={"ndd-dt " + className} aria-label={label} style={style}>
      <style>{tableCss}</style>
      <div className="ndd-dt-tools">
        <label className="ndd-dt-search">
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <circle cx="8.5" cy="8.5" r="6.25" />
            <path d="m13.3 13.3 4.6 4.6" />
          </svg>
          <input
            type="search"
            aria-label={"Search " + label}
            value={query}
            placeholder={"Search " + label.toLowerCase()}
            onChange={(e) => {
              setQuery(e.currentTarget.value)
              reset()
            }}
          />
        </label>
        {filterIndex >= 0 && (
          <select
            value={filter}
            aria-label={"Filter by " + columns[filterIndex].label}
            onChange={(e) => {
              setFilter(e.currentTarget.value)
              reset()
            }}
          >
            <option value="">{columns[filterIndex].label} · All</option>
            {filter && !choices.includes(filter) && <option value={filter}>{filter}</option>}
            {choices.map((choice) => (
              <option key={choice}>{choice}</option>
            ))}
          </select>
        )}
        {csvFilename && (
          <button
            type="button"
            disabled={!exported.length}
            aria-label={
              "Export " +
              exported.length +
              (picked.length ? " selected" : " matching") +
              (exported.length === 1 ? " row as CSV" : " rows as CSV")
            }
            onClick={() =>
              saveRows(
                csvFilename,
                columns.map((c) => c.label),
                exported.map((entry) => entry.cells),
              )
            }
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M8 1v9m-4-4 4 4 4-4M2 10v4h12v-4" />
            </svg>
            CSV ({exported.length})
          </button>
        )}
      </div>
      {picked.length > 0 && (
        <div className="ndd-dt-selection">
          <span role="status">
            {picked.length} selected{hidden ? " · " + hidden + " filtered out" : ""}
          </span>
          {pickedMatches < matches.length && (
            <button type="button" onClick={() => mark(matches, true)}>
              {matches.length === 1
                ? "Select 1 match"
                : "Select all " + matches.length + " matches"}
            </button>
          )}
          <button type="button" onClick={clear}>
            Clear selection
          </button>
          {selectionActions?.(
            picked.map((entry) => entry.row),
            clear,
          )}
        </div>
      )}
      <div className="ndd-dt-shell">
        <div className="ndd-dt-mobile">
          {selectable && <label>{pageBox}This page</label>}
          <select
            aria-label="Sort rows"
            value={sortIndex < 0 ? "" : String(2 * sortIndex + Number(sort?.desc))}
            onChange={(e) => {
              const raw = e.currentTarget.value
              order(
                raw
                  ? { id: columns[Math.floor(Number(raw) / 2)].id, desc: Number(raw) % 2 === 1 }
                  : undefined,
              )
            }}
          >
            <option value="">Sort by</option>
            {columns.map((c, i) => (
              <optgroup key={c.id} label={c.label}>
                <option value={2 * i}>{c.label} ↑</option>
                <option value={2 * i + 1}>{c.label} ↓</option>
              </optgroup>
            ))}
          </select>
        </div>
        <table aria-label={label}>
          <thead>
            <tr>
              {selectable && (
                <th scope="col" className="ndd-dt-check">
                  {pageBox}
                </th>
              )}
              {columns.map((c, i) => (
                <th
                  key={c.id}
                  scope="col"
                  data-end={c.align === "end"}
                  aria-sort={
                    i === sortIndex ? (sort?.desc ? "descending" : "ascending") : undefined
                  }
                >
                  <button
                    type="button"
                    onClick={() =>
                      order(
                        i !== sortIndex
                          ? { id: c.id, desc: false }
                          : sort?.desc
                            ? undefined
                            : { id: c.id, desc: true },
                      )
                    }
                  >
                    {c.label}
                    <svg
                      aria-hidden="true"
                      width="12"
                      height="14"
                      viewBox="0 0 12 14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path
                        d={
                          i !== sortIndex
                            ? "M3 5l3-3 3 3M3 9l3 3 3-3"
                            : sort?.desc
                              ? "M6 2v10m-4-4 4 4 4-4"
                              : "M6 12V2M2 6l4-4 4 4"
                        }
                      />
                    </svg>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((entry, index) => (
              <tr key={entry.id} data-selected={ids.has(entry.id)}>
                {selectable && (
                  <td className="ndd-dt-check">
                    <input
                      type="checkbox"
                      aria-label={"Select " + entry.cells[0]}
                      checked={ids.has(entry.id)}
                      onChange={(e) =>
                        toggle(
                          offset + index,
                          e.currentTarget.checked,
                          (e.nativeEvent as MouseEvent).shiftKey,
                        )
                      }
                    />
                  </td>
                )}
                {columns.map((c, i) => (
                  <td key={c.id} data-first={i === 0} data-end={c.align === "end"}>
                    {i > 0 && <span className="ndd-dt-key">{c.label}</span>}
                    {c.render ? c.render(entry.row) : entry.cells[i]}
                  </td>
                ))}
              </tr>
            ))}
            {!visible.length && (
              <tr>
                <td className="ndd-dt-empty" colSpan={columns.length + Number(selectable)}>
                  {term || filter ? (
                    <>
                      No matches
                      <button type="button" onClick={clearFilters}>
                        Clear filters
                      </button>
                    </>
                  ) : (
                    "No records yet"
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="ndd-dt-pager">
        <span aria-live="polite">
          {matches.length ? offset + 1 : 0}–{offset + visible.length} of {matches.length}
        </span>
        <div className="ndd-dt-pages">
          <button
            type="button"
            aria-label="Previous page"
            disabled={!current}
            onClick={() => setPage(current - 1)}
          >
            <svg
              aria-hidden="true"
              width="15"
              height="15"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M10 3 5 8l5 5" />
            </svg>
          </button>
          <span>
            Page {current + 1} of {pages}
          </span>
          <button
            type="button"
            aria-label="Next page"
            disabled={current >= pages - 1}
            onClick={() => setPage(current + 1)}
          >
            <svg
              aria-hidden="true"
              width="15"
              height="15"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="m6 3 5 5-5 5" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  )
}
