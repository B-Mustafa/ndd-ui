import { asJsx } from "./jsx.mjs"
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { join } from "node:path"

const root = fileURLToPath(new URL("../", import.meta.url))
const out = join(root, "public/r")
const check = process.argv.includes("--check")
const index = JSON.parse(await readFile(join(root, "registry.json"), "utf8"))
const jsxIndex = { ...index, items: [] }
const outputs = new Map([
  ["registry.json", index],
  ["jsx/registry.json", jsxIndex],
])

// Fail review builds on unexpected examples, including accidental private ZIP exports.
if (check) {
  const allowed = [
    "order-desk.tsx",
    "print-index.tsx",
    "studio-footer.tsx",
    "alpine-footer.tsx",
    "session-planner.tsx",

    "project-estimate.tsx",
    "feature-tour.tsx",
    "key-studio.tsx",
    "poster-hero.tsx",
    "faq.tsx",
    "launch.tsx",
    "portfolio.tsx",
    "pricing.tsx",
    "team.tsx",
  ]
  const examples = await readdir(join(root, "demo/examples"))
  for (const file of examples)
    if (!allowed.includes(file))
      throw new Error("Review new free example before publishing: " + file)
  for (const file of await readdir(join(root, "public"), { recursive: true })) {
    if (/\.(zip|gz|tar|jsx|tsx|map|sql)$|(?:^|\/)(private|pro|secure)\//i.test(file))
      throw new Error("Unapproved public file: " + file)
  }
}
// Only package files explicitly listed in the public catalog.
for (const item of index.items) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.name) || outputs.has(item.name + ".json")) {
    throw new Error("Invalid or duplicate component name " + item.name)
  }
  const [file] = item.files
  if (
    item.type !== "registry:ui" ||
    item.files.length !== 1 ||
    file.type !== "registry:ui" ||
    file.path !== "registry/ui/" + item.name + ".tsx"
  ) {
    throw new Error("Expected one matching public TSX file for " + item.name)
  }
  const content = await readFile(join(root, file.path), "utf8")
  outputs.set(item.name + ".json", {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    ...item,
    files: [{ ...file, content }],
  })
  const jsFile = { ...file, path: file.path.replace(/\.tsx$/, ".jsx") }
  jsxIndex.items.push({ ...item, files: [jsFile] })
  outputs.set("jsx/" + item.name + ".json", {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    ...item,
    files: [{ ...jsFile, content: await asJsx(content) }],
  })
}

if (!check) await mkdir(join(out, "jsx"), { recursive: true })
const obsolete = (await readdir(out, { recursive: true }))
  .map((file) => file.replaceAll("\\", "/"))
  .filter((file) => file !== "jsx" && !outputs.has(file))
if (obsolete.length) throw new Error("Review unexpected files in public/r: " + obsolete.join(", "))
for (const [name, data] of outputs) {
  const path = join(out, name)
  const serialized = JSON.stringify(data, null, 2) + "\n"
  if (check) {
    if ((await readFile(path, "utf8")) !== serialized) {
      throw new Error(name + " is out of date. Run npm run registry:build")
    }
  } else {
    await writeFile(path, serialized)
  }
}
console.log((check ? "Verified " : "Built ") + index.items.length + " components in TSX and JSX.")
