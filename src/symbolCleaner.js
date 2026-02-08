const fs = require("fs");
const parser = require("@babel/parser");
const traverse = require("@babel/traverse").default;
const generate = require("@babel/generator").default;

function removeSymbolsFromFile(file, symbols) {
  const code = fs.readFileSync(file, "utf-8");

  const ast = parser.parse(code, {
    sourceType: "module",
    plugins: ["typescript"]
  });

  traverse(ast, {
    ExportNamedDeclaration(path) {
      const decl = path.node.declaration;

      if (!decl) return;

      // export function foo() {}
      if (
        decl.type === "FunctionDeclaration" &&
        symbols.includes(decl.id.name)
      ) {
        path.remove();
      }

      // export const foo = ...
      if (
        decl.type === "VariableDeclaration"
      ) {
        decl.declarations = decl.declarations.filter(
          (d) => !symbols.includes(d.id.name)
        );

        if (decl.declarations.length === 0) {
          path.remove();
        }
      }
    },

    FunctionDeclaration(path) {
      if (
        path.parent.type !== "ExportNamedDeclaration" &&
        symbols.includes(path.node.id.name)
      ) {
        path.remove();
      }
    },

    VariableDeclaration(path) {
      if (path.parent.type === "ExportNamedDeclaration") return;

      path.node.declarations = path.node.declarations.filter(
        (d) => !symbols.includes(d.id.name)
      );

      if (path.node.declarations.length === 0) {
        path.remove();
      }
    }
  });

  const output = generate(ast, { retainLines: true }).code;
  fs.writeFileSync(file, output);
}

module.exports = { removeSymbolsFromFile };
