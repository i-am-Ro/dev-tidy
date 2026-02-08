const fs = require("fs");
const parser = require("@babel/parser");
const traverse = require("@babel/traverse").default;
const path = require("path");

function extractImports(file) {
  const code = fs.readFileSync(file, "utf-8");
  const ast = parser.parse(code, {
    sourceType: "module",
    plugins: ["typescript"],
  });

  const imports = [];

  traverse(ast, {
    ImportDeclaration({ node }) {
      imports.push(node.source.value);
    },
  });

  return imports;
}

function findUnusedFiles(allFiles, entryFiles = ["index.js"]) {
  const used = new Set();

  // Mark entry files as used
  entryFiles.forEach((e) => used.add(e));

  allFiles.forEach((file) => {
    extractImports(file).forEach((i) => {
      const clean = i.replace("./", "") + ".js";
      used.add(clean);
    });
  });

  return allFiles.filter((f) => {
    const base = f.split(/[\\/]/).pop();
    return !used.has(base);
  });
}

module.exports = { findUnusedFiles };
