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

export function SaveAction({ onSave = () => {}, busy = false } = {}) {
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

## Prism Fold

```tsx
import { PrismFold } from "@/components/ui/prism-fold"

export function HeroBackdrop() {
  return (
    <div style={{ background: "#08080b" }}>
      <PrismFold color="#ff8618" density={36} speed={0.6} />
    </div>
  )
}
```

Prism Fold draws a moving band of light through vertical facets on a transparent canvas. Use a dark surface to retain contrast. Place readable content outside this decorative layer.

| Prop | Default | Behavior |
| --- | --- | --- |
| `color` | `"#ff8618"` | CSS color for the tinted light |
| `density` | `48` | 8–96 facets, reduced automatically on portrait surfaces |
| `speed` | `0.8` | Motion rate from 0 to 3 |
| `paused` | `false` | Freeze the phase without resetting it |
| `style`, `className` | Unset | Size the canvas and set theme variables |

The animation stops offscreen, in hidden tabs and when reduced motion is enabled. Set `paused` from your own playback control for persistent animation.

## Compare Slider

```tsx
import { CompareSlider } from "@/components/ui/compare-slider"

export function ColorProof() {
  return (
    <CompareSlider
      label="Compare the original blue and the proposed orange"
      initialPosition={45}
      before={<div style={{ height: "100%", background: "#3458aa" }} />}
      after={<div style={{ height: "100%", background: "#ff8618" }} />}
    />
  )
}
```

Use `before` and `after` for two static layers of equal size. For photos, set both images to fill the frame with `width: "100%"`, `height: "100%"` and `objectFit: "cover"`. Give each image useful alt text. The range control covers the frame, so keep links and buttons outside.

Give the slider a descriptive `label`. The starting percentage of the first layer, `initialPosition`, defaults to 50. Drag, use the arrow keys or jump to an endpoint with Home and End. `onPositionChange` receives a percentage from 0 to 100. Pass `style` or `className` to size the frame.

## Motion Tabs

```tsx
import { MotionTabs } from "@/components/ui/motion-tabs"

export function Details() {
  return (
    <MotionTabs
      label="Order details"
      initialId="delivery"
      items={[
        { id: "delivery", label: "Delivery", content: "Ships in two business days." },
        { id: "returns", label: "Returns", content: "Return within 30 days." },
      ]}
    />
  )
}
```

Pass a descriptive `label` and an `items` array with stable, unique IDs. Use short labels. The first tab opens by default. `initialId` chooses a different starting tab. `onSelect` receives the ID when the selection changes. Panels stay mounted to preserve form state.

Use Left and Right to change tabs, Home and End to jump to the first and last tab, and Tab to enter the selected panel. The indicator moves only when motion is allowed. Set `--ndd-tabs-track`, `--ndd-tabs-pill`, `--ndd-tabs-text` and `--ndd-tabs-active` on a parent to match your theme.

## Contour Knot

```tsx
import { ContourKnot } from "@/components/ui/contour-knot"

export default function Mark() {
  return <ContourKnot color="#ff7916" ink="#080808" speed={0.62} density={48} />
}
```

The homepage artwork is a trefoil knot. Each ring is drawn in depth order on a transparent canvas. Choose `ink` to match the area behind the knot and `color` for the outlines. Use `density` from 8 to 96. The renderer limits the ring count on small screens.

Set `speed` from 0 to 3. Use `paused` for a playback control. The component honors reduced motion and stops when offscreen. This artwork is decorative. Add descriptive text separately if the image carries meaning.

## Stepper

```tsx
"use client"

import { useState } from "react"
import { Stepper } from "@/components/ui/stepper"

export default function Copies() {
  const [value, setValue] = useState(2)
  return <Stepper value={value} onChange={setValue} min={1} max={10} label="copies" />
}
```

Pass a whole number as `value` and store updates from `onChange`. The two buttons work with Enter and Space. The current quantity is announced through a live output. Choose a short label such as “copies” so button names read naturally. The default range is 0 through 99. Set `disabled` while the quantity is locked.
