import test from "node:test"
import assert from "node:assert/strict"
import { parseTheme, initial, themeQuery, variables, stylesheet, onAccent } from "../demo/theme"
test("a shared theme reproduces the preview and exported CSS", () => {
  const theme = {
    ...initial,
    accent: "#1211ff",
    font: "mono",
    paper: "Sand",
    space: 18,
    radius: 0,
  } as const
  const query = themeQuery(theme, "stepper")
  assert.equal(new URLSearchParams(query).get("sample"), "stepper")
  const copy = parseTheme("?" + query)
  assert.deepEqual(copy, theme)
  for (const [name, value] of Object.entries(variables(theme)))
    assert.ok(stylesheet(copy).includes(name + ": " + value + ";"))
  assert.equal(onAccent("#ff7518"), "#000000")
  assert.equal(onAccent("#110044"), "#ffffff")
})
test("invalid and out-of-range query values never enter the exported CSS", () => {
  assert.deepEqual(
    parseTheme("?accent=ffffff%3Bcolor%3Ared&paper=constructor&font=__proto__&radius=-1&space=19"),
    initial,
  )
})
