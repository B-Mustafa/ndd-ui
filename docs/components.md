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

Set `color` to a CSS color or a theme variable. The defaults are `"#ff8618"`, 48 strands and a speed of 0.8. Density is clamped to 8–96, and speed ranges from 0 to 3. Pass `paused` to freeze the current frame without resetting the phase. Use `style` or `className` to change the default 16∶9 aspect ratio.

The canvas is transparent. Use a dark background for the brightest highlights. Keep meaningful content in ordinary HTML outside the decorative canvas. The animation pauses when the canvas leaves the viewport or the document is hidden. System reduced motion takes priority over the playback controls.

## Relay Button

```tsx
"use client"

import { useState } from "react"
import { RelayButton } from "@/components/ui/relay-button"

export function NextSlide() {
  const [slide, setSlide] = useState(1)
  return (
    <RelayButton
      step={slide}
      aria-label={`Next slide, currently ${slide} of 5`}
      onClick={() => setSlide(n => n % 5 + 1)}
    >
      Next slide
    </RelayButton>
  )
}
```

Pass `step` to display the current slide or omit it for a simple action. Supply the visible label as children. The button responds to press, pointer hover and keyboard focus. In right-to-left layouts the arrows face left. The artwork is decorative, so include the step in your accessible label when it matters.

Use `type="submit"` for a form. All NDD UI buttons default to `type="button"`, accept a native ref and respect reduced motion.

## Ribbon Button

```tsx
"use client"

import { useState } from "react"
import { RibbonButton } from "@/components/ui/ribbon-button"

export function ReadingList() {
  const [saved, setSaved] = useState(false)
  return (
    <RibbonButton saved={saved} ribbonColor="#cd3524" onClick={() => setSaved(v => !v)}>
      Bookmark
    </RibbonButton>
  )
}
```

`saved` controls the ribbon and the native button’s `aria-pressed` state. Connect it to your reading list or favorites store. Use a stable label for the toggle. Leave a little space below the button for the fabric tip when the ribbon extends. The example holds its state until unmount.

## Carbon Copy

```tsx
"use client"

import { CarbonCopy } from "@/components/ui/carbon-copy"

export function CopyInvite() {
  return (
    <CarbonCopy
      text="https://ndd-ui.vercel.app/components"
      label="Copy link"
      copiedLabel="Link copied"
      errorLabel="Copy failed"
    />
  )
}
```

The `text` prop is written only on activation. Serve over HTTPS or localhost. Clipboard permission can be denied. The checkmark appears after the write succeeds, and a failed attempt shows the error label for two seconds. Use `onResult(copied)` to display a selectable fallback on failure. Supply localized labels as needed. The button reserves room for the longest one.

## Pixel Heart

```tsx
"use client"

import { useState } from "react"
import { PixelHeart } from "@/components/ui/pixel-heart"

export function LikePhoto() {
  const [liked, setLiked] = useState(false)
  return (
    <PixelHeart
      label="Like photo"
      liked={liked}
      count={1299 + Number(liked)}
      onClick={() => setLiked(v => !v)}
    />
  )
}
```

Supply the total `count` including your own reaction. The counter rolls each digit that changes. `liked` controls both the fill and `aria-pressed`. Your app owns the state and any persistence. Pass `disabled` while a request is in flight to prevent duplicate submissions.

## Tape Button

```tsx
"use client"

import { useRef, useState } from "react"
import { TapeButton } from "@/components/ui/tape-button"

export function AudioPreview({ src = "/preview.mp3" } = {}) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)

  async function toggle() {
    const track = audio.current
    if (!track) return
    setError(false)
    if (!track.paused) return track.pause()
    try {
      await track.play()
    } catch {
      setError(true)
    }
  }

  return (
    <>
      <audio
        ref={audio}
        src={src}
        preload="none"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onError={() => { setPlaying(false); setError(true) }}
      />
      <TapeButton playing={playing} onClick={toggle} aria-label="Play preview">
        {playing ? "Pause" : "Play"}
      </TapeButton>
      {error && <span role="status">Preview unavailable</span>}
    </>
  )
}
```

Replace `/preview.mp3` with your audio file. Drive `playing` from your media events so the reels stop when playback ends. The button contains no audio asset. The playground generates a short loop locally with Web Audio, and closes it on stop or unmount. The meter is decorative and does not measure volume.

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

The default tint is `"#ff8618"`. Set `density` to 8–96 facets (default 48). Portrait layouts automatically reduce the facet count. The default speed is 0.8 on a scale of 0 to 3. Use `style` or `className` to size the canvas and set theme variables.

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

Use Left and Right to change tabs, Home and End to jump to the first and last tab, and Tab to enter the selected panel. The indicator moves only when motion is allowed. Each tab normally keeps its own panel mounted. Use `sharedPanel` for a single chart with multiple time periods. Give the bars stable keys so the same elements animate as their values change. Set `--ndd-tabs-track`, `--ndd-tabs-pill`, `--ndd-tabs-text` and `--ndd-tabs-active` on a parent to match your theme.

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

## Type Tide

```tsx
import { TypeTide } from "@/components/ui/type-tide"

export function Wordmark() {
  return (
    <TypeTide
      text="Signal"
      initialPosition={35}
      low={200}
      high={900}
      style={{ fontSize: "clamp(42px, 10vw, 110px)", fontFamily: "Inter, system-ui" }}
    />
  )
}
```

Use a short word and a variable font with a weight axis. A static font uses the weights it provides. The component inherits your typeface unless you supply a font or set `--ndd-font`. It works best with scripts whose letters can be styled independently.

Move the pointer over the word, drag with a finger, or focus the range and use the arrow keys. Home and End move the peak to either edge. The initial position and `onPositionChange` use percentages from 0 through 100. Change `lift` to set the rise in em units. Set `reducedMotion` to remove lift, easing and hover tracking. The system preference has the same effect. Dragging and keyboard changes still adjust the weight.

## Split Flap

```tsx
"use client"

import { useState } from "react"
import { SplitFlap } from "@/components/ui/split-flap"

export function Gate() {
  const [gate, setGate] = useState("A04")
  return (
    <div>
      <SplitFlap text={gate} minCells={3} announce />
      <button onClick={() => setGate(gate === "A04" ? "C15" : "A04")}>
        Change gate
      </button>
    </div>
  )
}
```

Update `text` to fold only the characters that changed. Keep labels short. Set `minCells` to the longest expected label to keep the display width steady. The default fold lasts 520 milliseconds with a 40 millisecond stagger. Change `duration` and `stagger` to adjust the timing.

The display exposes the complete label once to assistive technology. Enable `announce` for occasional changes. Leave it off for a clock or a frequent counter. The final text remains readable with no animation support. Set `reducedMotion` for instant changes or use the operating system preference.

## Vinyl Dial

```tsx
"use client"

import { useState } from "react"
import { VinylDial } from "@/components/ui/vinyl-dial"

export function Volume() {
  const [level, setLevel] = useState(63)
  return (
    <div>
      <VinylDial label="Volume" value={level} onChange={setLevel} accent="#ffbc64" />
      <output>{level}%</output>
    </div>
  )
}
```

Tap the 280° scale to set the level on release. Drag clockwise or counterclockwise from any groove to adjust the current value. A tap in the gap at the bottom leaves the value unchanged. Use the arrow keys for small changes, or Home and End for the limits.

Pass a percentage as `value` and update it in `onChange`. Set a meaningful `label`, supply `valueText` to describe other units, and use `disabled` to block changes. Set `playing` from your player’s actual playback state. The label spins at 33⅓ rpm while the indicator stays at the chosen value. Reduced motion keeps the label still.

The standalone dial controls a value. The **Code → Usage** example adds a tonearm, play button and a local Web Audio loop that starts on request. Pausing retains the playback position. The example closes its audio context when you leave the preview.

## Delete Button

```tsx
"use client"

import { DeleteButton } from "@/components/ui/delete-button"

export function RemoveDraft({ id }: { id: string }) {
  return (
    <DeleteButton
      key={id}
      labels={{ idle: "Hold to delete draft", success: "Draft deleted" }}
      onDelete={async () => {
        const result = await fetch("/api/drafts/" + encodeURIComponent(id), { method: "DELETE" })
        if (!result.ok) throw new Error("Could not delete draft")
      }}
    />
  )
}
```

The preview uses a delay and resets automatically. It never removes a file. In your app, connect `onDelete` to an authorized operation. For irreversible actions, present the button inside a confirmation dialog that identifies the item.

Hold with a mouse, touch, pen, Space or Enter. The fill takes 1.2 seconds by default. Pass `holdDuration` in milliseconds (400–10000) to adjust it. Release early, move off the button, leave the tab or press Escape to cancel. A click alone never invokes `onDelete`. For users who cannot sustain a press, provide a separate confirmation dialog in your app.

The paper feeds through the shredder while the promise is pending. Resolution draws the check and locks the action. Rejection shows **Hold to retry** and calls the optional `onError` handler. A second click cannot start another request while pending or after success. Use a new React `key` for each target. Set `resetAfter` in milliseconds only for repeatable demos.

Override any of the `idle`, `pending`, `success` and `error` labels. The button keeps its width across states and announces updates. Theme it with `--ndd-danger`, `--ndd-success`, `--ndd-space` and `--ndd-radius`. Reduced motion keeps the duration indicator and removes the decorative animation.

## Hyperbeam

```tsx
import { Hyperbeam } from "@/components/ui/hyperbeam"

export function Tunnel() {
  return <Hyperbeam color="#627aff" density={48} speed={0.8} />
}
```

Light streaks accelerate away from a shifting aperture. Move the pointer across the canvas to steer the vanishing point. Lower `density` for fewer beams and set `speed` near 0.3 for a slower drift. The canvas fills its own dark background. Use `className` or `style` to change the default 16:9 aspect ratio.

Use `paused` to freeze a frame. Speed runs from 0 to 3 and density from 8 to 96. The canvas stops when offscreen, when the tab is hidden or when the viewer prefers reduced motion. Provide a pause control for continuous motion.

## Melt Gradient

```tsx
import { MeltGradient } from "@/components/ui/melt-gradient"

export function Gradient() {
  return <MeltGradient color="#ff5077" density={48} speed={0.8} />
}
```

The accent moves between deep violet and a warm highlight. Adjust `density` from 8 to 96 to change the folds. Use a CSS color or theme variable for `color`. Keep important text on a separate surface with enough contrast throughout the animation.

Set `speed` from 0 to 3. Connect `paused` to a pause control. The canvas freezes offscreen, in a hidden tab and under reduced motion. Override its 16:9 shape with `className` or `style`.

## Eclipse

```tsx
import { Eclipse } from "@/components/ui/eclipse"

export function Horizon() {
  return <Eclipse color="#ff7838" density={48} speed={0.8} />
}
```

The flare travels around the solar rim while points of reflected light shimmer below the horizon. Set `color` to tint the glow and water together. Change `density` from 8 to 96 to adjust the stars and reflections.

Speed runs from 0 to 3. Pass `paused` for a static poster or wire it to a pause button. The canvas also stops when offscreen, in a hidden tab or under reduced motion. Use `className` or `style` to override the 16:9 aspect ratio.

## Zip Button

```tsx
"use client"
import { useId, useState } from "react"
import { ZipButton } from "@/components/ui/zip-button"

export function Files() {
  const [open, setOpen] = useState(false)
  const id = useId()
  return <>
    <ZipButton open={open} aria-controls={id} onClick={() => setOpen(!open)} />
    <div id={id} hidden={!open}>palette.txt · notes.md</div>
  </>
}
```

Pass the same boolean to the zipper and the content it reveals. The pull moves as the seam opens and closes. Supply children for your own label. The button exposes `aria-expanded` and defaults to `type="button"`.

## Iris Button

```tsx
"use client"
import { useState } from "react"
import { IrisButton } from "@/components/ui/iris-button"

export function Amount() {
  const [show, setShow] = useState(false)
  return <>
    <IrisButton revealed={show} onClick={() => setShow(!show)}>Show amount</IrisButton>
    <output>{show ? "$127" : "•••"}</output>
  </>
}
```

Use `revealed` to drive the lens and the visible value together. Keep a stable accessible name for this toggle. Only render data the viewer already has permission to see. The hidden state is a visual mask.

## Launch Button

```tsx
"use client"
import { useState } from "react"
import { LaunchButton, type LaunchButtonProps } from "@/components/ui/launch-button"

export function Publish({ publish }: { publish: () => Promise<void> }) {
  const [status, setStatus] = useState<LaunchButtonProps["status"]>("idle")
  return <LaunchButton status={status} onClick={async () => {
    setStatus("launching")
    try {
      await publish()
      setStatus("done")
    } catch {
      setStatus("error")
    }
  }} />
}
```

The preview simulates a flight. Use your operation to set `status`. The button suppresses another click while launching and announces the result. The parent can leave success visible, disable the action or reset it.

## Polar Veil

```tsx
import { PolarVeil } from "@/components/ui/polar-veil"
export function Sky() {
  return <PolarVeil color="#45edb5" density={48} speed={0.8} />
}
```

The front curtain takes your accent color. A second curtain moves behind it. Increase density for finer shafts of light and more stars. Set `paused` to freeze the sky. The canvas stops when hidden, offscreen or under reduced motion.

## Keyscape

```tsx
import { Keyscape } from "@/components/ui/keyscape"
export function Surface() {
  return <Keyscape color="#7b74ff" density={48} speed={0.8} />
}
```

Move the pointer to shift the crest of the tile wave. Density controls how many tiles fit across the surface. Use `speed` from 0 to 3, `density` from 8 to 96 and `paused` for a static frame. The effect also pauses when offscreen, hidden or under reduced motion.

## Ripple Glass

```tsx
import { RippleGlass } from "@/components/ui/ripple-glass"
export function Lens() {
  return <RippleGlass color="#ee5894" density={48} speed={0.8} />
}
```

Move the pointer to steer the lens. Density changes the spacing between rings. The effect uses a small internal canvas to limit per-frame work. Control the rate with `speed` and use `paused` for a still image. The canvas also stops when hidden, offscreen or under reduced motion.

## Rotor Field

```tsx
"use client"

import { useState } from "react"
import { RotorField } from "@/components/ui/rotor-field"

export function ProductHeader() {
  const [paused, pause] = useState(false)
  return (
    <section>
      <RotorField color="#ff6614" density={64} track="parent" paused={paused} />
      <button type="button" onClick={() => pause(!paused)}>
        {paused ? "Play" : "Pause"}
      </button>
    </section>
  )
}
```

Move over the canvas to tilt the blades or tap it for a short burst of speed. Set `track` to `"parent"` to respond across a whole section or `"none"` for passive rotation. Use `banner` to shift the rotor to the right on wide canvases and add a rotating dial. Keep text in HTML. The illustration freezes under reduced motion and stops drawing offscreen or when its tab is hidden.

## Latch Button

```tsx
"use client"

import { useState } from "react"
import { LatchButton } from "@/components/ui/latch-button"

export function Mixer() {
  const [on, toggle] = useState(false)
  return (
    <LatchButton engaged={on} onClick={() => toggle(!on)}>Overdrive</LatchButton>
  )
}
```

Keep the label stable. The native button exposes the current state through `aria-pressed`. Space and Enter both work. Set `--ndd-accent` to change the lamp.

## Detent Slider

```tsx
"use client"

import { useState } from "react"
import { DetentSlider } from "@/components/ui/detent-slider"

export function LensControl() {
  const [length, setLength] = useState(55)
  return (
    <DetentSlider label="Focal length" unit="mm" min={20} max={105}
      value={length} onChange={setLength} />
  )
}
```

Drag the ruler or use the arrow keys for one step at a time. Home and End jump to the limits. A native range input exposes the value and unit. The scale draws at most 45 marks even for fine steps.

## Fan Deck

```tsx
"use client"

import { useState } from "react"
import { FanDeck } from "@/components/ui/fan-deck"

const papers = ["Ivory", "Coral", "Lavender"].map(name => ({
  id: name,
  label: name,
  content: <span style={{ background: name, color: "#161616", padding: 12 }}>{name}</span>
}))

export function Swatches() {
  const [index, select] = useState(0)
  return <FanDeck items={papers} index={index} onIndexChange={select} label="Papers" />
}
```

Tap the front card to advance, swipe sideways or use the arrow keys while the stack has focus. Use stable IDs and descriptive labels. Keep the artwork free of nested links and controls. Put actions for the active card alongside the deck.

## File Dropzone

```tsx
"use client"

import { useState } from "react"
import { FileDropzone } from "@/components/ui/file-dropzone"

export function Attachments() {
  const [files, setFiles] = useState<File[]>([])
  return (
    <FileDropzone
      label="Attachments"
      files={files}
      onFilesChange={setFiles}
      accept=".pdf,.jpg,.jpeg,.png"
      maxFiles={5}
      maxSize={5_000_000}
      maxTotalSize={12_000_000}
    />
  )
}
```

The picker keeps files local. Use the button, drop files, or focus the button and paste a file. Each new batch adds to the selection in order. Rejected files do not take up a slot. The component detects duplicates by name, size and last modification time. Use `onReject` for structured errors.

For a multipart submission, append each selected file to your form data in the submit handler.

```tsx
const data = new FormData()
for (const file of files) data.append("attachments", file)
```

Send the data through your existing upload service. Enforce file checks on your server too. To display progress, supply a `progress(file)` function that returns a percentage from your upload state, or undefined for a queued file. Pass an empty array to clear the selection.

## Multi Select

```tsx
"use client"

import { useState } from "react"
import { MultiSelect, type MultiSelectOption } from "@/components/ui/multi-select"

const labels = [
  { value: "bug", label: "Bug", color: "#e65454" },
  { value: "mobile", label: "Mobile", color: "#3986ea" },
  { value: "api", label: "API", color: "#9372df" },
]

export function IssueLabels() {
  const [value, setValue] = useState<MultiSelectOption[]>([])
  return (
    <MultiSelect label="Issue labels" name="labels" options={labels}
      value={value} onChange={setValue} maxSelected={2} />
  )
}
```

Use a unique string value for each option. In a form, read the selected IDs with `new FormData(form).getAll("labels")`. Arrow keys move through available choices, Enter toggles a selection, Escape closes the list, and Backspace removes the last tag when the search is empty.

For remote results, replace `options` with `loadOptions={findPeople}`. Adapt this example to your endpoint. It expects a JSON array of objects with string `value` and `label` fields.

```tsx
async function findPeople(query: string, signal: AbortSignal): Promise<MultiSelectOption[]> {
  const params = new URLSearchParams({ q: query })
  const response = await fetch("/api/people?" + params, { signal })
  if (!response.ok) throw new Error("Search failed")
  return response.json()
}
```

Search waits for a short typing pause. The component aborts superseded requests and ignores results from older searches. Failed requests can be retried. Selected objects retain their labels across queries. Adjust `maxResults` to limit how many matches render at a time.

## Data Table

```tsx
"use client"

import { useState } from "react"
import { DataTable, type DataColumn } from "@/components/ui/data-table"

const items = [
  { id: "P101", project: "Storefront", status: "In review", hours: 18 },
  { id: "P102", project: "Booking flow", status: "In progress", hours: 5 },
  { id: "P103", project: "Catalog", status: "Delivered", hours: 24 },
]

const columns: DataColumn<(typeof items)[number]>[] = [
  { id: "project", label: "Project", value: row => row.project },
  { id: "status", label: "Status", value: row => row.status },
  { id: "hours", label: "Hours", value: row => row.hours, align: "end" },
]

export function Projects() {
  const [ids, select] = useState<string[]>([])
  return (
    <DataTable
      label="Projects"
      rows={items}
      getRowId={row => row.id}
      columns={columns}
      filterColumn="status"
      pageSize={2}
      selectedIds={ids}
      onSelectionChange={select}
      csvFilename="projects.csv"
    />
  )
}
```

Supply the complete local dataset and stable, unique string IDs. Pagination, filtering and sorting happen in the browser. The table only has access to supplied rows. Use `value` for search, sort and CSV data, and `render` for visual content such as formatted prices. The layout adapts to the container, including the phone preview.

Click a column heading to cycle through ascending, descending and original order. The header checkbox toggles the current page. Shift-click a second row checkbox for a range in the current sort order. Use **Select all matches** to include other pages. Filtering preserves earlier selections and shows how many are hidden. **Clear selection** clears them across pages.

Set `csvFilename` to turn on exports. If rows are selected the download includes all selected records, even those hidden by filters. Otherwise it includes every match across all pages. The number on the button is the exported row count. Text cells that start like spreadsheet formulas get a leading apostrophe.

Omit both selection props for internal selection state, or set `selectable={false}` for a read-only list. [Order desk](https://ndd-ui.vercel.app/blocks/order-desk) demonstrates custom row content and bulk actions.
