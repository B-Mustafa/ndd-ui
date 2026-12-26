"use client"

import { useState } from "react"
import { MultiSelect, type MultiSelectOption } from "../../registry/ui/multi-select"

const labels = [
  { value: "bug", label: "Bug", color: "#e65454" },
  { value: "mobile", label: "Mobile", color: "#3986ea" },
  { value: "api", label: "API", color: "#9372df" },
  { value: "accessibility", label: "Accessibility", color: "#139f7b" },
  { value: "performance", label: "Performance", color: "#ff9317" },
  { value: "docs", label: "Documentation", color: "#8a8d95" },
  { value: "design", label: "Design", color: "#e767ad" },
]

const issues = [
  { id: 284, title: "Fix sticky navigation on iOS", tags: ["mobile", "bug"] },
  { id: 282, title: "Restore focus after closing dialogs", tags: ["bug", "accessibility"] },
  { id: 281, title: "Document rate limits", tags: ["docs", "api"] },
  { id: 279, title: "Resize product images", tags: ["mobile", "performance"] },
  { id: 273, title: "Add a compact table layout", tags: ["design"] },
]

export default function Example() {
  const [selected, setSelected] = useState<MultiSelectOption[]>(labels.slice(0, 2))
  const visible = issues.filter(
    (item) => !selected.length || selected.some((option) => item.tags.includes(option.value)),
  )
  return (
    <div
      style={{
        width: "100%",
        maxWidth: 426,
        minWidth: 0,
        color: "var(--ndd-fg,#202124)",
        fontFamily: "var(--ndd-font,system-ui)",
        textAlign: "left",
      }}
    >
      <MultiSelect
        label="Issue labels"
        name="labels"
        options={labels}
        value={selected}
        onChange={setSelected}
        maxSelected={4}
      />
      <div style={{ height: 164, marginTop: 16, overflowY: "auto", scrollbarWidth: "thin" }}>
        <div
          role="status"
          style={{ fontSize: 12, color: "var(--ndd-muted,#62656b)", marginBottom: 6 }}
        >
          {visible.length} {visible.length === 1 ? "issue" : "issues"}
        </div>
        {visible.map((issue) => (
          <div
            key={issue.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              minHeight: 44,
              borderTop: "1px solid var(--ndd-line,#dadce0)",
              fontSize: 13,
            }}
          >
            <span
              style={{ fontFamily: "monospace", fontSize: 12, color: "var(--ndd-muted,#62656b)" }}
            >
              #{issue.id}
            </span>
            <span style={{ flex: 1 }}>{issue.title}</span>
            {labels
              .filter((label) => issue.tags.includes(label.value))
              .map((label) => (
                <span
                  key={label.value}
                  title={label.label}
                  role="img"
                  aria-label={label.label}
                  style={{ width: 8, height: 8, borderRadius: "50%", background: label.color }}
                />
              ))}
          </div>
        ))}
      </div>
    </div>
  )
}
