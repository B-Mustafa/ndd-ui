"use client"
import { useState } from "react"
import { Stepper } from "../../registry/ui/stepper"

export default function Example() {
  const [copies, setCopies] = useState(2)
  return (
    <div style={{ display: "grid", gap: 16, justifyItems: "center" }}>
      <strong>Print quantity</strong>
      <Stepper label="copies" min={1} max={10} value={copies} onChange={setCopies} />
      <span>
        {copies} {copies === 1 ? "print" : "prints"} · ${copies * 24}
      </span>
    </div>
  )
}
