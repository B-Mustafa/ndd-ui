import { mkdir, readFile, readdir, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { join } from "node:path"

const root = fileURLToPath(new URL("../", import.meta.url))
const out = join(root, "public/r")
const check = process.argv.includes("--check")
const index = JSON.parse(await readFile(join(root, "registry.json"), "utf8"))
const outputs = new Map([["registry.json", index]])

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
}

if (!check) await mkdir(out, { recursive: true })
const obsolete = (await readdir(out)).filter((file) => !outputs.has(file))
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
console.log((check ? "Verified " : "Built ") + index.items.length + " registry items.")
