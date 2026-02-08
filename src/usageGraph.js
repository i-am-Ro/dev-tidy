const fs = require("fs");
const parser = require("@babel/parser");
const traverse = require("@babel/traverse").default;

function buildUsageGraph(files) {
  const declared = new Map(); // file → Set(symbols)
  const used = new Set();

  files.forEach((file) => {
    const code = fs.readFileSync(file, "utf-8");

    const ast = parser.parse(code, {
      sourceType: "module",
      plugins: ["typescript"]
    });

    traverse(ast, {
      // declarations
      FunctionDeclaration({ node }) {
        if (!declared.has(file)) declared.set(file, new Set());
        declared.get(file).add(node.id.name);
      },
      VariableDeclarator({ node }) {
        if (!declared.has(file)) declared.set(file, new Set());
        declared.get(file).add(node.id.name);
      },

      // usages
      Identifier({ node, parent }) {
        // ignore declaration identifiers
        if (
          parent.type === "FunctionDeclaration" ||
          parent.type === "VariableDeclarator"
        )
          return;

        used.add(node.name);
      },

      ImportSpecifier({ node }) {
        used.add(node.local.name);
      },
      ImportDefaultSpecifier({ node }) {
        used.add(node.local.name);
      }
    });
  });

  return { declared, used };
}

module.exports = { buildUsageGraph };
