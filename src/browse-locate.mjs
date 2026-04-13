import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import os from "node:os";

export function locateBrowseBinary(cwd = process.cwd()) {
  const home = os.homedir();

  const candidates = [
    // Vendored inside a repo (common during development)
    resolve(cwd, ".claude", "skills", "gstack", "browse", "dist", "browse"),
    // Global install (most common)
    join(home, ".claude", "skills", "gstack", "browse", "dist", "browse"),
    // Fallback: on PATH
    "browse"
  ];

  for (const c of candidates) {
    try {
      if (c === "browse") return c;
      if (existsSync(c)) return c;
    } catch {
      // ignore
    }
  }

  return null;
}

