import { defineConfig } from "vite"

export default defineConfig({
  plugins: [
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
