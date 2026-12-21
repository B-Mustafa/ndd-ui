import { useEffect, useState } from "react"
import { persist, read } from "./preferences"

export type Language = "tsx" | "jsx"
export function useLanguage() {
  const [value, set] = useState<Language>("tsx")
  useEffect(() => {
    const sync = () => {
      const requested = new URLSearchParams(location.search).get("lang")
      const next =
        requested === "jsx" || requested === "tsx"
          ? requested
          : read("language") === "jsx"
            ? "jsx"
            : "tsx"
      set(next)
      document.documentElement.dataset.language = next
    }
    sync()
    window.addEventListener("pageshow", sync)
    window.addEventListener("storage", sync)
    window.addEventListener("ndd-language", sync)
    return () => {
      window.removeEventListener("pageshow", sync)
      window.removeEventListener("storage", sync)
      window.removeEventListener("ndd-language", sync)
    }
  }, [])
  return {
    value,
    choose: (next: Language) => {
      set(next)
      document.documentElement.dataset.language = next
      const stored = persist("language", next)
      const url = new URL(location.href)
      if (url.searchParams.has("lang")) {
        url.searchParams.set("lang", next)
        window.history.replaceState(null, "", url)
      }
      if (stored) window.dispatchEvent(new window.Event("ndd-language"))
    },
  }
}

export function LanguagePicker({ value, choose }: ReturnType<typeof useLanguage>) {
  return (
    <div className="language-picker" role="group" aria-label="React language">
      {(["tsx", "jsx"] as const).map((lang) => (
        <button
          key={lang}
          aria-pressed={lang === value}
          title={lang === "tsx" ? "TypeScript" : "JavaScript"}
          onClick={() => choose(lang)}
        >
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
