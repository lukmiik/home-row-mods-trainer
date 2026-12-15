import { describe, expect, it } from "vite-plus/test";
import {
  calculateAccuracy,
  calculateCpm,
  calculateMisfireRate,
  calculateWpm,
  computeMetrics,
} from "./metrics";

describe("metrics", () => {
  it("calculates WPM and CPM from correct characters and elapsed time", () => {
    expect(calculateCpm(250, 60_000)).toBe(250);
    expect(calculateWpm(250, 60_000)).toBe(50);
  });

  it("returns 0 WPM/CPM when elapsed time or characters are zero", () => {
    expect(calculateWpm(0, 60_000)).toBe(0);
    expect(calculateWpm(100, 0)).toBe(0);
    expect(calculateCpm(100, 0)).toBe(0);
  });

  it("calculates accuracy rounded to one decimal place", () => {
    expect(calculateAccuracy(95, 100)).toBe(95);
    expect(calculateAccuracy(2, 3)).toBe(66.7);
    expect(calculateAccuracy(0, 0)).toBe(100);
  });

  it("calculates misfire rate separately from regular typos", () => {
    expect(calculateMisfireRate(3, 100)).toBe(3);
    expect(calculateMisfireRate(1, 30)).toBe(3.3);
    expect(calculateMisfireRate(0, 50)).toBe(0);
  });

  it("computes the combined metrics object", () => {
    expect(
      computeMetrics({
        correctChars: 150,
        totalKeystrokes: 160,
        misfires: 4,
        elapsedMs: 30_000,
      }),
    ).toEqual({
      wpm: 60,
      cpm: 300,
      accuracy: 93.8,
      misfireRate: 2.5,
    });
  });
});
