/**
 * Boot check: loads the server entry graph with plain Node, no bundler and no
 * database, so a missing import or duplicate declaration fails on its own line.
 */
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const appUrl = new URL("../app.js", import.meta.url).href;

describe("API boot", () => {
  it("imports and builds the app under plain Node", () => {
    const out = execFileSync(
      process.execPath,
      ["--input-type=module", "-e", `const { buildApp } = await import(${JSON.stringify(appUrl)}); buildApp(); console.log("booted"); process.exit(0);`],
      { cwd: fileURLToPath(new URL("../..", import.meta.url)), encoding: "utf8", timeout: 20_000 }
    );
    expect(out).toContain("booted");
  }, 25_000);
});
