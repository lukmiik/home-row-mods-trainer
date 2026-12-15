import { expect, test } from "@playwright/test";

test.describe("Home Row Mods Trainer", () => {
  test("loads with Mixed (1–7) drill and 30 count selected by default", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Mixed (1–7)" })).toBeVisible();
    await expect(page.getByRole("button", { name: "count", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByRole("button", { name: "30", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByTestId("chord-stream")).toBeVisible();
  });

  test("navigates drills and enters/exits active state purely with the keyboard", async ({
    page,
  }) => {
    await page.goto("/");

    // Press "1" to jump to Rolls (flow drill)
    await page.keyboard.press("1");
    await expect(page.getByRole("heading", { name: "Rolls" })).toBeVisible();
    await expect(page.getByTestId("flow-stream")).toBeVisible();

    // Press Enter to start the drill — hidden input takes focus (keeps Vimium C in insert mode)
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("drill-stage")).toHaveAttribute("data-state", "active");
    await expect(page.getByLabel("Typing input")).toBeFocused();

    // Single Esc stays in the active drill (so Esc can be used inside Vim/Nav drills)
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("drill-stage")).toHaveAttribute("data-state", "active");

    // While active, Alt+S must NOT leave the drill
    await page.keyboard.press("Alt+s");
    await expect(page.getByRole("heading", { name: "Rolls" })).toBeVisible();

    // Alt+Esc exits back to menu and blurs the hidden input
    await page.keyboard.press("Alt+Escape");
    await expect(page.getByTestId("drill-stage")).toHaveAttribute("data-state", "menu");
    await expect(page.getByLabel("Typing input")).not.toBeFocused();

    // Alt+S toggles between Trainer and Stats in menu state
    await page.keyboard.press("Alt+s");
    await expect(page.getByRole("heading", { name: "Stats" })).toBeVisible();

    await page.keyboard.press("Alt+s");
    await expect(page.getByRole("heading", { name: "Mixed (1–7)" })).toBeVisible();
  });

  test("switches between count and time modes", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "time", exact: true }).click();
    await expect(page.getByRole("button", { name: "15s", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "30s", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByRole("button", { name: "60s", exact: true })).toBeVisible();
  });

  test("types through the flow drill, fixes a typo with Backspace, and shows results", async ({
    page,
  }) => {
    await page.goto("/");
    await page.keyboard.press("1");
    await page.keyboard.press("Enter");

    const chars = page.getByTestId("flow-stream").locator("span");
    const firstChar = (await chars.nth(0).textContent()) ?? "";
    const secondChar = (await chars.nth(1).textContent()) ?? "";
    const wrongChar = secondChar === "z" ? "q" : "z";

    await page.keyboard.press(firstChar);
    await page.keyboard.press(wrongChar);

    await expect(chars.nth(0)).toHaveAttribute("data-char-state", "correct");
    await expect(chars.nth(1)).toHaveAttribute("data-char-state", "wrong");

    await page.keyboard.press("Backspace");
    await page.keyboard.press(secondChar);

    await expect(chars.nth(0)).toHaveAttribute("data-char-state", "correct");
    await expect(chars.nth(1)).toHaveAttribute("data-char-state", "correct");
  });

  test("completes a 15-word drill, saves it to Stats, and clears history", async ({ page }) => {
    await page.goto("/");

    // Press 1 to jump to Rolls and change mode to 15-word
    await page.keyboard.press("1");
    await page.getByRole("button", { name: "15", exact: true }).click();
    await page.keyboard.press("Enter");

    // Type the full text
    const targetText = await page.getByTestId("flow-stream").textContent();
    if (targetText === null) {
      throw Error("Target text not on the page");
    }
    await page.keyboard.type(targetText);

    // Check results are visible
    await expect(page.getByTestId("results-summary")).toBeVisible();

    // Check data state is results
    await expect(page.getByTestId("drill-stage")).toHaveAttribute("data-state", "results");

    // Switch to stats and check that heading and clear history button are
    // visible
    await page.keyboard.press("Alt+s");
    await expect(page.getByRole("heading", { name: "Stats" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Clear history" })).toBeVisible();

    // reload page and check that clear history button and recent run row are still visible
    await page.reload();
    await page.keyboard.press("Alt+s");
    await expect(page.getByRole("heading", { name: "Stats" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Clear history" })).toBeVisible();
    await expect(page.getByTestId("recent-run-row")).toHaveCount(1);

    // Filter by Rolls -> still shows 1 run; filter by Mods -> shows 0 runs
    await page.getByRole("button", { name: "Rolls", exact: true }).click();
    await expect(page.getByTestId("recent-run-row")).toHaveCount(1);

    await page.getByRole("button", { name: "Mods", exact: true }).click();
    await expect(page.getByTestId("recent-run-row")).toHaveCount(0);

    await page.getByRole("button", { name: "All", exact: true }).click();
    await expect(page.getByTestId("recent-run-row")).toHaveCount(1);

    // Click clear history and check it's no longer visible
    await page.getByRole("button", { name: "Clear history" }).click();
    await expect(page.getByRole("button", { name: "Clear history" })).not.toBeVisible();
    await expect(page.getByTestId("recent-run-row")).toHaveCount(0);
  });

  test("detects HRM misfires in flow drills and plays chord drills with Backspace", async ({
    page,
  }) => {
    await page.goto("/");

    // 1. Flow drill misfire detection (accidental Ctrl+S mid-word)
    await page.keyboard.press("1");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Control+s");
    await expect(page.getByTestId("misfire-badge")).toContainText("Ctrl+S");

    // Exit back to menu
    await page.keyboard.press("Alt+Escape");

    // 2. Chord drill (F-Keys): wrong key -> error, Backspace -> retry -> correct
    await page.keyboard.press("7");
    await page.keyboard.press("Enter");

    const tokens = page.getByTestId("chord-stream").locator("kbd");
    const firstLabel = ((await tokens.nth(0).textContent()) ?? "").trim();

    // Press a wrong key ("a") -> token 0 becomes "error", token 1 becomes "active"
    await page.keyboard.press("a");
    await expect(tokens.nth(0)).toHaveAttribute("data-token-state", "error");
    await expect(tokens.nth(1)).toHaveAttribute("data-token-state", "active");

    // Backspace steps back to token 0
    await page.keyboard.press("Backspace");
    await expect(tokens.nth(0)).toHaveAttribute("data-token-state", "active");

    // Press the matching F-Key chord (convert label like "Ctrl+F5" -> "Control+F5")
    const playwrightKey = firstLabel.replace("Ctrl+", "Control+");
    await page.keyboard.press(playwrightKey);
    await expect(tokens.nth(0)).toHaveAttribute("data-token-state", "correct");
  });
});
