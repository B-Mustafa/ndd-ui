"use client"

import { useState } from "react"
import { GlowButton } from "../../registry/ui/glow-button"

export default function Example() {
  const [count, update] = useState(0)
  return (
    <GlowButton
      onClick={() => update(count + 1)}
      style={{ fontSize: 18, borderColor: "#ff8b42a8" }}
    >
      {count ? "Clicked " + count + "×" : "Hover here"}
    </GlowButton>
  )
}
