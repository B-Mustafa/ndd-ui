import { useEffect, useState, useMemo } from "react"

type Highlight = typeof import("./syntax").highlight

// Keep the grammar out of the preview bundle. The plain text remains usable offline.
export function Code({ text }: { text: string }) {
  const [highlight, enable] = useState<Highlight>()
  useEffect(() => {
    let active = true
    import("./syntax")
      .then(({ highlight }) => {
        if (active) enable(() => highlight)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])
  const content = useMemo(() => (highlight ? highlight(text) : text), [highlight, text])
  return (
    <pre tabIndex={0} aria-label="React code">
      <code>{content}</code>
    </pre>
  )
}
