#!/usr/bin/env node
import { readFileSync } from "node:fs";
import Ajv from "ajv/dist/2020.js";

function die(msg) {
  process.stderr.write(msg.endsWith("\n") ? msg : msg + "\n");
  process.exit(1);
}

function loadJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf-8"));
  } catch (err) {
    die(`Failed to read/parse JSON: ${path}\n${err?.message ?? String(err)}`);
  }
}

function main(argv) {
  const args = argv.slice(2);
  const targetPath = args[0];
  if (!targetPath) {
    die("Usage: node src/bug-report/validate.mjs <report.json>");
  }

  const report = loadJson(targetPath);
  const schema = loadJson("web-qa-triage/bug-report.schema.json");

  const ajv = new Ajv({ allErrors: true, strict: true, allowUnionTypes: true });
  const validate = ajv.compile(schema);
  const ok = validate(report);

  if (!ok) {
    const errors = validate.errors || [];
    const formatted = errors
      .slice(0, 50)
      .map((e) => `- ${e.instancePath || "(root)"}: ${e.message ?? "invalid"}`)
      .join("\n");
    die(`Bug report JSON failed schema validation:\n${formatted}`);
  }

  process.stdout.write("OK\n");
}

main(process.argv);

