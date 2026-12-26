"use client"
import { useState } from "react"
import { IrisButton } from "../../registry/ui/iris-button"

export default function Example() {
  const [revealed, set] = useState(false)
  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 20 }}>
      <span
        aria-live="polite"
        style={{ font: "bold 20px monospace", letterSpacing: ".12em", color: "#292920" }}
      >
        {revealed ? "842 106" : "••• •••"}
      </span>
      <IrisButton
        revealed={revealed}
        aria-label="Show code"
        onClick={() => set(!revealed)}
        style={{ minWidth: "10em" }}
      >
        {revealed ? "Hide code" : "Show code"}
      </IrisButton>
    </div>
  )
}
