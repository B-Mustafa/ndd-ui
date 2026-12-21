export const fonts = {
  sans: "Inter, ui-sans-serif, system-ui, sans-serif",
  serif: 'Georgia, "Times New Roman", serif',
  mono: 'ui-monospace, "Cascadia Code", monospace',
  humanist: '"Trebuchet MS", Arial, sans-serif',
} as const
export const papers = {
  Graphite: ["#101011", "#f6f6f5", "#262629", "#bebebf", "#3c3c40"],
  Paper: ["#ffffff", "#171716", "#f1f2f3", "#595a60", "#d8d8da"],
  Sand: ["#f1ede2", "#252219", "#e2ddcf", "#625d50", "#cec7b4"],
} as const
export type Design = {
  accent: string
  paper: keyof typeof papers
  font: keyof typeof fonts
  radius: number
  space: number
}
export const initial: Design = {
  accent: "#ff7518",
  paper: "Paper",
  font: "sans",
  radius: 9,
  space: 10,
}

export function onAccent(color: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const s = parseInt(color.slice(i, i + 2), 16) / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return (y + 0.05) ** 2 > 1.05 * 0.05 ? "#000000" : "#ffffff"
}
export function variables(d: Design) {
  const [surface, fg, track, muted, line] = papers[d.paper]
  return {
    "--ndd-accent": d.accent,
    "--ndd-on-accent": onAccent(d.accent),
    "--ndd-surface": surface,
    "--ndd-fg": fg,
    "--ndd-muted": muted,
    "--ndd-line": line,
    "--ndd-radius": d.radius + "px",
    "--ndd-space": d.space + "px",
    "--ndd-font": fonts[d.font],
    "--ndd-tabs-track": track,
    "--ndd-tabs-text": "var(--ndd-fg)",
    "--ndd-tabs-pill": "var(--ndd-accent)",
    "--ndd-tabs-active": "var(--ndd-on-accent)",
    "--ndd-menu-bg": "var(--ndd-surface)",
    "--ndd-menu-fg": "var(--ndd-fg)",
  }
}
export function stylesheet(d: Design) {
  const tokens = Object.entries(variables(d))
    .map(([k, v]) => "  " + k + ": " + v + ";")
    .join("\n")
  return (
    ":root {\n" +
    tokens +
    "\n}\n\n.ndd-theme {\n  font-family: var(--ndd-font);\n  background: var(--ndd-surface);\n  color: var(--ndd-fg);\n}\n"
  )
}
export function parseTheme(search: string): Design {
  const url = new URLSearchParams(search)
  const key = <T extends string>(
    options: Record<T, unknown>,
    fallback: T,
    value: string | null,
  ): T => (value && Object.hasOwn(options, value) ? (value as T) : fallback)
  const numeric = (name: "radius" | "space", min: number, max: number) => {
    const v = url.get(name)
    return v && /^\d{1,2}$/.test(v) && +v >= min && +v <= max ? +v : initial[name]
  }
  const hex = url.get("accent") || ""
  return {
    accent: /^[a-f\d]{6}$/i.test(hex) ? "#" + hex.toLowerCase() : initial.accent,
    paper: key(papers, initial.paper, url.get("paper")),
    font: key(fonts, initial.font, url.get("font")),
    radius: numeric("radius", 0, 24),
    space: numeric("space", 6, 18),
  }
}
export function themeQuery(d: Design, sample: string) {
  return new URLSearchParams({
    accent: d.accent.slice(1),
    paper: d.paper,
    font: d.font,
    radius: String(d.radius),
    space: String(d.space),
    sample,
  }).toString()
}
