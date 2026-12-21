import { componentSections, destinations, docs, items, type Entry } from "./catalog"
import { Icon } from "./icons"

const components = items.filter((item) => item.group === "components")
const blocks = items.filter((item) => item.group === "blocks")
const templates = items.filter((item) => item.group === "templates")
const resources = destinations.filter((item) => item.group === "docs" && !docs.includes(item))

// Keep the editor, template canvas and homepage full width. Their sidebar opens on demand.
export function hasSidebar(path: string) {
  return /^\/(?:components|blocks|docs|saved)(?:\/|$)/.test(path) || path.startsWith("/templates/")
}

export function LibraryLinks({ path }: { path: string }) {
  const current = (href: string) => (href === path ? "page" : undefined)
  function links(entries: Entry[]) {
    return entries.map((item) => (
      <a key={item.path} href={item.path} aria-current={current(item.path)}>
        <Icon name={item.icon} size={16} />
        {item.label}
      </a>
    ))
  }
  function section(label: string, entries: Entry[], expanded = true) {
    return (
      <details key={label} open={expanded || entries.some((entry) => entry.path === path)}>
        <summary>
          {label}
          <Icon name="chev" size={14} />
        </summary>
        <div>{links(entries)}</div>
      </details>
    )
  }
  function index(href: string, title: string, count: number) {
    return (
      <a href={href} className="directory-heading" aria-current={current(href)}>
        {title}
        <span>{count}</span>
      </a>
    )
  }
  return (
    <nav className="directory" aria-label="Library index">
      <div className="directory-docs">{section("Documentation", docs)}</div>
      <div>
        {index("/components", "All components", components.length)}
        {Object.entries(componentSections).map(([name, list]) => section(name, list))}
      </div>
      <div>
        {index("/blocks", "Blocks", blocks.length)}
        {links(blocks)}
      </div>
      <div>
        {index("/templates", "Templates", templates.length)}
        {links(templates)}
      </div>
      <div>
        <a href="/themes" aria-current={current("/themes")}>
          <Icon name="studio" size={16} />
          Theme Studio
        </a>
        <a href="/saved" aria-current={current("/saved")}>
          <Icon name="bookmark" size={16} />
          Saved items
        </a>
        {section("Resources & legal", resources, false)}
      </div>
    </nav>
  )
}

export function Sidebar({ path }: { path: string }) {
  return (
    <aside id="library-sidebar" className="shelf">
      <LibraryLinks path={path} />
    </aside>
  )
}

// Only scroll the directory, never the article or an incoming deep link.
export function revealLink(root: Element | null) {
  const nav = root?.querySelector<HTMLElement>(".directory")
  const link = nav?.querySelector<HTMLAnchorElement>('a[aria-current="page"]')
  if (!nav || !link || !nav.clientHeight) return
  const viewport = nav.getBoundingClientRect()
  const active = link.getBoundingClientRect()
  if (active.top >= viewport.top + 8 && active.bottom <= viewport.bottom - 8) return
  const group = link.closest("details") ?? link.closest(".directory > div")
  const start = group?.getBoundingClientRect().top ?? active.top
  // If the section is at the bottom, keep the preceding heading in view when it fits.
  const limit = nav.scrollHeight - nav.clientHeight - nav.scrollTop + viewport.top
  const firstVisible = Array.from(nav.querySelectorAll("summary,.directory-heading"))
    .map((el) => el.getBoundingClientRect().top - 12)
    .filter((y) => y <= limit && y <= start && y >= active.bottom - nav.clientHeight + 16)
    .pop()
  const top = firstVisible ?? Math.max(start - 16, active.bottom - nav.clientHeight + 16)
  nav.scrollTop += top - viewport.top
}
