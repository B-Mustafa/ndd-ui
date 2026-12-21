# Component examples

Adjust import paths to match your project. These examples use client components so they also work in the Next.js App Router.

## Silk Field

```tsx
"use client"

import { useState } from "react"
import { SilkField } from "@/components/ui/silk-field"

export function HeaderArtwork() {
  const [paused, setPaused] = useState(false)
  return (
    <div style={{ background: "#090909", color: "#fff", padding: 16 }}>
      <SilkField paused={paused} color="#ff8618" style={{ height: 360 }} />
      <button type="button" onClick={() => setPaused((value) => !value)}>
        {paused ? "Resume animation" : "Pause animation"}
      </button>
    </div>
  )
}
```

| Prop | Default | Behavior |
| --- | --- | --- |
| `color` | `"#ff8618"` | CSS color or custom property such as `var(--accent)` |
| `density` | `48` | Number of strands, clamped to 8–96 |
| `speed` | `0.8` | Multiplier from 0–3, with zero holding the current frame |
| `paused` | `false` | Stops movement without resetting the phase |
| `style`, `className` | Unset | Styles the canvas, which defaults to a 16∶9 aspect ratio |

The canvas is transparent. Use a dark background for the brightest highlights. Keep meaningful content in ordinary HTML outside the decorative canvas. The animation pauses when the canvas leaves the viewport or the document is hidden. System reduced motion takes priority over the playback controls.

## Glow Button

```tsx
"use client"

import { GlowButton } from "@/components/ui/glow-button"

export function SaveAction({ onSave, busy }: { onSave: () => void; busy: boolean }) {
  return (
    <GlowButton glowColor="#a78bfa" onClick={onSave} disabled={busy}>
      {busy ? "Saving…" : "Save changes"}
    </GlowButton>
  )
}
```

`glowColor` sets the highlight and defaults to `#ff8518`. The component forwards the button ref and native attributes. It defaults to `type="button"`. Set `type="submit"` for a submit action. The highlight stays still when the system requests reduced motion.

## Section Menu

```tsx
import { SectionMenu } from "@/components/ui/section-menu"

export function LibraryNavigation() {
  return (
    <nav aria-label="Library">
      <SectionMenu
        label="Components"
        align="start"
        currentHref="/components/silk-field"
        items={[
          { label: "Silk Field", href: "/components/silk-field", description: "Backgrounds" },
          { label: "Glow Button", href: "/components/glow-button", description: "Buttons" },
        ]}
      />
    </nav>
  )
}
```

Use a unique `href` for each link. Supply `currentHref` to mark the current page. Set `align` to `"start"` or `"end"`. The panel inherits the CSS variables `--ndd-menu-bg` and `--ndd-menu-fg`.

| Key | Action |
| --- | --- |
| Enter or Space on the trigger | Toggle the list |
| Down or Up on the closed trigger | Open and focus the first or last link |
| Up, Down, Home, End | Move through links |
| Tab or Shift+Tab | Follow the document’s focus order |
| Escape | Close and return to the trigger |

Use real link destinations. The menu closes when focus leaves, a link is chosen or the user presses outside the menu.

## Dot Terrain

```tsx
import { DotTerrain } from "@/components/ui/dot-terrain"

export function HeroArt() {
  return <DotTerrain color="#ff8618" density={48} speed={0.6} variant="edges" />
}
```

The default `full` variant fills the canvas. Use `variant="edges"` to frame a central heading, and `light` for a lighter background. Density sets the column spacing in the full variant. Speed runs from 0 to 3. Use `paused` to freeze the current frame. The canvas is decorative and honors reduced motion.

## Orbit

```tsx
import { Orbit } from "@/components/ui/orbit"

export function Illustration() {
  return <Orbit color="#b5d7ff" density={36} speed={0.5} />
}
```

Use a dark surface behind the transparent canvas. Density controls the number of rings from 8 to 96. Set `paused` or use a speed of 0 for a static illustration. Motion stops offscreen and when reduced motion is enabled.

## Light Trails

```tsx
import { LightTrails } from "@/components/ui/light-trails"

export function Streaks() {
  return <LightTrails color="#d4b6fa" speed={1} density={32} />
}
```

Each density step adds a pair of trails. Use a lower density for small areas. Set `paused` to stop the animation and keep meaningful text outside the decorative canvas. Reduced motion is automatic.

## Flip Card

```tsx
import { FlipCard } from "@/components/ui/flip-card"

export function StudioPass() {
  return <FlipCard front="Studio Pass" back="Member 0128" label="Flip studio pass" />
}
```

The card uses a native button. Activate it with a click, tap, Enter or Space. Use non-interactive content for `front` and `back`. The hidden face is excluded from assistive technology. Use `onFlip` to read the new state. Reduced motion changes the face without a transition.
