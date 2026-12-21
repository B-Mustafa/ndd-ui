import { useEffect, useState } from "react"
import { Icon } from "./icons"
import { items, type Entry } from "./catalog"

export function read(key: string) {
  try {
    return window.localStorage.getItem("nddui-" + key)
  } catch {
    return null
  }
}
export function persist(key: string, value: string) {
  try {
    window.localStorage.setItem("nddui-" + key, value)
    return true
  } catch {
    return false
  }
}
export function list(key: string) {
  try {
    const data: unknown = JSON.parse(read(key) ?? "[]")
    return Array.isArray(data)
      ? Array.from(new Set(data.filter((x): x is string => typeof x === "string")))
      : []
  } catch {
    return []
  }
}
export function notice(message: string) {
  const el = document.getElementById("notice")
  if (!el) return
  el.textContent = message
  el.classList.add("seen")
  window.clearTimeout(timer)
  timer = window.setTimeout(() => el.classList.remove("seen"), 2300)
}
let timer: number
const savedList = () => list("saved").filter((id) => items.some((x) => x.id === id))
export function useSaved() {
  const [saved, set] = useState<string[]>([])
  useEffect(() => {
    const sync = () => set(savedList())
    sync()
    window.addEventListener("storage", sync)
    window.addEventListener("ndd-saved", sync)
    window.addEventListener("pageshow", sync)
    return () => {
      window.removeEventListener("storage", sync)
      window.removeEventListener("ndd-saved", sync)
      window.removeEventListener("pageshow", sync)
    }
  }, [])
  return saved
}
export function Save({ item }: { item: Entry }) {
  const saved = useSaved()
  const active = saved.includes(item.id)
  const label = (active ? "Unsave " : "Save ") + item.label
  return (
    <button
      className={"ico saveitem" + (active ? " marked" : "")}
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={() => {
        const updated = active ? saved.filter((id) => id !== item.id) : [...saved, item.id]
        if (!persist("saved", JSON.stringify(updated))) {
          notice("Browser storage is unavailable.")
          return
        }
        window.dispatchEvent(new window.Event("ndd-saved"))
        notice(active ? "Removed from saved items" : "Saved in this browser")
      }}
    >
      <Icon name="bookmark" />
    </button>
  )
}
