const fs = require("fs");
const parser = require("@babel/parser");
const traverse = require("@babel/traverse").default;

function findDeadCode(file) {
  const code = fs.readFileSync(file, "utf-8");

  const ast = parser.parse(code, {
    sourceType: "module",
    plugins: ["typescript"],
  });

  const declared = new Set();
  const referenced = new Set();
  const exported = new Set();

  traverse(ast, {
    // Track exports
    ExportNamedDeclaration({ node }) {
      if (node.declaration) {
        if (node.declaration.id) {
          exported.add(node.declaration.id.name);
        }
      }
    },

    FunctionDeclaration({ node }) {
      declared.add(node.id.name);
    },

    VariableDeclarator({ node }) {
      declared.add(node.id.name);
    },

    CallExpression({ node }) {
      if (node.callee.type === "Identifier") {
        referenced.add(node.callee.name);
      }
    },

    ImportSpecifier({ node }) {
      referenced.add(node.local.name);
    },
    ImportDefaultSpecifier({ node }) {
      referenced.add(node.local.name);
    },
  });

  return [...declared].filter(
    (name) => !referenced.has(name) && !exported.has(name)
  );
}

module.exports = { findDeadCode };
