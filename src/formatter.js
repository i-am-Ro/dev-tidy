function sortImports(code) {
  const lines = code.split("\n");
  const imports = lines.filter((l) => l.startsWith("import"));
  const others = lines.filter((l) => !l.startsWith("import"));

  imports.sort((a, b) => a.localeCompare(b));

  return [...imports, "", ...others].join("\n");
}

module.exports = { sortImports };
