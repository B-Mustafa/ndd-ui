import DropzoneDemo from "./samples/file-dropzone"
import TableDemo from "./samples/data-table"
import OrderDesk from "./examples/order-desk"
import MultiSelectDemo from "./samples/multi-select"
import { RotorField } from "../registry/ui/rotor-field"
import LatchDemo from "./samples/latch-button"
import DetentDemo from "./samples/detent-slider"
import DeckDemo from "./samples/fan-deck"
import PrintIndex from "./examples/print-index"
import StudioFooter from "./examples/studio-footer"
import AlpineFooter from "./examples/alpine-footer"
import SessionPlanner from "./examples/session-planner"
import TypeTideDemo from "./samples/type-tide"
import SplitFlapDemo from "./samples/split-flap"
import VinylDialDemo from "./samples/vinyl-dial"
import type { Entry } from "./catalog"
import { ContourKnot } from "../registry/ui/contour-knot"
import StepperDemo from "./samples/stepper"
import { PrismFold } from "../registry/ui/prism-fold"
import CompareDemo from "./samples/compare-slider"
import TabsDemo from "./samples/motion-tabs"
import { Hyperbeam } from "../registry/ui/hyperbeam"
import { MeltGradient } from "../registry/ui/melt-gradient"
import { Eclipse } from "../registry/ui/eclipse"
import { PolarVeil } from "../registry/ui/polar-veil"
import { Keyscape } from "../registry/ui/keyscape"
import { RippleGlass } from "../registry/ui/ripple-glass"
import { SilkField } from "../registry/ui/silk-field"
import { DotTerrain } from "../registry/ui/dot-terrain"
import { Orbit } from "../registry/ui/orbit"
import { LightTrails } from "../registry/ui/light-trails"
import FlipCardDemo from "./samples/flip-card"
import DeleteButtonDemo from "./samples/delete-button"
import ZipButtonDemo from "./samples/zip-button"
import IrisButtonDemo from "./samples/iris-button"
import LaunchButtonDemo from "./samples/launch-button"
import RelayButtonDemo from "./samples/relay-button"
import RibbonButtonDemo from "./samples/ribbon-button"
import CarbonCopyDemo from "./samples/carbon-copy"
import PixelHeartDemo from "./samples/pixel-heart"
import TapeButtonDemo from "./samples/tape-button"
import GlowButtonDemo from "./samples/glow-button"
import SectionMenuDemo from "./samples/section-menu"
import PosterHero from "./examples/poster-hero"
import KeyStudio from "./examples/key-studio"
import FeatureTour from "./examples/feature-tour"
import ProjectEstimate from "./examples/project-estimate"
import Pricing from "./examples/pricing"
import Faq from "./examples/faq"
import Team from "./examples/team"
import Portfolio from "./examples/portfolio"
import Launch from "./examples/launch"

export const effects: Partial<Record<string, typeof SilkField>> = {
  "rotor-field": RotorField,
  "contour-knot": ContourKnot,
  "prism-fold": PrismFold,
  hyperbeam: Hyperbeam,
  "melt-gradient": MeltGradient,
  eclipse: Eclipse,
  "polar-veil": PolarVeil,
  keyscape: Keyscape,
  "ripple-glass": RippleGlass,
  "silk-field": SilkField,
  "dot-terrain": DotTerrain,
  orbit: Orbit,
  "light-trails": LightTrails,
}
const examples: Partial<Record<string, () => React.JSX.Element>> = {
  "data-table": TableDemo,
  "order-desk": OrderDesk,
  "file-dropzone": DropzoneDemo,
  "multi-select": MultiSelectDemo,
  "latch-button": LatchDemo,
  "detent-slider": DetentDemo,
  "fan-deck": DeckDemo,
  "studio-footer": StudioFooter,
  "alpine-footer": AlpineFooter,
  "print-index": PrintIndex,
  "session-planner": SessionPlanner,
  "type-tide": TypeTideDemo,
  "split-flap": SplitFlapDemo,
  "vinyl-dial": VinylDialDemo,
  stepper: StepperDemo,
  "delete-button": DeleteButtonDemo,
  "zip-button": ZipButtonDemo,
  "iris-button": IrisButtonDemo,
  "launch-button": LaunchButtonDemo,
  "relay-button": RelayButtonDemo,
  "ribbon-button": RibbonButtonDemo,
  "carbon-copy": CarbonCopyDemo,
  "pixel-heart": PixelHeartDemo,
  "tape-button": TapeButtonDemo,
  "glow-button": GlowButtonDemo,
  "flip-card": FlipCardDemo,
  "section-menu": SectionMenuDemo,
  "compare-slider": CompareDemo,
  "motion-tabs": TabsDemo,
  "poster-hero": PosterHero,
  "key-studio": KeyStudio,
  "feature-tour": FeatureTour,
  "project-estimate": ProjectEstimate,
  pricing: Pricing,
  faq: Faq,
  team: Team,
  portfolio: Portfolio,
  launch: Launch,
}
export type SampleState = { word: string; peak: number } | { level: number } | { index: number }

export function readSample(id: string, query: string): SampleState | undefined {
  const params = new URLSearchParams(query)
  function number(key: string, fallback: number, max = 100) {
    const n = params.get(key)
    return n && /^\d+$/.test(n) && +n <= max ? +n : fallback
  }
  if (id === "type-tide")
    return { word: (params.get("word") ?? "Signal").slice(0, 12), peak: number("peak", 36) }
  if (id === "vinyl-dial") return { level: number("level", 63) }
  if (id === "split-flap") return { index: number("city", 0, 4) }
}

export function Example({
  item,
  state,
  change,
}: {
  item: Entry
  state?: SampleState
  change?: (value: SampleState) => void
}) {
  if (state && change) {
    if ("word" in state && item.id === "type-tide")
      return <TypeTideDemo start={state} onEdit={(x) => x && change(x)} />
    if ("level" in state && item.id === "vinyl-dial")
      return <VinylDialDemo start={state} onEdit={(x) => x && change(x)} />
    if ("index" in state && item.id === "split-flap")
      return <SplitFlapDemo start={state} onEdit={(x) => x && change(x)} />
  }
  const Demo = examples[item.id]
  if (Demo) return <Demo />
  throw new Error("Missing preview for " + item.id)
}
