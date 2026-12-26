"use client"
import { useState } from "react"
import { DetentSlider } from "../../registry/ui/detent-slider"

export default function Example() {
  const [focus, set] = useState(55)
  return (
    <div style={{ width: "min(85%, 330px)" }}>
      <DetentSlider
        value={focus}
        label="Focal length"
        min={20}
        max={105}
        unit="mm"
        onChange={set}
      />
    </div>
  )
}
