const fs = require("fs");

function generateSummary(files) {
  return files.map((f) => {
    const s = fs.statSync(f);
    return {
      file: f,
      sizeKB: (s.size / 1024).toFixed(2),
      modified: s.mtime.toISOString(),
    };
  });
}

module.exports = { generateSummary };
