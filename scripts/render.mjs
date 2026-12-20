import { mkdir, readFile, writeFile } from "node:fs/promises"
import { dirname } from "node:path"
import { createServer } from "vite"

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
  appType: "custom",
})

try {
  const { origin, pages, render } = await server.ssrLoadModule("/demo/site.tsx")
  const template = await readFile("dist/index.html", "utf8")
  const preview = process.env.VERCEL_ENV === "preview"
  const urls = []
  const routes = new Set()
  for (const page of pages) {
    if (!/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(page.path) || routes.has(page.path)) {
      throw new Error("Invalid or duplicate page path " + page.path)
    }
    routes.add(page.path)
    const file = "dist" + (page.path === "/" ? "/index" : page.path) + ".html"
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, render(template, page.path, preview))
    if (!page.noindex) urls.push("  <url><loc>" + origin + page.path + "</loc></url>")
  }
  await writeFile(
    "dist/sitemap.xml",
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls,
      "</urlset>",
      "",
    ].join("\n"),
  )
  await writeFile(
    "dist/robots.txt",
    "User-agent: *\nAllow: /\n\nSitemap: " + origin + "/sitemap.xml\n",
  )
  console.log("Rendered %d pages, %d sitemap URLs", routes.size, urls.length)
} finally {
  await server.close()
}
