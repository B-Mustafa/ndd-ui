import { LanguagePicker, type useLanguage, type Language } from "./language"
import { useState } from "react"
import registry from "../registry.json"
import { type Entry } from "./catalog"
import { Icon } from "./icons"
import { notice } from "./preferences"

export function methods(id: string, lang: Language = "tsx") {
  return [
    {
      name: "NDD UI CLI",
      command: "npx github:B-Mustafa/ndd-ui add " + id + (lang === "jsx" ? " --jsx" : ""),
      note: "Use Node.js 22.12 or newer, npm and Git. Run this from your project root. The installer copies one file into src/components/ui or components/ui.",
    },
    {
      name: "shadcn",
      command:
        "npx shadcn@latest add " +
        registry.homepage +
        "/r/" +
        (lang === "jsx" ? "jsx/" : "") +
        id +
        ".json",
      note: "Use a project already configured for shadcn. The CLI places the file in your configured UI directory.",
    },
    {
      name: "Manual",
      command: "",
      note:
        "Save the full source as " +
        id +
        "." +
        lang +
        " in your UI folder. Keep the license notice at the top.",
    },
  ] as const
}

export function Installer({
  item,
  openCode,
  language,
}: {
  item: Entry
  language: ReturnType<typeof useLanguage>
  openCode: (source: boolean) => void
}) {
  const [selected, select] = useState(0)
  const choices = methods(item.id, language.value)
  const method = choices[selected]
  return (
    <div className="install-pane" tabIndex={0} aria-label="Installation options">
      <div>
        <div className="install-title">
          <h3>Install {item.label}</h3>
          <LanguagePicker {...language} />
        </div>
        <p className="requirements">
          React + {language.value === "jsx" ? "JavaScript" : "TypeScript"} <span>·</span> No extra
          runtime packages <span>·</span> MIT
        </p>
        <div className="method-tabs" role="group" aria-label="Installation method">
          {choices.map((option, i) => (
            <button key={option.name} aria-pressed={selected === i} onClick={() => select(i)}>
              {option.name}
            </button>
          ))}
        </div>
        <p>{method.note}</p>
        {method.command ? (
          <div className="command-line">
            <Icon name="terminal" size={18} />
            <code>{method.command}</code>
            <button
              className="ico"
              title="Copy command"
              aria-label="Copy command"
              onClick={async (e) => {
                const el = e.currentTarget.parentElement!.querySelector("code")!
                try {
                  await navigator.clipboard.writeText(method.command)
                  notice("Install command copied")
                } catch {
                  const range = document.createRange()
                  range.selectNodeContents(el)
                  window.getSelection()?.removeAllRanges()
                  window.getSelection()?.addRange(range)
                  notice("Command selected. Use Ctrl+C or ⌘C.")
                }
              }}
            >
              <Icon name="copy" />
            </button>
          </div>
        ) : (
          <button className="manual" onClick={() => openCode(true)}>
            Open source <Icon name="code" size={16} />
          </button>
        )}
        <p>Once installed, adjust the import path to match your project.</p>
        <button className="btn primary" onClick={() => openCode(false)}>
          View usage <Icon name="arrow" size={16} />
        </button>
      </div>
    </div>
  )
}
