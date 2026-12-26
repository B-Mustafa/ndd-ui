"use client"
import { useId, useState } from "react"
import { ZipButton } from "../../registry/ui/zip-button"

export default function Example() {
  const id = useId()
  const [open, set] = useState(false)
  return (
    <div style={{ position: "relative", display: "grid", justifyItems: "center" }}>
      <ZipButton open={open} aria-controls={id} onClick={() => set(!open)} />
      <div
        id={id}
        hidden={!open}
        style={{
          position: "absolute",
          top: "calc(100% + 14px)",
          fontSize: 14,
          color: "#182952",
          fontWeight: 600,
        }}
      >
        <a
          href="data:text/plain;charset=utf-8,NDD%20UI%20%2F%20Cobalt%20%232149bb%20%2F%20Mist%20%23e5eeff"
          download="palette.txt"
          style={{ color: "inherit", textDecoration: "underline", textUnderlineOffset: 4 }}
        >
          ↓ Download palette.txt
        </a>
      </div>
    </div>
  )
}
