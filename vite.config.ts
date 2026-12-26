import { readFile } from "node:fs/promises"
import { asJsx } from "./scripts/jsx.mjs"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [
    {
      name: "ndd-jsx-source",
      enforce: "pre",
      async load(id) {
        const [file, query] = id.split("?")
        if (query !== "ndd-jsx" || !file.endsWith(".tsx")) return
        const text = await asJsx(await readFile(file, "utf8"), !file.includes("/demo/samples/"))
        return "export default " + JSON.stringify(text)
      },
    },
    {
      name: "ndd-pages",
      apply: "serve",
      async transformIndexHtml(html, context) {
        if (!context.server) return html
        const { render } = await context.server.ssrLoadModule("/demo/site.tsx")
        const path = new URL(context.originalUrl || "/", "http://localhost").pathname
        return render(html, path.replace(/\/$/, "") || "/", true)
      },
    },
  ],
})
