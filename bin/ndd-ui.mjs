#!/usr/bin/env node
// NDD UI by NDD Studio. SPDX-License-Identifier: MIT
import { readFileSync, lstatSync, mkdirSync, writeFileSync } from "node:fs"
import { join, posix, win32 } from "node:path"

const readJSON = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"))
const { version } = readJSON("../package.json")
const { items } = readJSON("../public/r/registry.json")
const catalog = new Map(items.map((item) => [item.name, item]))
const usage = `NDD UI v${version} · React components by NDD Studio

  ndd-ui list
  ndd-ui add <component> [more components] [--jsx | --tsx] [--dir <directory>] [--dry-run]

Run in your React project. Files go to src/components/ui if src exists,
or components/ui otherwise. Existing customizations are never replaced.

  ndd-ui add silk-field
  ndd-ui add contour-knot --jsx
  ndd-ui add section-menu glow-button --dir src/ui --dry-run`

const info = (path) => lstatSync(path, { throwIfNoEntry: false })

function parse(args) {
  const names = new Set()
  const src = info("src")
  let dir = src?.isDirectory() || src?.isSymbolicLink() ? "src/components/ui" : "components/ui"
  let preview = false
  let language
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === "--dry-run") preview = true
    else if (arg === "--jsx" || arg === "--tsx") {
      if (language && language !== arg.slice(2)) throw new Error("Choose either --jsx or --tsx.")
      language = arg.slice(2)
    } else if (arg === "--dir") {
      dir = args[++i]
      if (!dir || dir.startsWith("-")) throw new Error("Provide a directory after --dir.")
    } else if (arg.startsWith("-")) throw new Error("Unknown option " + arg)
    else if (!catalog.has(arg))
      throw new Error("Unknown component " + arg + ". Run list for available names.")
    else names.add(arg)
  }
  if (!names.size) throw new Error("Choose at least one component. Run list for available names.")
  const chunks = dir.split(/[\\/]+/).filter((part) => part && part !== ".")
  if (
    !dir.trim() ||
    posix.isAbsolute(dir) ||
    win32.parse(dir).root ||
    chunks.some(
      (part) =>
        part === ".." || /[:\x00-\x1f]|[. ]$/.test(part) || /^(?:\.git|node_modules)$/i.test(part),
    )
  ) {
    throw new Error(
      "Use a project-relative directory without parent traversal or reserved folders.",
    )
  }
  return { names, chunks, preview, language: language ?? "tsx" }
}

function add(args) {
  const { names, chunks, preview, language } = parse(args)
  let dir = "."
  for (const part of chunks) {
    dir = join(dir, part)
    const stat = info(dir)
    if (stat && (stat.isSymbolicLink() || !stat.isDirectory())) {
      throw new Error("Expected an ordinary directory at " + dir)
    }
  }
  // Check every destination first so a known conflict never causes a partial install.
  const plan = Array.from(names, (name) => {
    if (!/^[a-z0-9-]+$/.test(name)) throw new Error("Invalid component name.")
    const item = readJSON(`../public/r/${language === "jsx" ? "jsx/" : ""}${name}.json`)
    const file = item.files[0]
    if (
      item.name !== name ||
      item.files.length !== 1 ||
      file.type !== "registry:ui" ||
      file.path !== `registry/ui/${name}.${language}` ||
      !file.content?.trim()
    ) {
      throw new Error("Invalid registry entry for " + name)
    }
    const path = join(dir, name + "." + language)
    const alternate = join(dir, name + (language === "jsx" ? ".tsx" : ".jsx"))
    if (info(alternate))
      throw new Error(
        "Conflict at " + alternate + ". Choose another --dir or review the existing version.",
      )
    const existing = info(path)
    if (
      existing &&
      (!existing.isFile() ||
        existing.isSymbolicLink() ||
        readFileSync(path, "utf8").replace(/\r\n/g, "\n") !== file.content.replace(/\r\n/g, "\n"))
    ) {
      throw new Error(`Conflict at ${path}. Choose another --dir or merge your edits manually.`)
    }
    return { path, content: file.content, exists: !!existing }
  })

  if (!preview) mkdirSync(dir, { recursive: true })
  for (const { path, content, exists } of plan) {
    if (exists) console.log("Unchanged   " + path)
    else if (preview) console.log("Would add   " + path)
    else {
      writeFileSync(path, content, { flag: "wx" })
      console.log("Added       " + path)
    }
  }
}

function run([command, ...args]) {
  if (!command || command === "--help" || command === "-h" || args.includes("--help"))
    return console.log(usage)
  if (command === "--version" || command === "-v") return console.log(version)
  if (command === "add") return add(args)
  if (command === "list" && !args.length) {
    for (const item of items) console.log(item.name.padEnd(18) + item.description)
    return
  }
  throw new Error("Invalid command. Run --help for usage.")
}

try {
  run(process.argv.slice(2))
} catch (error) {
  console.error("NDD UI: " + error.message)
  process.exitCode = 1
}
