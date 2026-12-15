import { beforeEach, describe, expect, it } from "vite-plus/test";
import { clearResults, loadResults, saveResult } from "./stats";

describe("stats storage", () => {
  beforeEach(() => {
    clearResults();
  });

  it("starts empty and persists saved drill results", () => {
    expect(loadResults()).toEqual([]);

    const sample = {
      id: "run-1",
      drillId: "rolls" as const,
      mode: "count" as const,
      target: 30,
      wpm: 62,
      cpm: 310,
      accuracy: 96.5,
      misfireRate: 1.2,
      completedAt: "2026-12-06T21:00:00.000Z",
    };

    const updated = saveResult(sample);
    expect(updated).toEqual([sample]);
    expect(loadResults()).toEqual([sample]);
  });

  it("clears stored results", () => {
    saveResult({
      id: "run-2",
      drillId: "mods",
      mode: "time",
      target: 30,
      wpm: 45,
      cpm: 225,
      accuracy: 92,
      misfireRate: 2.0,
      completedAt: "2026-12-06T21:05:00.000Z",
    });

    clearResults();
    expect(loadResults()).toEqual([]);
  });
});
