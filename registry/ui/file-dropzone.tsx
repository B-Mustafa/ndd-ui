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

import { useId, useRef, useState, type CSSProperties } from "react"

export type FileRejection = {
  file: File
  reason: "type" | "size" | "total" | "count" | "duplicate"
  message: string
}

export interface FileDropzoneProps {
  label: string
  files: readonly File[]
  onFilesChange: (files: File[]) => void
  /** Comma-separated extensions or MIME types, as on a native file input. */
  accept?: string
  maxFiles?: number
  /** Per-file limit in bytes. */
  maxSize?: number
  /** Combined limit in bytes across all batches. */
  maxTotalSize?: number
  onReject?: (errors: FileRejection[]) => void
  /** Pass actual progress from your transport, in percent. Omit for local selection. */
  progress?: (file: File) => number | undefined
  disabled?: boolean
  className?: string
  style?: CSSProperties
}

function bytes(size: number) {
  if (size < 1000) return size + " B"
  const index = Math.min(3, Math.floor(Math.log10(size) / 3))
  return Number((size / 1000 ** index).toFixed(2)) + " " + ["B", "KB", "MB", "GB"][index]
}
function matches(file: File, pattern: string) {
  const type = file.type.toLowerCase()
  if (pattern === "*/*") return true
  if (pattern.startsWith(".")) return file.name.toLowerCase().endsWith(pattern)
  if (pattern.endsWith("/*")) return type.startsWith(pattern.slice(0, -1))
  return pattern === type
}
function key(file: File) {
  return JSON.stringify([file.name, file.size, file.lastModified])
}

const css = `
.ndd-drop{--ink:var(--ndd-fg,#202124);--paper:var(--ndd-surface,#fff);--edge:var(--ndd-line,#dbdcde);--muted:var(--ndd-muted,#62656b);--accent:var(--ndd-accent,#ff761c);color:var(--ink);font:500 14px/1.4 var(--ndd-font,system-ui,sans-serif);letter-spacing:-.02em;width:100%;min-width:0;text-align:left}
.ndd-drop *{box-sizing:border-box}
.ndd-drop button{font:inherit;letter-spacing:inherit;color:inherit;cursor:pointer;background:none;padding:0;border:0}
.ndd-drop button:disabled{opacity:.55;cursor:default}
.ndd-drop button:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.ndd-drop-heading,.ndd-drop-row,.ndd-drop-foot{display:flex;align-items:center;justify-content:space-between;gap:.7em}
.ndd-drop-heading{margin-bottom:.72em;font-weight:600}
.ndd-drop small,.ndd-drop-foot{font:450 12px/1.5 var(--ndd-font,system-ui,sans-serif);color:var(--muted);letter-spacing:-.01em;font-variant-numeric:tabular-nums}
.ndd-drop .ndd-drop-target{display:flex;flex-direction:column;width:100%;padding:1.4em .8em;justify-content:center;align-items:center;gap:.25em;background:var(--paper);border:1.5px dashed color-mix(in srgb,var(--ink) 22%,var(--edge));border-radius:var(--ndd-radius,11px);text-align:center}
.ndd-drop-target u{text-underline-offset:3px;font-weight:620}
.ndd-drop-target svg{width:68px;height:auto;margin:0 auto .48em;display:block;overflow:visible}
.ndd-drop-target g{transform-origin:50% 92%}
.ndd-drop-target g:first-child{transform:rotate(-12deg)}
.ndd-drop-target g:nth-child(2){transform:rotate(12deg)}
.ndd-drop-target:is(:enabled:hover,[data-over=true]){border-color:var(--accent);background:color-mix(in srgb,var(--accent) 6%,var(--paper))}
.ndd-drop-target[data-over=true]{border-style:solid}
.ndd-drop-foot{margin-top:.72em;flex-wrap:wrap;gap:4px 12px}
.ndd-drop-row{padding:.8em 0;border-bottom:1px solid var(--edge)}
.ndd-drop-row>div{flex:1;min-width:0}
.ndd-drop-row strong{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:510}
.ndd-drop-row button{display:grid;place-items:center;flex:none;width:32px;height:32px;border-radius:6px}
.ndd-drop-row button:enabled:hover{background:color-mix(in srgb,var(--ink) 9%,transparent)}
.ndd-drop progress{width:100%;display:block;height:5px;margin:.35em 0;accent-color:var(--accent)}
.ndd-drop [role=alert]:not(:empty){margin-top:.7em;overflow-wrap:anywhere;max-height:9em;overflow:auto;border-left:3px solid #e35433;padding-left:.75em;font-size:13px}
@media(prefers-reduced-motion:no-preference){
.ndd-drop-target,.ndd-drop-target g{transition:transform .28s cubic-bezier(.2,.7,.25,1.3),background-color .18s,border-color .18s}
.ndd-drop-target:is(:enabled:hover,[data-over=true]) g:first-child{transform:rotate(-27deg)}
.ndd-drop-target:is(:enabled:hover,[data-over=true]) g:nth-child(2){transform:rotate(27deg)}
.ndd-drop-target:is(:enabled:hover,[data-over=true]) g:nth-child(3){transform:translateY(-5px)}
}
`

export function FileDropzone({
  label,
  files,
  onFilesChange,
  accept = "",
  maxFiles = Infinity,
  maxSize = Infinity,
  maxTotalSize = Infinity,
  onReject,
  progress,
  disabled = false,
  className = "",
  style,
}: FileDropzoneProps) {
  const id = useId()
  const field = useRef<HTMLInputElement>(null)
  const browse = useRef<HTMLButtonElement>(null)
  const depth = useRef(0)
  const [over, drag] = useState(false)
  const [errors, report] = useState<FileRejection[]>([])
  const types = accept
    .toLowerCase()
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean)
  const total = files.reduce((sum, file) => sum + file.size, 0)
  const count = files.length + (Number.isFinite(maxFiles) ? " / " + maxFiles : "")
  const limits = [
    types.map((x) => (x.startsWith(".") ? x.slice(1).toUpperCase() : x)).join(", "),
    Number.isFinite(maxSize) ? bytes(maxSize) + " per file" : "",
  ]
    .filter(Boolean)
    .join(" · ")
  function add(batch: FileList) {
    if (disabled || !batch.length) return
    const next = [...files],
      seen = new Set(files.map(key))
    const rejected: FileRejection[] = []
    let used = total
    for (const file of Array.from(batch)) {
      const reject = (reason: FileRejection["reason"], message: string) =>
        rejected.push({ file, reason, message })
      if (types.length && !types.some((t) => matches(file, t)))
        reject("type", "Unsupported file type.")
      else if (file.size > maxSize) reject("size", "Exceeds " + bytes(maxSize) + " per file.")
      else if (seen.has(key(file))) reject("duplicate", "Already added.")
      else if (next.length >= maxFiles) reject("count", "Limit of " + maxFiles + " reached.")
      else if (used + file.size > maxTotalSize)
        reject("total", "Would exceed " + bytes(maxTotalSize) + " in total.")
      else {
        next.push(file)
        used += file.size
        seen.add(key(file))
      }
    }
    report(rejected)
    if (next.length !== files.length) onFilesChange(next)
    if (rejected.length) onReject?.(rejected)
  }
  function resetDrag() {
    depth.current = 0
    drag(false)
  }
  return (
    <div
      className={"ndd-drop " + className}
      style={style}
      role="group"
      aria-labelledby={id}
      onDragEnter={(e) => {
        if (e.dataTransfer.types.includes("Files")) {
          e.preventDefault()
          depth.current++
          if (!disabled) drag(true)
        }
      }}
      onDragLeave={() => {
        if (--depth.current <= 0) resetDrag()
      }}
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = disabled ? "none" : "copy"
      }}
      onDrop={(e) => {
        e.preventDefault()
        resetDrag()
        add(e.dataTransfer.files)
      }}
      onPaste={(e) => {
        if (!disabled && e.clipboardData.files.length) {
          e.preventDefault()
          add(e.clipboardData.files)
        }
      }}
    >
      <style>{css}</style>
      <div className="ndd-drop-heading">
        <span id={id}>{label}</span>
        <small aria-live="polite">
          {count}{" "}
          {maxFiles === 1 || (!Number.isFinite(maxFiles) && files.length === 1) ? "file" : "files"}
        </small>
      </div>
      <input
        hidden
        ref={field}
        type="file"
        disabled={disabled}
        multiple={maxFiles !== 1}
        accept={accept || undefined}
        onChange={(e) => {
          if (e.currentTarget.files) add(e.currentTarget.files)
          e.currentTarget.value = ""
        }}
      />
      <button
        ref={browse}
        type="button"
        className="ndd-drop-target"
        data-over={over && !disabled}
        disabled={disabled}
        aria-label={"Browse files for " + label}
        aria-describedby={id + "-hint " + id + "-total"}
        onClick={() => field.current?.click()}
      >
        <svg
          viewBox="0 0 72 54"
          aria-hidden="true"
          fill="var(--paper)"
          stroke="var(--edge)"
          strokeWidth="1.25"
        >
          <g>
            <rect x="14" y="10" width="34" height="40" rx="4" />
            <path d="M20 18h17m-17 6h12" stroke="var(--muted)" />
          </g>
          <g>
            <rect x="24" y="10" width="34" height="40" rx="4" />
            <path d="M32 18h20m-17 6h17" stroke="var(--muted)" />
          </g>
          <g>
            <path
              d="M18 46V8q0-5 5-5h18l13 13v30q0 5-5 5H23q-5 0-5-5Z"
              fill="var(--accent)"
              stroke="none"
            />
            <path d="M41 3v9q0 4 4 4h9" stroke="none" fill="#fffa" />
            <path
              d="M36 39V23m-7 7 7-7 7 7"
              fill="none"
              stroke="var(--ndd-on-accent,#241b14)"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.5"
            />
          </g>
        </svg>
        <span>
          {over && !disabled ? (
            "Release to add files"
          ) : (
            <>
              Drop files here or <u>browse</u>
            </>
          )}
        </span>
        <small id={id + "-hint"}>{limits}</small>
      </button>
      <div className="ndd-drop-foot" id={id + "-total"}>
        <span>You can also paste files</span>
        <span>
          {bytes(total)}
          {Number.isFinite(maxTotalSize) ? " / " + bytes(maxTotalSize) : ""}
        </span>
      </div>
      <div role="alert">
        {errors.map(({ file, message }, index) => (
          <div key={index}>
            {file.name} · {message}
          </div>
        ))}
      </div>
      {files.map((file, index) => {
        const percent = progress?.(file)
        return (
          <div key={key(file)} className="ndd-drop-row">
            <svg
              aria-hidden="true"
              width="23"
              height="27"
              viewBox="0 0 24 28"
              stroke="currentColor"
              strokeWidth="1.4"
              fill="none"
            >
              <path d="M3 4q0-2 2-2h9l7 7v15q0 2-2 2H5q-2 0-2-2ZM14 2v7h7M7 15h10M7 19h6" />
            </svg>
            <div>
              <strong title={file.name}>{file.name}</strong>
              <small>{bytes(file.size)}</small>
              {percent !== undefined && Number.isFinite(percent) && (
                <progress
                  aria-label={file.name}
                  value={Math.min(100, Math.max(0, percent))}
                  max={100}
                />
              )}
            </div>
            <button
              type="button"
              disabled={disabled}
              aria-label={"Remove " + file.name}
              onClick={() => {
                report([])
                onFilesChange(files.filter((_, i) => i !== index))
                browse.current?.focus({ preventScroll: true })
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path
                  d="M4 4l8 8m0-8-8 8"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        )
      })}
    </div>
  )
}
