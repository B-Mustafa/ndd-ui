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

import { useEffect, useId, useRef, useState, type CSSProperties } from "react"

export type MultiSelectOption = {
  value: string
  label: string
  description?: string
  color?: string
  disabled?: boolean
}
export interface MultiSelectProps {
  label: string
  /** Selected objects keep their labels when remote results change. */
  value: readonly MultiSelectOption[]
  onChange: (selected: MultiSelectOption[]) => void
  /** Local options with unique values. Ignored when loadOptions is set. */
  options?: readonly MultiSelectOption[]
  /** Query your API using the supplied cancellation signal. */
  loadOptions?: (query: string, signal: AbortSignal) => Promise<readonly MultiSelectOption[]>
  debounceMs?: number
  /** Bounds the rendered list, even when searching thousands of items. */
  maxResults?: number
  maxSelected?: number
  /** Submits one field per selected value. */
  name?: string
  placeholder?: string
  disabled?: boolean
  className?: string
  style?: CSSProperties
}
const css = `
.ndd-multi{--paper:var(--ndd-surface,#fff);--ink:var(--ndd-fg,#202124);--edge:var(--ndd-line,#dadce0);--muted:var(--ndd-muted,#62656b);--accent:var(--ndd-accent,#ff761c);--light:color-mix(in srgb,var(--ink) 6%,var(--paper));position:relative;width:100%;min-width:0;color:var(--ink);font:500 14px/1.4 var(--ndd-font,system-ui,sans-serif);letter-spacing:-.018em;text-align:left}
.ndd-multi *{box-sizing:border-box}
.ndd-multi button{display:inline-flex;align-items:center;justify-content:center;padding:0;cursor:pointer;background:none;border:0;color:inherit;font:inherit}
.ndd-multi button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.ndd-multi button:disabled{cursor:default}
.ndd-multi label{display:flex;justify-content:space-between;align-items:baseline;gap:.7em;font-weight:600;margin-bottom:.65em}
.ndd-multi small,.ndd-multi-status{font-size:12px;color:var(--muted);font-weight:450;font-variant-numeric:tabular-nums}
.ndd-multi-box{border:1px solid var(--edge);border-radius:var(--ndd-radius,10px);background:var(--paper);display:flex;align-items:center;padding:6px;gap:5px;box-shadow:0 1px 2px #0001;cursor:text}
.ndd-multi-box:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 16%,transparent)}
.ndd-multi-box:has(input:disabled){opacity:.65;cursor:default}
.ndd-multi-tags{display:flex;align-items:center;flex-wrap:wrap;gap:5px;min-width:0;flex:1}
.ndd-multi-tags input{color:inherit;flex:1 1 6em;width:6em;min-width:0;font:inherit;padding:0 5px;background:none;outline:none;border:0;height:30px}
.ndd-multi-tags input::placeholder{color:var(--muted)}
.ndd-multi-tag{display:flex;align-items:center;gap:6px;max-width:100%;font-size:13px;min-height:29px;padding:2px 3px 2px 9px;border-radius:6px;box-shadow:inset 0 0 0 1px var(--edge);background:var(--light)}
.ndd-multi-tag span{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.ndd-multi i{width:9px;height:9px;border-radius:50%;flex-shrink:0}
.ndd-multi-tag button,.ndd-multi .ndd-multi-expand{width:24px;height:24px;border-radius:5px;flex:none;color:var(--muted)}
.ndd-multi button:enabled:hover{background:color-mix(in srgb,var(--ink) 10%,transparent);color:var(--ink)}
.ndd-multi-menu{position:absolute;inset:auto 0 auto;top:calc(100% + 6px);z-index:10;overflow:hidden;background:var(--paper);border:1px solid var(--edge);border-radius:var(--ndd-radius,10px);box-shadow:0 9px 25px -5px #0002,0 2px 6px #0001}
.ndd-multi [role=listbox]{padding:4px;max-height:min(240px,40vh);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scroll-padding:4px}
.ndd-multi [role=listbox]:empty{padding:0}
.ndd-multi [role=option]{display:flex;align-items:center;gap:9px;border-radius:6px;padding:9px 10px;cursor:pointer;overflow-wrap:anywhere}
.ndd-multi [role=option]>span{flex:1;min-width:0}
.ndd-multi [role=option] small{display:block}
.ndd-multi [role=option][aria-disabled=true]{opacity:.52;cursor:default}
.ndd-multi [role=option][data-active=true]{background:var(--light)}
.ndd-multi-status{padding:9px 13px;display:flex;align-items:center;justify-content:space-between;gap:8px}
.ndd-multi-status:not(:first-child){border-top:1px solid var(--edge)}
.ndd-multi-status button{padding:3px 8px;border:1px solid var(--edge);border-radius:6px}
@media (prefers-reduced-motion:no-preference){
.ndd-multi-menu,.ndd-multi-tag{animation:ndd-reveal-item .15s ease-out}
@keyframes ndd-reveal-item{from{opacity:0;transform:translateY(-3px)}}
}
`

export function MultiSelect({
  label,
  value,
  onChange,
  options = [],
  loadOptions,
  debounceMs = 230,
  maxResults = 50,
  maxSelected = Infinity,
  name,
  placeholder = "Search…",
  disabled = false,
  className = "",
  style,
}: MultiSelectProps) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [query, search] = useState("")
  const [highlight, highlightAt] = useState(-1)
  const [attempt, retry] = useState(0)
  const [result, setResult] = useState<{ items: readonly MultiSelectOption[]; error?: boolean }>()
  const expanded = open && !disabled
  const loading = !!loadOptions && !result
  const limit = value.length >= maxSelected
  const selected = new Set(value.map((o) => o.value))
  const term = query.trim().toLowerCase()
  const matches = loadOptions
    ? (result?.items ?? [])
    : term
      ? options.filter((o) => (o.label + " " + (o.description ?? "")).toLowerCase().includes(term))
      : options
  const rows = matches.slice(0, Math.max(1, Math.floor(maxResults)))
  const blocked = (o: MultiSelectOption) => !!o.disabled || (limit && !selected.has(o.value))
  const active =
    rows[highlight] && !blocked(rows[highlight]) ? highlight : rows.findIndex((o) => !blocked(o))
  const optionId = (i: number) => id + "-option-" + i
  useEffect(() => {
    if (disabled) {
      setOpen(false)
      search("")
      highlightAt(-1)
    }
  }, [disabled])
  useEffect(() => {
    setResult(undefined)
    if (!expanded || !loadOptions) return
    const request = new AbortController()
    const timer = setTimeout(
      async () => {
        try {
          const items = await loadOptions(query.trim(), request.signal)
          if (!request.signal.aborted) setResult({ items })
        } catch {
          if (!request.signal.aborted) setResult({ items: [], error: true })
        }
      },
      Math.max(0, debounceMs),
    )
    return () => {
      clearTimeout(timer)
      request.abort()
    }
  }, [expanded, loadOptions, query, debounceMs, attempt])
  useEffect(() => {
    if (expanded && active >= 0) {
      const viewport = list.current
      const item = viewport?.children[active] as HTMLElement | undefined
      if (viewport && item) {
        const offset = item.getBoundingClientRect().top - viewport.getBoundingClientRect().top
        if (offset < 0) viewport.scrollTop += offset - 4
        else if (offset + item.offsetHeight > viewport.clientHeight)
          viewport.scrollTop += offset + item.offsetHeight - viewport.clientHeight + 4
      }
    }
  }, [active, expanded, query])
  function close() {
    setOpen(false)
    search("")
    highlightAt(-1)
  }
  function choose(option: MultiSelectOption) {
    if (disabled || blocked(option)) return
    if (selected.has(option.value)) onChange(value.filter((o) => o.value !== option.value))
    else onChange([...value, option])
    if (query) {
      search("")
      highlightAt(-1)
    }
    input.current?.focus({ preventScroll: true })
  }
  function move(direction: number) {
    const start = !expanded || active < 0 ? (direction > 0 ? -1 : rows.length) : active
    setOpen(true)
    for (let i = 1; i <= rows.length; i++) {
      const next = (start + i * direction + rows.length) % rows.length
      if (!blocked(rows[next])) {
        highlightAt(next)
        return
      }
    }
  }
  const status = loading
    ? "Searching…"
    : result?.error
      ? "Couldn’t load results."
      : !rows.length
        ? "No matches"
        : limit
          ? "Selection limit reached"
          : matches.length > rows.length
            ? "Showing " + rows.length + " of " + matches.length + ". Refine your search."
            : ""
  return (
    <div
      className={"ndd-multi " + className}
      style={style}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close()
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && expanded && !e.nativeEvent.isComposing) {
          e.preventDefault()
          close()
          input.current?.focus()
        }
      }}
    >
      <style>{css}</style>
      <label id={id + "-label"} htmlFor={id}>
        <span>{label}</span>
        <small aria-live="polite">
          {value.length}
          {Number.isFinite(maxSelected) ? " / " + maxSelected : ""} selected
        </small>
      </label>
      {name &&
        value.map((o) => (
          <input type="hidden" key={o.value} name={name} value={o.value} disabled={disabled} />
        ))}
      <div
        className="ndd-multi-box"
        onClick={(e) => {
          if (!disabled && !(e.target as Element).closest("button")) {
            input.current?.focus()
            setOpen(true)
          }
        }}
      >
        <div className="ndd-multi-tags">
          {value.map((o) => (
            <span key={o.value} className="ndd-multi-tag">
              {o.color && <i style={{ background: o.color }} />}
              <span>{o.label}</span>
              <button
                type="button"
                disabled={disabled || o.disabled}
                aria-label={"Remove " + o.label}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(o)}
              >
                <svg
                  aria-hidden="true"
                  width="13"
                  height="13"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                >
                  <path d="M4 4l8 8m0-8-8 8" />
                </svg>
              </button>
            </span>
          ))}
          <input
            ref={input}
            id={id}
            aria-label={label}
            role="combobox"
            type="text"
            disabled={disabled}
            placeholder={placeholder}
            value={query}
            autoComplete="off"
            aria-autocomplete="list"
            aria-haspopup="listbox"
            aria-expanded={expanded}
            aria-controls={expanded ? id + "-list" : undefined}
            aria-activedescendant={expanded && active >= 0 ? optionId(active) : undefined}
            onChange={(e) => {
              search(e.currentTarget.value)
              setOpen(true)
              highlightAt(-1)
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault()
                move(e.key === "ArrowDown" ? 1 : -1)
              } else if (e.key === "Enter" && expanded) {
                e.preventDefault()
                if (result?.error) retry((n) => n + 1)
                else if (active >= 0) choose(rows[active])
              } else if (e.key === "Backspace" && !query && !e.repeat) {
                const last = value[value.length - 1]
                if (last && !last.disabled) {
                  e.preventDefault()
                  choose(last)
                }
              }
            }}
          />
        </div>
        <button
          type="button"
          aria-label={expanded ? "Close choices" : "Show choices"}
          className="ndd-multi-expand"
          disabled={disabled}
          tabIndex={-1}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            input.current?.focus()
            if (expanded) close()
            else setOpen(true)
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path d={expanded ? "M3 10l5-5 5 5" : "M3 6l5 5 5-5"} />
          </svg>
        </button>
      </div>
      {expanded && (
        <div className="ndd-multi-menu" onMouseDown={(e) => e.preventDefault()}>
          <div
            role="listbox"
            id={id + "-list"}
            aria-labelledby={id + "-label"}
            ref={list}
            aria-multiselectable="true"
            aria-busy={loading}
          >
            {rows.map((o, i) => (
              <div
                key={o.value}
                id={optionId(i)}
                role="option"
                aria-disabled={blocked(o)}
                aria-selected={selected.has(o.value)}
                data-active={active === i}
                onPointerMove={(e) => {
                  if (e.pointerType === "mouse" && !blocked(o)) highlightAt(i)
                }}
                onClick={() => choose(o)}
              >
                {o.color && <i style={{ background: o.color }} />}
                <span>
                  {o.label}
                  {o.description && <small>{o.description}</small>}
                </span>
                {selected.has(o.value) && (
                  <svg
                    aria-hidden="true"
                    width="17"
                    height="17"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  >
                    <path d="M2 8l4 4 8-8" />
                  </svg>
                )}
              </div>
            ))}
          </div>
          {status && (
            <div className="ndd-multi-status" role="status">
              {status}
              {result?.error && (
                <button
                  type="button"
                  onClick={() => {
                    input.current?.focus()
                    retry((n) => n + 1)
                  }}
                >
                  Retry
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
