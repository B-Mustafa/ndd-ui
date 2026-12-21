import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { groups, items, docs, destinations, repo, componentSections } from "./catalog"
import { Icon } from "./icons"
import { hasSidebar, LibraryLinks, revealLink } from "./sidebar"
import { list, persist, useSaved, read } from "./preferences"

export function Brand() {
  return (
    <a href="/" className="brand" aria-label="NDD UI home">
      <img
        className="dark-logo"
        src="/brand/ndd-ui-dark.svg"
        alt="NDD UI"
        width="102"
        height="36"
      />
      <img
        className="light-logo"
        src="/brand/ndd-ui-light.svg"
        alt="NDD UI"
        width="102"
        height="36"
      />
    </a>
  )
}

function Search() {
  const [query, type] = useState("")
  const [index, select] = useState(0)
  const [recent, remember] = useState<string[]>([])
  const dialog = useRef<HTMLDialogElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const words = query.trim().toLowerCase()
  const selected = destinations
    .filter((x) => recent.includes(x.id))
    .sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id))
  const quick = selected.length
    ? selected
    : destinations.filter((x) => ["silk-field", "dot-terrain", "quick-start"].includes(x.id))
  const matches = words
    ? destinations
        .filter((x) =>
          words
            .split(/\s+/)
            .every((w) =>
              [x.label, x.group, x.desc, x.tags, x.path].join(" ").toLowerCase().includes(w),
            ),
        )
        .sort(
          (a, b) =>
            Number(b.label.toLowerCase().startsWith(words)) -
            Number(a.label.toLowerCase().startsWith(words)),
        )
    : [...quick, ...destinations.filter((x) => x.group === "Library" && x.id !== "home")]
  useEffect(() => {
    const open = () => {
      remember(list("recent"))
      type("")
      select(0)
      dialog.current?.showModal()
      field.current?.focus()
      document.getElementById("matches")?.scrollTo?.(0, 0)
    }
    window.addEventListener("ndd-search", open)
    return () => window.removeEventListener("ndd-search", open)
  }, [])
  function keys(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing || !matches.length) return
    if (e.key === "Enter") {
      e.preventDefault()
      location.assign(matches[index].path)
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      const next = (index + (e.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length
      select(next)
      document.getElementById("result-" + next)?.scrollIntoView?.({ block: "nearest" })
    }
  }
  return (
    <dialog
      id="command"
      ref={dialog}
      aria-label="Search library"
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current?.close()
      }}
    >
      <div className="search-head">
        <Icon name="search" size={21} />
        <input
          aria-label="Search library"
          role="combobox"
          aria-expanded="true"
          aria-controls="matches"
          aria-autocomplete="list"
          aria-activedescendant={matches.length ? "result-" + index : undefined}
          ref={field}
          value={query}
          placeholder="Search components, blocks, docs…"
          autoComplete="off"
          onChange={(e) => {
            type(e.target.value)
            select(0)
            document.getElementById("matches")!.scrollTop = 0
          }}
          onKeyDown={keys}
        />
        <button aria-label="Close search" onClick={() => dialog.current?.close()}>
          <kbd>Esc</kbd>
          <Icon name="close" size={20} />
        </button>
      </div>
      <div id="matches" role="listbox" aria-label="Results">
        <div role="presentation" className="listlabel">
          {words ? "Search results" : selected.length ? "Recently viewed" : "Quick links"}
        </div>
        {matches.map((entry, i) => (
          <div
            key={entry.path}
            id={"result-" + i}
            role="option"
            aria-selected={index === i}
            onPointerMove={(e) => {
              if (e.pointerType === "mouse") select(i)
            }}
            onClick={() => location.assign(entry.path)}
          >
            <Icon name={entry.icon} />
            <span>{entry.label}</span>
            <small>{entry.group}</small>
          </div>
        ))}
        {!matches.length && (
          <div className="noresult">
            <b>No matches found</b>
            <p>Try “waves”, “button” or “pricing”.</p>
          </div>
        )}
      </div>
      <div className="help">
        <span>
          <kbd>↑</kbd> <kbd>↓</kbd> Navigate
        </span>
        <span>
          <kbd>Enter</kbd> Open
        </span>
        <span id="matchesCount" aria-live="polite">
          {matches.length} results
        </span>
      </div>
      {!words && selected.length > 0 && (
        <button
          className="clear"
          onClick={() => {
            persist("recent", "[]")
            remember([])
            select(0)
            field.current?.focus()
          }}
        >
          Clear recent pages
        </button>
      )}
    </dialog>
  )
}

export function Navigation({ path }: { path: string }) {
  const [open, setOpen] = useState("")
  const [shortcut, setShortcut] = useState("Ctrl K")
  const [light, setLight] = useState(false)
  const menu = useRef<HTMLElement>(null)
  const mobile = useRef<HTMLDialogElement>(null)
  const saved = useSaved()
  const pinned = hasSidebar(path)
  const [collapsed, collapse] = useState(false)
  const toggleLabel = pinned && !collapsed ? "Hide sidebar" : "Open sidebar"
  function showMenu() {
    setOpen("")
    mobile.current?.showModal()
    revealLink(mobile.current)
  }
  function toggleSidebar() {
    if (!pinned) return showMenu()
    setOpen("")
    collapse((value) => !value)
  }
  useEffect(() => {
    if (pinned && !collapsed) revealLink(document.getElementById("library-sidebar"))
  }, [pinned, collapsed])
  const current = path.split("/")[1]
  const themeLabel = "Switch to " + (light ? "dark" : "light") + " mode"
  function search() {
    mobile.current?.close()
    setOpen("")
    window.dispatchEvent(new window.Event("ndd-search"))
  }
  function theme(value: boolean) {
    setLight(value)
    document.documentElement.dataset.theme = value ? "light" : "dark"
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", value ? "#fdfdfd" : "#080808")
    window.dispatchEvent(new window.Event("ndd-theme"))
  }
  useEffect(() => {
    const onTheme = () => theme(read("theme") === "light")
    onTheme()
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setShortcut("⌘ K")
    const page = [...items, ...docs].find((x) => x.path === path)
    if (page)
      persist(
        "recent",
        JSON.stringify([page.id, ...list("recent").filter((id) => id !== page.id)].slice(0, 4)),
      )
    let desktop = window.innerWidth > 900
    function resize() {
      setOpen("")
      const wide = window.innerWidth > 900
      if (desktop !== wide && mobile.current?.open) mobile.current.close()
      if (!desktop && wide) revealLink(document.getElementById("library-sidebar"))
      desktop = wide
    }
    function outside(e: Event) {
      if (e.target instanceof Node && !menu.current?.contains(e.target)) setOpen("")
    }
    function key(e: globalThis.KeyboardEvent) {
      if (e.defaultPrevented || e.isComposing || document.querySelector(".playground.full")) return
      if (
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") ||
        (e.key === "/" &&
          !e.altKey &&
          !e.ctrlKey &&
          !e.metaKey &&
          !(e.target as Element)?.matches?.("input,textarea,[contenteditable=true]"))
      ) {
        e.preventDefault()
        search()
      }
    }
    document.addEventListener("pointerdown", outside)
    document.addEventListener("focusin", outside)
    window.addEventListener("resize", resize)
    window.addEventListener("storage", onTheme)
    window.addEventListener("pageshow", onTheme)
    window.addEventListener("keydown", key)
    return () => {
      document.removeEventListener("pointerdown", outside)
      document.removeEventListener("focusin", outside)
      window.removeEventListener("resize", resize)
      window.removeEventListener("keydown", key)
      window.removeEventListener("pageshow", onTheme)
      window.removeEventListener("storage", onTheme)
    }
  }, [path])
  function move(e: KeyboardEvent<HTMLElement>) {
    const target = e.target as HTMLElement
    const buttons = Array.from(menu.current!.querySelectorAll<HTMLButtonElement>("[data-nav]"))
    const button = target.closest("button")
    const key = e.key
    if (key === "Escape" && open) {
      e.preventDefault()
      document.getElementById("nav-" + open)?.focus()
      setOpen("")
      return
    }
    if (button && (key === "ArrowRight" || key === "ArrowLeft")) {
      e.preventDefault()
      const next =
        buttons[
          (buttons.indexOf(button) + (key === "ArrowLeft" ? -1 : 1) + buttons.length) %
            buttons.length
        ]
      next.focus()
      if (open) setOpen(next.dataset.nav!)
      return
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) return
    const id = button?.dataset.nav || open
    if (!id) return
    e.preventDefault()
    setOpen(id)
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("#panel-" + id + " a"))
    const next =
      key === "Home"
        ? 0
        : key === "End"
          ? links.length - 1
          : button
            ? key === "ArrowUp"
              ? links.length - 1
              : 0
            : links.indexOf(target.closest("a")!) + (key === "ArrowUp" ? -1 : 1)
    window.requestAnimationFrame(() =>
      next < 0
        ? document.getElementById("nav-" + id)?.focus()
        : links[next % links.length]?.focus(),
    )
  }
  return (
    <>
      <header id="header">
        <div className="top wrap">
          <div className="nav-brand">
            <button
              type="button"
              className="ico burger"
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-controls="mobile"
              onClick={showMenu}
            >
              <Icon name="menu" size={22} />
            </button>
            <Brand />
            <button
              type="button"
              className="ico sidebar-toggle"
              onClick={toggleSidebar}
              aria-label={toggleLabel}
              title={toggleLabel}
              aria-expanded={pinned ? !collapsed : undefined}
              aria-haspopup={pinned ? undefined : "dialog"}
              aria-controls={pinned ? "library-sidebar" : "mobile"}
            >
              <Icon name="sidebar" size={19} />
            </button>
          </div>
          <nav id="nav" aria-label="Main" ref={menu} onKeyDown={move}>
            {groups.map((g) =>
              g.id !== "components" ? (
                <a
                  key={g.id}
                  href={"/" + g.id}
                  className="studio-link"
                  aria-current={current === g.id ? "page" : undefined}
                >
                  {g.label}
                </a>
              ) : (
                <div
                  className="navgroup"
                  key={g.id}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget))
                      setOpen((o) => (o === g.id ? "" : o))
                  }}
                >
                  <a
                    href="/components"
                    className="studio-link"
                    aria-current={current === g.id ? "page" : undefined}
                  >
                    {g.label}
                  </a>
                  <button
                    aria-label="Component shortcuts"
                    id={"nav-" + g.id}
                    data-nav={g.id}
                    className={current === g.id ? "on" : ""}
                    aria-expanded={open === g.id}
                    aria-controls={"panel-" + g.id}
                    onClick={() => setOpen(open === g.id ? "" : g.id)}
                  >
                    <Icon name="chev" size={14} />
                  </button>
                  <div
                    className={"dropdown" + (g.id === "components" ? " wide" : "")}
                    hidden={open !== g.id}
                    id={"panel-" + g.id}
                    aria-labelledby={"nav-" + g.id}
                  >
                    <div className="library-menu">
                      {Object.entries(componentSections).map(([name, list]) => (
                        <div key={name} role="group" aria-label={name}>
                          <strong>{name}</strong>
                          {list.map((x) => (
                            <a
                              key={x.id}
                              className="menuitem"
                              href={x.path}
                              aria-current={x.path === path ? "page" : undefined}
                            >
                              <Icon name={x.icon} size={18} />
                              <span>{x.label}</span>
                            </a>
                          ))}
                          {name === "Type & motion" && (
                            <a className="vinyl-spot" href="/components/vinyl-dial">
                              <span aria-hidden="true" />
                              <b>Vinyl Dial</b>
                              <small>Try the dial</small>
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                    <a className="seeall" href={"/" + g.id}>
                      <Icon name={g.icon} size={16} />
                      Browse all components
                    </a>
                  </div>
                </div>
              ),
            )}
            <a
              className="studio-link"
              href="/themes"
              aria-current={path === "/themes" ? "page" : undefined}
            >
              Theme Studio
            </a>
          </nav>
          <div className="tools">
            <button
              className="find"
              aria-label="Search library"
              aria-keyshortcuts="Control+k Meta+k"
              aria-haspopup="dialog"
              onClick={search}
            >
              <Icon name="search" />
              <span>Search...</span>
              <kbd>{shortcut}</kbd>
            </button>
            <a
              className={"ico" + (saved.length ? " marked" : "")}
              href="/saved"
              aria-label={"Saved items, " + saved.length}
              title="Saved items"
            >
              <Icon name="bookmark" size={20} />
            </a>
            <button
              className="ico"
              aria-label={themeLabel}
              title={themeLabel}
              onClick={() => {
                persist("theme", light ? "dark" : "light")
                theme(!light)
              }}
            >
              <Icon name={light ? "moon" : "sun"} size={20} />
            </button>
            <a className="ico github" aria-label="GitHub repository" href={repo}>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width={20}
                height={20}
                fill="currentColor"
              >
                <path d="M12 1a11 11 0 0 0-3.48 21.43c.55.1.75-.24.75-.53v-2.1c-3.06.67-3.7-1.3-3.7-1.3-.5-1.28-1.22-1.62-1.22-1.62-1-.68.08-.67.08-.67 1.11.08 1.69 1.14 1.69 1.14.98 1.68 2.57 1.2 3.2.92.1-.71.39-1.2.7-1.47-2.44-.28-5.01-1.22-5.01-5.44 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.4.11-2.91 0 0 .92-.3 3.03 1.13a10.5 10.5 0 0 1 5.5 0c2.1-1.43 3.02-1.13 3.02-1.13.6 1.51.22 2.63.11 2.91.71.77 1.14 1.75 1.14 2.95 0 4.23-2.58 5.16-5.04 5.44.4.34.75 1.01.75 2.04v3.02c0 .29.2.64.76.53A11 11 0 0 0 12 1Z" />
              </svg>
            </a>
          </div>
        </div>
      </header>
      <div className="curtain" hidden={!open} />
      <dialog
        ref={mobile}
        id="mobile"
        aria-label="Site navigation"
        onClick={(e) => {
          if (
            e.target === e.currentTarget &&
            e.clientX >= e.currentTarget.getBoundingClientRect().right
          )
            mobile.current?.close()
        }}
      >
        <div className="drawerbar">
          <Brand />
          <button className="ico" aria-label="Close menu" onClick={() => mobile.current?.close()}>
            <Icon name="close" size={22} />
          </button>
        </div>
        <button className="find" onClick={search}>
          <Icon name="search" />
          Search library
        </button>
        <LibraryLinks path={path} />
      </dialog>
      <Search />
    </>
  )
}
