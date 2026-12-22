"use client"

import { useState } from "react"
import { RibbonButton } from "../../registry/ui/ribbon-button"

export default function Example() {
  const [saved, setSaved] = useState(false)
  return (
    <RibbonButton saved={saved} aria-label="Bookmark" onClick={() => setSaved((value) => !value)}>
      <span style={{ display: "inline-grid", textAlign: "start" }}>
        <span style={{ gridArea: "1/1", visibility: "hidden" }} aria-hidden="true">
          Bookmarked
        </span>
        <span style={{ gridArea: "1/1" }}>{saved ? "Bookmarked" : "Bookmark"}</span>
      </span>
    </RibbonButton>
  )
}
