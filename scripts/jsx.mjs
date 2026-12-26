// Use the TypeScript compiler, preserving JSX, directives, comments and module exports.
// This only runs during development or generation, never in the published installer.
import ts from "typescript"
import { format } from "prettier"
export async function asJsx(text, requireNotice = true) {
  const { outputText, diagnostics } = ts.transpileModule(text, {
    fileName: "component.tsx",
    reportDiagnostics: true,
    compilerOptions: {
      jsx: ts.JsxEmit.Preserve,
      target: ts.ScriptTarget.ESNext,
      module: ts.ModuleKind.ESNext,
      newLine: ts.NewLineKind.LineFeed,
    },
  })
  if (diagnostics?.length)
    throw new Error(ts.flattenDiagnosticMessageText(diagnostics[0].messageText, "\n"))
  // A type-only first import can take its leading comment with it.
  const notice = text.match(/\/\*\s*MIT License[\s\S]*?\*\//)?.[0]
  const source =
    notice && !outputText.includes(notice)
      ? outputText.replace(/^("use client";)/, "$1\n\n" + notice + "\n")
      : outputText
  const result = await format(source, {
    parser: "babel",
    semi: false,
    printWidth: 100,
    trailingComma: "all",
  })
  if (requireNotice && (!notice || !result.includes(notice)))
    throw new Error("The MIT notice is missing from the JSX output")
  return result
}
