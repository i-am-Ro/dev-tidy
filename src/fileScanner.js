const fs = require("fs");
const path = require("path");

const VALID_EXT = [".js", ".ts"];

function scanFiles(dir, files = []) {
  for (const item of fs.readdirSync(dir)) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory() && item !== "node_modules") {
      scanFiles(fullPath, files);
    } else if (VALID_EXT.includes(path.extname(item))) {
      files.push(fullPath);
    }
  }
  return files;
}

module.exports = { scanFiles };
