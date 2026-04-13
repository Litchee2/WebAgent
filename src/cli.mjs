#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { locateBrowseBinary } from "./browse-locate.mjs";

function usage() {
  return `WebAgent (web automation wrapper)

Usage:
  web-agent help
  web-agent status
  web-agent which-browse

Notes:
  - This tool reuses gstack's 'browse' binary.
  - For actual automation workflows, use web-automation/SKILL.md or web-qa-triage/SKILL.md.
`;
}

function main(argv) {
  const args = argv.slice(2).filter(Boolean);
  const cmd = args[0] || "help";

  if (cmd === "help" || cmd === "--help" || cmd === "-h") {
    process.stdout.write(usage());
    process.exit(0);
  }

  const browse = locateBrowseBinary();
  if (cmd === "which-browse") {
    if (!browse) {
      process.stderr.write("browse: NOT FOUND\n");
      process.exit(1);
    }
    process.stdout.write(`${browse}\n`);
    process.exit(0);
  }

  if (!browse) {
    process.stderr.write(
      "ERROR: gstack browse binary not found.\n" +
        "Expected one of:\n" +
        "  - .claude/skills/gstack/browse/dist/browse (in your current repo)\n" +
        "  - ~/.claude/skills/gstack/browse/dist/browse (global install)\n"
    );
    process.exit(1);
  }

  if (cmd === "status" || cmd === "--status") {
    const p = spawnSync(browse, ["status"], { stdio: "inherit" });
    process.exit(p.status ?? 1);
  }

  process.stderr.write(`Unknown command: ${cmd}\n\n${usage()}`);
  process.exit(1);
}

main(process.argv);

