import type { DrillResult } from "@/types/drill";

const STORAGE_KEY = "hrm-trainer-results-v1";

export function loadResults(): DrillResult[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DrillResult[]) : [];
  } catch {
    return [];
  }
}

export function saveResult(result: DrillResult): DrillResult[] {
  const next = [...loadResults(), result];
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}

export function clearResults(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
  }
}
