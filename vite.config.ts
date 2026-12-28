import { readFile } from "node:fs/promises"
import { resolve, dirname } from "node:path"
import { asJsx } from "./scripts/jsx.mjs"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [
    {
      name: "ndd-copy-source",
      enforce: "pre",
      async load(id) {
        const [file, query] = id.split("?")
        if (!file.endsWith(".tsx")) return
        const desk = file.endsWith("/demo/examples/order-desk.tsx")
        if (query !== "ndd-jsx" && !(desk && query === "raw")) return
        let text = await readFile(file, "utf8")
        if (desk) {
          // The repo shares the actual table. The copy button ships a single React file.
          const path = resolve(dirname(file), "../../registry/ui/data-table.tsx")
          this.addWatchFile(path)
          const table = await readFile(path, "utf8")
          const localImport = /^import \{[^}]+\} from "\.\.\/\.\.\/registry\/ui\/data-table"$/m
          const start = table.indexOf("import ")
          if (!localImport.test(text) || start < 0)
            throw new Error("Check the order desk's standalone source")
          text = text.replace(localImport, () => table.slice(start).trim())
        }
        if (query === "ndd-jsx") text = await asJsx(text, !file.includes("/demo/samples/"))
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
