"use client"

import { useState } from "react"
import { RelayButton } from "../../registry/ui/relay-button"

export default function Example() {
  const [slide, setSlide] = useState(1)
  return (
    <RelayButton
      step={slide}
      aria-label={`Next slide, currently ${slide} of 5`}
      onClick={() => setSlide((n) => (n % 5) + 1)}
    >
      Next slide
    </RelayButton>
  )
}
