import { describe, expect, it } from "vite-plus/test";
import { generateItems } from "./session";

describe("generateItems", () => {
  it("returns the requested number of items from the pool", () => {
    const pool = ["flask", "ask", "sad", "glad"];
    const result = generateItems(pool, 30);

    expect(result).toHaveLength(30);
    for (const item of result) {
      expect(pool).toContain(item);
    }
  });

  it("avoids immediate consecutive duplicates when pool has multiple items", () => {
    const pool = ["a", "b", "c"];
    // Always returns 0 to force collisions and verify de-duplication
    const result = generateItems(pool, 10, () => 0);

    expect(result).toHaveLength(10);
    for (let i = 1; i < result.length; i++) {
      expect(result[i]).not.toBe(result[i - 1]);
    }
  });

  it("handles empty pools and zero count gracefully", () => {
    expect(generateItems([], 10)).toEqual([]);
    expect(generateItems(["ask"], 0)).toEqual([]);
    expect(generateItems(["ask"], 3)).toEqual(["ask", "ask", "ask"]);
  });
});
