"use client"
import { useState } from "react"
import { LatchButton } from "../../registry/ui/latch-button"

export default function Example() {
  const [on, toggle] = useState(true)
  return (
    <LatchButton engaged={on} onClick={() => toggle(!on)}>
      Overdrive
    </LatchButton>
  )
}
