import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Ajv from "ajv/dist/2020.js";

function loadJson(path) {
  return JSON.parse(readFileSync(path, "utf-8"));
}

test("example JSON validates against schema", () => {
  const schema = loadJson("web-qa-triage/bug-report.schema.json");
  const example = loadJson("web-qa-triage/bug-report-schema.example.json");

  const ajv = new Ajv({ allErrors: true, strict: true, allowUnionTypes: true });
  const validate = ajv.compile(schema);
  const ok = validate(example);

  if (!ok) {
    const errs =
      validate.errors?.map((e) => `${e.instancePath || "(root)"}: ${e.message}`) || [];
    throw new Error(`Schema validation failed:\n${errs.join("\n")}`);
  }

  assert.equal(ok, true);
});

