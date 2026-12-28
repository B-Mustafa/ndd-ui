const paths = {
  table: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M2 14h20M9 9v11"/>',
  parcel: '<path d="M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7 5l10 5v4"/>',
  upload: '<path d="M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4M12 16V3M6 9l6-6 6 6"/>',
  choices: '<path d="M2 6l2 2 4-5M2 16l2 2 4-5M12 6h9M12 16h9"/>',
  rotor:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3l3 8m6 1-8 3m-1 6-3-8m-6-1 8-3M6 5l5 4m8-3-4 5m3 8-5-4M5 18l4-5"/>',
  ruler: '<path d="M2 15v-5m4 5V8m4 7V5m4 10V8m4 7v-5m4 5v-3M2 19h20"/>',
  latch: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M6 9h5m4 3h3"/>',
  mouse: '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v5"/>',
  zip: '<path d="M8 2v5l4 5 4-5V2M12 12v10M8 15h4m0 3h4M8 21h4"/><rect x="10" y="7" width="4" height="7" rx="1"/>',
  iris: '<circle cx="12" cy="12" r="10"/><path d="M7 3l5 9m5-9-5 9m10 0H12m5 9-5-9m-5 9 5-9M2 12h10"/>',
  rocket:
    '<path d="M7 13C8 7 14 2 21 3q1 9-10 14zM7 12l-4-1 5-5h3m1 11 1 4 5-5v-4M7 17l-4 4m1-5-2 2m6 2-2 2"/><circle cx="15" cy="9" r="2"/>',
  polar: '<path d="M2 8c8 0 10 9 20-4M2 13c8-6 13 6 20-6M2 21l6-6 3 3 5-6 6 9"/>',
  keys: '<path d="m2 8 10-6 10 6-10 6zM2 8v8l10 6 10-6V8M12 14v8M7 5l10 6v8M7 19v-8l10-6"/>',
  ripple:
    '<ellipse cx="12" cy="14" rx="10" ry="6"/><ellipse cx="12" cy="13" rx="6" ry="3"/><path d="M12 2v4"/>',
  shred:
    '<path d="M6 12V3h9l3 3v6M9 8h4M6 16v4m4-4v6m4-6v4m4-4v6"/><rect x="2" y="12" width="20" height="4" rx="1"/>',
  beam: '<circle cx="12" cy="12" r="3.5"/><path d="M12 2v4m7-1-3 3m6 4h-4m1 7-3-3m-4 6v-4m-7 1 3-3M2 12h4M5 5l3 3"/>',
  melt: '<path d="M2 7c8 0 12-8 20-1M2 13c8 0 12-8 20-1M2 19c8 0 12-8 20-1"/>',
  eclipse: '<circle cx="12" cy="9" r="6.5"/><path d="M2 16h20M6 19h12M9 22h6"/>',
  tide: '<path d="M3 8V4h18v4M12 4v16M8 20h8M3 12v5M21 10v9"/>',
  flap: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M12 4v16M2 12h20M6 8h2m8 8h2"/>',
  vinyl:
    '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><path d="M5 12a7 7 0 0 1 7-7m7 7a7 7 0 0 1-7 7"/>',
  knot: '<path d="M12 5C20-3 25 12 17 13S9 23 5 20-1 9 6 10 15 1 19 6 16 22 10 17 5 2 12 5Z"/>',
  step: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M5 12h4m5 0h5m-2.5-2.5v5"/>',
  studio: '<path d="M3 4h18v16H3zM3 14h18M9 4v10M15 4v10"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  link: '<path d="m10 14 4-4M8 11l-2 2a4 4 0 0 0 6 6l2-2m2-4 2-2a4 4 0 0 0-6-6l-2 2"/>',
  prism: '<path d="M3 9v10M7.5 6v12M12 4v14m4.5-12v12M21 4v11" stroke-width="2.4"/>',
  compare:
    '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M12 1v22M8 10l-2 2 2 2m8-4 2 2-2 2"/>',
  tabs: '<rect x="2" y="5" width="20" height="14" rx="4"/><rect x="5" y="8" width="6" height="8" rx="2" fill="currentColor" stroke="none"/><path d="M14 12h4"/>',
  desktop: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8m-4-4v4"/>',
  tablet: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M11 18.5h2"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18.5h2"/>',
  terminal: '<path d="m4 5 7 7-7 7m9 0h7"/>',

  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.3"/><path d="m16 16 5 5"/>',
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  moon: '<path d="M20.8 13.1A9 9 0 0 1 10.9 3 9.1 9.1 0 1 0 20.8 13.1Z"/>',
  bookmark: '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  sidebar: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',
  menu: '<path d="M3 7h18M3 17h18"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8Z M2 12l10 5 10-5M2 16l10 5 10-5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  blocks: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M10 9v12"/>',
  book: '<path d="M12 5C8 2.5 4 3.5 2 4v15c3-1 6-1.4 10 1 3.5-2.4 7-2 10-1V4c-3-1-6-1.3-10 1v15"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2.5"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/>',
  expand: '<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',
  reset: '<path d="M3 5v6h6M3.5 10a8.5 8.5 0 1 1 1 7"/>',
  pause: '<path d="M9 6v12m6-12v12" stroke-width="2.75"/>',
  play: '<path d="M7 5v14l11-7z" fill="currentColor"/>',
  wave: '<path d="M1 13C4 9 7 6 12 12s8 3 11-1" stroke-width="2"/>',
  dot: '<path d="M4 6h.1M12 5h.1M20 7h.1M4 12h.1M12 11h.1M20 13h.1M4 18h.1M12 17h.1M20 19h.1" stroke-width="3"/>',
  orbit:
    '<ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-35,12,12)"/><ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(35,12,12)"/>',
  trail: '<path d="M3 14 14 3M5 20 20 5M14 19l6-6"/>',
  advance: '<path d="m3 6 6 6-6 6m6-12 6 6-6 6m6-12 6 6-6 6"/>',
  heart: '<path d="M3 5h2V3h5v2h4V3h5v2h2v7h-2v2h-2v2h-2v2h-2v2h-2v-2H9v-2H7v-2H5v-2H3Z"/>',
  tape: '<rect x="2" y="4" width="20" height="16" rx="3"/><circle cx="7" cy="11" r="2"/><circle cx="17" cy="11" r="2"/><path d="M7 16h10M9 11h6"/>',
  glow: '<rect x="1.8" y="6.5" width="20.4" height="11" rx="5.5"/><path d="M10 12h4"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h3"/>',
  faq: '<path d="M3 5h18M3 12h9M3 19h18m-5-8 2 2 3-3"/>',
  team: '<circle cx="9" cy="8" r="4"/><path d="M2 20a7 7 0 0 1 14 0m0-16a4 4 0 0 1 0 8m2 2q4 2 4 6"/>',
  case: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V3h8v4M3 13h18m-9-1v3"/>',
  code: '<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
  settings:
    '<path d="M4 7h9m4 0h3M4 17h3m4 0h9"/><circle cx="15" cy="7" r="2.5"/><circle cx="9" cy="17" r="2.5"/>',
  key: '<rect x="1" y="5" width="22" height="14" rx="2"/><path d="M5 10h.2m4.6 0h.2m4.6 0h.2m4 0h.2M8 15h8"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/>',
}

export type Glyph = keyof typeof paths
// Only static path data from the original NDD UI artwork.
export function Icon({ name, size = 18 }: { name: Glyph; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: paths[name] }}
    />
  )
}
