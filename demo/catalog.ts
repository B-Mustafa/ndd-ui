import registry from "../registry.json"
import type { Glyph } from "./icons"

export const repo = "https://github.com/B-Mustafa/ndd-ui"
export const collections = [
  {
    id: "components",
    label: "Components",
    icon: "grid",
    desc: "Search by name or interaction. Use the copy button for the full React source.",
  },
  {
    id: "blocks",
    label: "Blocks",
    icon: "blocks",
    desc: "Resize each preview, try its controls and copy the complete section in JSX or TSX.",
  },
  {
    id: "templates",
    label: "Templates",
    icon: "layers",
    desc: "Scroll through a studio portfolio and a product launch page, test mobile layouts and copy the React source.",
  },
] as const
export const groups = [
  ...collections,
  { id: "docs", label: "Docs", icon: "book", desc: "Setup, accessibility and reference guides." },
] as const
export interface Entry {
  id: string
  group: string
  label: string
  icon: Glyph
  desc: string
  path: string
  tags?: string
}
function entry(
  group: string,
  id: string,
  label: string,
  icon: Glyph,
  desc: string,
  tags?: string,
): Entry {
  return {
    id,
    group,
    label,
    icon,
    desc,
    tags,
    path: id === "quick-start" ? "/docs" : "/" + group + "/" + id,
  }
}
const component = (id: string, icon: Glyph, desc: string, tags: string) => {
  const item = registry.items.find((x) => x.name === id)
  if (!item) throw new Error("Missing registry entry for " + id)
  return entry("components", id, item.title, icon, desc, tags)
}
const typeAndMotion = new Set(["type-tide", "split-flap", "vinyl-dial"])
export const items = [
  component(
    "data-table",
    "table",
    "Search and sort records, select across pages and export a CSV.",
    "table grid data datatable orders filters pagination rows selection csv export",
  ),
  component(
    "file-dropzone",
    "upload",
    "Drop, paste or browse attachments. Check file type, duplicates and size limits.",
    "input forms file upload drag and drop validation dropzone images attachments",
  ),
  component(
    "multi-select",
    "choices",
    "Filter local or remote options, select tags and submit them in a form.",
    "forms multiple tags combobox multiselect multi-select chips input search async select",
  ),
  component(
    "rotor-field",
    "rotor",
    "A ring of folded blades follows the pointer and spins faster on a tap.",
    "interactive 3D canvas background sculpture motion blades",
  ),
  component(
    "latch-button",
    "latch",
    "A two-position rocker switch with a recessed lamp and a pressed state.",
    "toggle rocker illuminated physical button power",
  ),
  component(
    "detent-slider",
    "ruler",
    "A native range input with a graduated scale that rises around the selected value.",
    "drag range control measurement camera input",
  ),
  component(
    "fan-deck",
    "layers",
    "Swipe a stack of cards, or use its buttons and arrow keys to navigate.",
    "deck gallery carousel interactive swipe stack",
  ),

  component(
    "type-tide",
    "tide",
    "Scrub a variable font",
    "animated text typography variable weight wave lettering",
  ),
  component(
    "vinyl-dial",
    "vinyl",
    "A circular range control",
    "rotary slider record volume pointer music knob interaction",
  ),
  component(
    "split-flap",
    "flap",
    "Mechanical text display",
    "animated text typography airport departure board flip clock",
  ),
  component(
    "polar-veil",
    "polar",
    "Aurora over the mountains",
    "background northern lights landscape aurora night animation green stars",
  ),
  component(
    "keyscape",
    "keys",
    "Lift a wave of tiles",
    "background isometric tiles blocks grid interactive wave 3D cubes animation",
  ),
  component(
    "ripple-glass",
    "ripple",
    "Stir a liquid gradient",
    "background fluid lens distortion liquid chrome gradient interactive rings water animation",
  ),
  component(
    "hyperbeam",
    "beam",
    "A tunnel of light",
    "background motion warp hyperbeams speed radial particles light rays animated tunnel",
  ),
  component(
    "melt-gradient",
    "melt",
    "Waves of shifting color",
    "background gradient mesh fluid color liquid aurora animation wave",
  ),
  component(
    "eclipse",
    "eclipse",
    "Light over water",
    "background sunset sun moon eclipse water scene stars animated sky reflection",
  ),
  component(
    "silk-field",
    "wave",
    "Flowing threads of light",
    "ribbon waves animation canvas background",
  ),
  component(
    "dot-terrain",
    "dot",
    "Waves of light and shadow",
    "dots grid animation particles background",
  ),
  component("orbit", "orbit", "Rings in motion", "sphere animation background"),
  component(
    "light-trails",
    "trail",
    "A stream of moving rays",
    "streaks lines animation background",
  ),
  component(
    "prism-fold",
    "prism",
    "Light through fluted glass",
    "glass light facets prism animation background",
  ),
  component(
    "contour-knot",
    "knot",
    "Sculpted rings of light",
    "trefoil coil 3D motion animation canvas",
  ),
  component(
    "compare-slider",
    "compare",
    "A draggable before and after",
    "image slider before after comparison split photo",
  ),
  component(
    "motion-tabs",
    "tabs",
    "Animated tab panels",
    "segmented control tabs dashboard navigation",
  ),
  component(
    "delete-button",
    "shred",
    "Hold to confirm deletion",
    "hold fill long press animated buttons destructive trash remove delete shred async processing loading pending error retry success",
  ),
  component(
    "zip-button",
    "zip",
    "Unzip a hidden panel",
    "animated buttons files drawer open close zipper disclosure toggle",
  ),
  component(
    "iris-button",
    "iris",
    "Reveal a hidden value",
    "animated buttons camera lens aperture privacy hide reveal toggle",
  ),
  component(
    "launch-button",
    "rocket",
    "Launch an async action",
    "animated buttons rocket deploy publish submit loading state pending success retry",
  ),
  component(
    "relay-button",
    "advance",
    "Advance a carousel or step",
    "animated buttons next steps cta progress carousel",
  ),
  component(
    "ribbon-button",
    "bookmark",
    "Pull a bookmark into place",
    "animated buttons save favorite toggle reading list",
  ),
  component(
    "carbon-copy",
    "copy",
    "Copy with clipboard feedback",
    "animated buttons copy text success error clipboard",
  ),
  component(
    "pixel-heart",
    "heart",
    "Like with a rolling counter",
    "animated buttons social counter toggle like heart pixel art",
  ),
  component(
    "tape-button",
    "tape",
    "Control audio playback",
    "animated buttons audio music playback cassette play stop toggle",
  ),
  component("glow-button", "glow", "A pointer-lit button", "spotlight hover interaction"),
  component("flip-card", "card", "Two views in one card", "interaction pass ticket"),
  component("stepper", "step", "Quantity control", "stepper plus minus quantity number input"),
  component("section-menu", "menu", "Keyboard-friendly navigation", "dropdown links disclosure"),
  entry(
    "blocks",
    "order-desk",
    "Order desk",
    "parcel",
    "Review packing slips, batch orders for dispatch and undo packing changes",
    "orders commerce shipping fulfillment fulfilment dashboard admin table csv",
  ),
  entry(
    "blocks",
    "print-index",
    "Print archive",
    "book",
    "Tilt a printed cover and turn it over to read the edition notes",
    "gallery studio project editorial portfolio",
  ),
  entry(
    "blocks",
    "studio-footer",
    "Studio footer",
    "case",
    "Switch offices, see local time, copy an email address and invert the ink",
    "footer agency clock timezone contact letterpress",
  ),
  entry(
    "blocks",
    "alpine-footer",
    "Alpine footer",
    "polar",
    "Move the sun, choose a landscape and download a panoramic SVG",
    "footer illustration outdoor magazine landscape download",
  ),
  entry(
    "blocks",
    "session-planner",
    "Session planner",
    "tabs",
    "Choose sessions, resolve schedule conflicts and export a calendar file",
    "event conference agenda ics calendar",
  ),
  entry(
    "blocks",
    "poster-hero",
    "Poster hero",
    "layers",
    "Cycle through a workshop series and open each event’s schedule",
    "hero header event carousel editorial poster landing marketing",
  ),
  entry(
    "blocks",
    "key-studio",
    "Product configurator",
    "key",
    "Choose a keyboard finish and switches, then preview the price and bag state",
    "ecommerce keyboard cart product detail color variants shop",
  ),
  entry(
    "blocks",
    "feature-tour",
    "Analytics feature tour",
    "tabs",
    "Explore weekly store metrics and select a day to inspect the data",
    "features dashboard reporting statistics chart marketing",
  ),
  entry(
    "blocks",
    "project-estimate",
    "Project estimator",
    "case",
    "Select services, calculate an estimate and download an itemized brief",
    "agency proposal price calculator quote estimate project scope services",
  ),
  entry(
    "blocks",
    "pricing",
    "Pricing plans",
    "card",
    "Compare plans and see the annual savings on a live receipt",
    "subscription price billing",
  ),
  entry(
    "blocks",
    "faq",
    "FAQ accordion",
    "faq",
    "Browse a film lab’s FAQ with a matching frame counter",
    "collapse questions",
  ),
  entry(
    "blocks",
    "team",
    "Team picker",
    "team",
    "Filter people, assign access levels and copy a project roster",
    "invitation people permissions roles search",
  ),
  entry(
    "templates",
    "portfolio",
    "Studio portfolio",
    "case",
    "An interactive project index, artwork and studio contact section",
    "creative agency personal",
  ),
  entry(
    "templates",
    "launch",
    "Product launch",
    "orbit",
    "A launch checklist with a Markdown export and product FAQ",
    "saas app",
  ),
]
const components = items.filter((item) => item.group === "components")
const buttonIds = new Set([
  "latch-button",
  "launch-button",
  "iris-button",
  "zip-button",
  "delete-button",
  "relay-button",
  "ribbon-button",
  "carbon-copy",
  "pixel-heart",
  "tape-button",
  "glow-button",
])
export const componentSections = {
  Interface: components.filter(
    (item) =>
      !buttonIds.has(item.id) &&
      !typeAndMotion.has(item.id) &&
      !/background|trefoil/.test(item.tags || ""),
  ),
  Buttons: components.filter((item) => buttonIds.has(item.id)),
  "Type & motion": components.filter((item) => typeAndMotion.has(item.id)),
  Backgrounds: components.filter((item) => /background|trefoil/.test(item.tags || "")),
}
export const docs = [
  entry("docs", "quick-start", "Quick start", "book", "Install your first component"),
  entry("docs", "cli", "CLI", "code", "Copy source with npx"),
  entry("docs", "customize", "Customization", "settings", "Style and share a preview"),
  entry("docs", "shortcuts", "Keyboard shortcuts", "key", "Navigate without a mouse"),
  entry("docs", "registry", "Registry", "layers", "Use the shadcn CLI"),
  entry("docs", "contributing", "Contributing", "team", "Help improve the library"),
]
const sections: Entry[] = groups
  .filter((g) => g.id !== "docs")
  .map((g) => ({ ...g, path: "/" + g.id, group: "Library" }))
export const destinations: Entry[] = [
  {
    ...entry(
      "Library",
      "theme-studio",
      "Theme Studio",
      "studio",
      "Design a theme and export CSS",
      "palette radius spacing typography colors tokens",
    ),
    path: "/themes",
  },
  ...items,
  ...docs,
  ...sections,
  {
    ...entry("Library", "saved", "Saved items", "bookmark", "Bookmarks on this browser"),
    path: "/saved",
  },
  ...["brand", "security", "license", "licensing", "terms", "privacy", "cookies"].map((id) =>
    entry(
      "docs",
      id,
      id === "license"
        ? "MIT license"
        : id === "licensing"
          ? "License guide"
          : id === "brand"
            ? "Brand assets"
            : id.charAt(0).toUpperCase() + id.slice(1),
      "book",
      "Documentation",
    ),
  ),
  { ...entry("Library", "home", "Home", "grid", "NDD UI playground"), path: "/" },
]
