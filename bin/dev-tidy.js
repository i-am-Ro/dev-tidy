#!/usr/bin/env node

const { program } = require("commander");
const chalk = require("chalk");
const { scanProject } = require("../index");

program
  .name("dev-tidy")
  .description("Clean and organize your JS/TS projects")
  .option("-p, --path <path>", "Project path", ".")
  .option("--unused-files", "Find unused files")
  .option("--delete-unused", "Delete unused files (dangerous)")
  .option("--dead-code", "Find unused variables/functions")
  .option("--dead-symbols", "Find unused variables/functions across files")
  .option("--delete-dead-symbols", "Remove unused variables/functions")
  .option("--fix-imports", "Auto sort imports")
  .option("--dry-run", "Preview changes without modifying files")
  .parse();

const options = program.opts();

scanProject(options)
  .then(() => {
    console.log(chalk.green("✔ Dev-Tidy completed"));
  })
  .catch((err) => {
    console.error(chalk.red(err.message));
    process.exit(1);
  });
