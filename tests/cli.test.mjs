import { test } from "node:test"
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const bin = fileURLToPath(new URL("../bin/ndd-ui.mjs", import.meta.url))
const catalog = JSON.parse(readFileSync(new URL("../registry.json", import.meta.url), "utf8"))
const license = readFileSync(new URL("../LICENSE", import.meta.url), "utf8").trim()
function setup(t) {
  const cwd = mkdtempSync(join(tmpdir(), "ndd-ui-"))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  return {
    path: (...parts) => join(cwd, ...parts),
    run: (...args) => spawnSync(process.execPath, [bin, ...args], { cwd, encoding: "utf8" }),
  }
}
test("listing and dry runs never create project files", (t) => {
  const { run, path } = setup(t)
  const list = run("list")
  assert.equal(list.status, 0)
  for (const item of catalog.items) assert.ok(list.stdout.includes(item.name))
  assert.match(run("add", "silk-field", "--dry-run").stdout, /Would add/)
  assert.ok(!existsSync(path("components")))
})
test("all entries match source, include the license and install idempotently under src", (t) => {
  const { run, path } = setup(t)
  mkdirSync(path("src"))
  const args = ["add", ...catalog.items.map((i) => i.name)]
  const result = run(...args)
  assert.equal(result.status, 0, result.stderr)
  for (const item of catalog.items) {
    const content = readFileSync(path("src/components/ui", item.name + ".tsx"), "utf8")
    assert.equal(
      content,
      readFileSync(new URL("../" + item.files[0].path, import.meta.url), "utf8"),
    )
    assert.ok(content.includes(license))
  }
  assert.match(run(...args).stdout, /Unchanged/)
})
test("custom output, duplicate names, conflicts and unknown names", (t) => {
  const { run, path } = setup(t)
  assert.equal(run("add", "glow-button", "glow-button", "--dir", "ui").status, 0)
  const original = path("ui/glow-button.tsx")
  writeFileSync(original, "custom button")
  assert.notEqual(run("add", "silk-field", "glow-button", "--dir", "ui").status, 0)
  assert.equal(readFileSync(original, "utf8"), "custom button")
  assert.ok(!existsSync(path("ui/silk-field.tsx")))
  assert.notEqual(run("add", "silk-field", "unknown").status, 0)
  assert.ok(!existsSync(path("components")))
})
test("rejects unsafe destinations and file links", (t) => {
  const { run, path } = setup(t)
  for (const dir of [
    "../bad",
    "x/../../bad",
    "C:\\bad",
    "/tmp/bad",
    ".git",
    "node_modules/pkg",
    "..\\bad",
    "",
  ]) {
    assert.notEqual(run("add", "silk-field", "--dry-run", "--dir", dir).status, 0)
  }
  mkdirSync(path("safe"))
  symlinkSync(path("safe"), path("link"), "junction")
  assert.notEqual(run("add", "silk-field", "--dir", "link/ui").status, 0)
  assert.ok(!existsSync(path("safe/ui")))
  if (process.platform !== "win32") {
    symlinkSync(path("new"), path("safe/silk-field.tsx"))
    assert.notEqual(run("add", "silk-field", "--dir", "safe").status, 0)
    assert.ok(!existsSync(path("new")))
  }
})

test("JSX installs match the JavaScript registry, keep MIT and reject ambiguous imports", (t) => {
  const { run, path } = setup(t)
  const args = ["add", "--jsx", ...catalog.items.map((i) => i.name)]
  const result = run(...args)
  assert.equal(result.status, 0, result.stderr)
  for (const item of catalog.items) {
    const output = path("components/ui", item.name)
    const content = readFileSync(output + ".jsx", "utf8")
    const entry = JSON.parse(
      readFileSync(new URL("../public/r/jsx/" + item.name + ".json", import.meta.url), "utf8"),
    )
    assert.equal(content, entry.files[0].content)
    assert.ok(content.includes(license))
    assert.match(content, /^"use client"/)
    assert.ok(!existsSync(output + ".tsx"))
  }
  assert.match(run(...args).stdout, /Unchanged/)
  assert.notEqual(run("add", "stepper", "--tsx").status, 0)
  assert.notEqual(run("add", "stepper", "--tsx", "--jsx", "--dir", "other").status, 0)
  assert.ok(!existsSync(path("other")))
})
