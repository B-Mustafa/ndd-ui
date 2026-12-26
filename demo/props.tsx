// Build-time only. Read the same TypeScript files the registry ships.
import { readFileSync } from "node:fs"
import ts from "typescript"

function readProps(path: string) {
  const file = ts.createSourceFile(
    path,
    readFileSync(path, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  )
  const declaration = file.statements.find(
    (node): node is ts.InterfaceDeclaration | ts.TypeAliasDeclaration =>
      (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) &&
      node.name.text.endsWith("Props"),
  )
  if (!declaration) throw new Error("No props declaration in " + path)

  const name = declaration.name.text.slice(0, -5)
  const defaults = new Map<string, string>()
  function visit(node: ts.Node) {
    // Includes named functions passed to React.forwardRef.
    if (
      (ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node)) &&
      node.name?.text === name
    ) {
      const binding = node.parameters[0]?.name
      if (binding && ts.isObjectBindingPattern(binding)) {
        for (const entry of binding.elements) {
          if (entry.initializer)
            defaults.set((entry.propertyName ?? entry.name).getText(), entry.initializer.getText())
        }
      }
      return
    }
    ts.forEachChild(node, visit)
  }
  visit(file)

  const types = ts.isInterfaceDeclaration(declaration)
    ? [declaration]
    : ts.isIntersectionTypeNode(declaration.type)
      ? declaration.type.types
      : [declaration.type]
  const inherited = types
    .filter(ts.isTypeReferenceNode)
    .map((n) => n.getText().replace(/\s+/g, " "))
  const aliases = file.statements.filter(ts.isTypeAliasDeclaration).filter((a) => a !== declaration)
  const rows = types
    .flatMap((n) =>
      ts.isInterfaceDeclaration(n) || ts.isTypeLiteralNode(n) ? Array.from(n.members) : [],
    )
    .filter(ts.isPropertySignature)
    .map((prop) => {
      const key = prop.name.getText()
      const comment = ts.getJSDocCommentsAndTags(prop).find(ts.isJSDoc)?.comment
      const type = prop.type?.getText() ?? "unknown"
      return {
        key,
        type,
        required: !prop.questionToken,
        value: defaults.get(key),
        note: typeof comment === "string" ? comment : undefined,
        aliases: aliases
          .filter((a) => type.split(/\W+/).includes(a.name.text))
          .map((a) => a.getText()),
      }
    })
  if (!rows.length) throw new Error("No documented properties in " + path)
  return { rows, inherited }
}

export function PropReference({ path }: { path: string }) {
  const { rows, inherited } = readProps(path)
  return (
    <section className="prop-reference" aria-labelledby="props">
      <h2 id="props">Props</h2>
      {inherited.map((type) => (
        <p key={type}>
          Inherits <code>{type}</code>
        </p>
      ))}
      <table aria-label="Component props">
        <thead>
          <tr>
            <th scope="col">Prop</th>
            <th scope="col">Type</th>
            <th scope="col">Default</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ key, type, required, value, note, aliases }) => (
            <tr key={key}>
              <th scope="row">
                <code>{key}</code>
                {required && <small>Required</small>}
              </th>
              <td>
                <code>{type}</code>
                {aliases.map((a) => (
                  <code className="prop-alias" key={a}>
                    {a}
                  </code>
                ))}
                {note && <span>{note}</span>}
              </td>
              <td>{value === undefined ? "—" : <code>{value}</code>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
