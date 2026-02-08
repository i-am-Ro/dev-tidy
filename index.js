const fs = require("fs");
const path = require("path");
const chalk = require("chalk");

const { scanFiles } = require("./src/fileScanner");
const { findUnusedFiles } = require("./src/importAnalyzer");
const { findDeadCode } = require("./src/deadCodeAnalyzer");
const { sortImports } = require("./src/formatter");
const { generateSummary } = require("./src/summary");
const { buildUsageGraph } = require("./src/usageGraph");
const { removeSymbolsFromFile } = require("./src/symbolCleaner");

async function scanProject(options) {
  const projectPath = options.path || ".";
  const files = scanFiles(projectPath);

  // 👇 treat entry files as used (VERY IMPORTANT)
  const entryFiles = ["index.js", "main.js", "app.js"];

  /* -------------------- UNUSED FILES -------------------- */
  if (options.unusedFiles) {
    const unused = findUnusedFiles(files, entryFiles);

    if (!unused.length) {
      console.log(chalk.green("\nNo unused files found"));
    } else {
      console.log(chalk.yellow("\nUnused files:"));
      unused.forEach((f) => console.log("  ", chalk.gray(path.basename(f))));

      // 🧪 DRY RUN MODE
      if (options.dryRun) {
        console.log(chalk.cyan("\n[Dry Run] No files were deleted."));
      }

      // 💥 DELETE MODE (explicit)
      if (options.deleteUnused) {
        console.log(chalk.red("\nDeleting unused files:"));
        unused.forEach((file) => {
          fs.unlinkSync(file);
          console.log("  Deleted:", chalk.red(path.basename(file)));
        });
      }

      // ⚠️ Safety notice
      if (!options.dryRun && !options.deleteUnused) {
        console.log(
          chalk.yellow(
            "\n⚠ Files NOT deleted. Use --delete-unused to remove them."
          )
        );
      }
    }
  }

  /* -------------------- DEAD CODE -------------------- */
  if (options.deadCode) {
    console.log(chalk.red("\nDead code report:"));

    let found = false;
    files.forEach((f) => {
      const dead = findDeadCode(f);
      if (dead.length) {
        found = true;
        console.log(
          chalk.red(`  ${path.basename(f)}:`),
          chalk.gray(dead.join(", "))
        );
      }
    });

    if (!found) {
      console.log(chalk.green("  No dead code found"));
    }
  }

  /* -------------------- FIX IMPORTS -------------------- */
  if (options.fixImports) {
    files.forEach((f) => {
      const content = fs.readFileSync(f, "utf-8");
      const updated = sortImports(content);

      if (updated !== content) {
        fs.writeFileSync(f, updated);
      }
    });
    console.log(chalk.green("\n✔ Imports sorted"));
  }

  // clearner

  if (options.deadSymbols) {
  const { declared, used } = buildUsageGraph(files);

  console.log(chalk.red("\nDead symbols report:"));

  declared.forEach((symbols, file) => {
    const dead = [...symbols].filter(
      (s) => !used.has(s)
    );

    if (!dead.length) return;

    console.log(
      chalk.red(`  ${path.basename(file)}:`),
      chalk.gray(dead.join(", "))
    );

    if (options.dryRun) {
      console.log(chalk.cyan("    [Dry Run] Not removed"));
    }

    if (options.deleteDeadSymbols) {
      removeSymbolsFromFile(file, dead);
      console.log(
        chalk.red("    Removed unused symbols")
      );
    }
  });
}


  /* -------------------- SUMMARY -------------------- */
  // 🧹 Remove deleted files from summary
  const existingFiles = files.filter((f) => fs.existsSync(f));

  console.log(chalk.cyan("\nProject Summary:"));
  console.table(generateSummary(existingFiles));
}

module.exports = { scanProject };
