import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * A `loading.tsx` anywhere under the admin panel wraps the editors in a Suspense boundary.
 * In production builds this left server-action saves stuck on "Saving…" (the data saved,
 * but the confirmation never appeared). It was removed on 2026-12-06 and was later found
 * restored by OneDrive sync, so this test guards against it coming back.
 */
describe("admin panel structure", () => {
  it("has no loading.tsx (breaks the save confirmation in production)", () => {
    const root = path.resolve(import.meta.dirname, "../../src/app/admin");
    const found: string[] = [];
    const walk = (dir: string) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (/^loading\.(t|j)sx?$/.test(e.name)) found.push(path.relative(root, p));
      }
    };
    if (existsSync(root)) walk(root);
    expect(found).toEqual([]);
  });
});
