import registry from "../registry.json"
import type { Glyph } from "./icons"

export const repo = "https://github.com/B-Mustafa/ndd-ui"
export const collections = [
  {
    id: "components",
    label: "Components",
    icon: "grid",
    desc: "Try each component, then take the source in JSX or TSX.",
  },
  {
    id: "blocks",
    label: "Blocks",
    icon: "blocks",
    desc: "Free React sections for pricing, team selection and common questions. Copy each example into a single JSX or TSX file.",
  },
  {
    id: "templates",
    label: "Templates",
    icon: "layers",
    desc: "Explore React website templates on a draggable canvas and download free MIT starters for a creative portfolio or product launch.",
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
    "Show progress and results",
    "animated buttons destructive trash remove delete shred async processing loading pending error retry success",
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
    "pricing",
    "Pricing toggle",
    "card",
    "Monthly and annual plans",
    "subscription price billing",
  ),
  entry("blocks", "faq", "FAQ accordion", "faq", "Expandable answers", "collapse questions"),
  entry("blocks", "team", "Team picker", "team", "Select project members", "invitation people"),
  entry(
    "templates",
    "portfolio",
    "Studio portfolio",
    "case",
    "A selection of design work",
    "creative agency personal",
  ),
  entry("templates", "launch", "Product launch", "orbit", "A software landing page", "saas app"),
]
const components = items.filter((item) => item.group === "components")
const buttonIds = new Set([
  "delete-button",
  "relay-button",
  "ribbon-button",
  "carbon-copy",
  "pixel-heart",
  "tape-button",
  "glow-button",
])
export const componentSections = {
  Buttons: components.filter((item) => buttonIds.has(item.id)),
  "Type & motion": components.filter((item) => typeAndMotion.has(item.id)),
  Interface: components.filter(
    (item) =>
      !buttonIds.has(item.id) &&
      !typeAndMotion.has(item.id) &&
      !/background|trefoil/.test(item.tags || ""),
  ),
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
