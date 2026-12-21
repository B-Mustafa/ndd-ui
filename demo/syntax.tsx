import Prism from "prismjs"
import "prismjs/components/prism-typescript"
import "prismjs/components/prism-jsx"
import "prismjs/components/prism-tsx"
import "prismjs/components/prism-bash"

Prism.manual = true

// Render tokens as ordinary React text. No markup from a snippet is executed.
function tokens(value: Prism.TokenStream): React.ReactNode {
  if (typeof value === "string") return value
  if (Array.isArray(value))
    return value.map((part, i) =>
      typeof part === "string" ? (
        part
      ) : (
        <span key={i} className={"tok-" + part.type}>
          {tokens(part.content)}
        </span>
      ),
    )
  return <span className={"tok-" + value.type}>{tokens(value.content)}</span>
}

export function highlight(text: string, lang = "tsx") {
  const grammar = Prism.languages[lang === "sh" ? "bash" : lang]
  return grammar ? tokens(Prism.tokenize(text, grammar)) : text
}
