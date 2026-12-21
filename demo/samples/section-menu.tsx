"use client"

import { SectionMenu } from "../../registry/ui/section-menu"

export default function Example() {
  return (
    <SectionMenu
      label="Browse components"
      items={[
        { label: "Silk Field", href: "https://ndd-ui.vercel.app/components/silk-field" },
        { label: "Dot Terrain", href: "https://ndd-ui.vercel.app/components/dot-terrain" },
        { label: "Orbit", href: "https://ndd-ui.vercel.app/components/orbit" },
      ]}
    />
  )
}
