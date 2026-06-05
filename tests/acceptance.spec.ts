import { test, expect, Page } from "@playwright/test";

/**
 * Behavioral acceptance tests for the AI Meeting Notes Summarizer.
 * One test() block per PRD acceptance criterion, plus the mandatory BYOK gate.
 *
 * The LLM is stubbed via the "mock" provider sentinel seeded into localStorage,
 * so tests never need a real API key (lib/llm.ts branches on provider === "mock").
 */

const SAMPLE_NOTES =
  "Standup: Ana shipped the auth flow. Ben is blocked on the Stripe webhook. " +
  "We agreed to cut billing from the MVP and demo on Friday. Carla will draft the launch email.";

// A deterministic, recognizable action item the mock LLM always emits.
const MOCK_ACTION_ITEM = "Share the meeting notes with all attendees";

async function seedMockKey(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "byok",
      JSON.stringify({ provider: "mock", apiKey: "test", model: "mock" }),
    );
  });
}

async function login(page: Page, email: string) {
  await page.goto("/login");
  await page.fill('input[name="email"]', email);
  await page.click('button:has-text("Send magic link")');
  await page.click('[data-testid="magic-link"]');
  await page.waitForURL("**/dashboard");
}

async function summarize(page: Page, notes: string) {
  await page.fill('[data-testid="notes-input"]', notes);
  await page.click('[data-testid="summarize-btn"]');
  // The freshly created summary appears in the list.
  await expect(page.locator('[data-testid="summary-item"]').first()).toBeVisible({
    timeout: 15_000,
  });
}

// Criterion 1: A new visitor can sign in via emailed magic link and reach a private dashboard.
test("criterion 1: magic-link sign-in reaches the private dashboard", async ({ page }) => {
  // Unauthenticated access to a private route is redirected to login.
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);

  await login(page, "alice@example.com");
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByRole("heading", { name: /dashboard/i })).toBeVisible();
  // The signed-in identity is shown.
  await expect(page.getByTestId("user-email")).toHaveText("alice@example.com");
});

// Criterion 2: Pasting text + Summarize returns an AI summary + action items within
// seconds, with a visible loading state.
test("criterion 2: summarize returns summary + action items with a loading state", async ({
  page,
}) => {
  await seedMockKey(page);
  await login(page, "alice@example.com");

  await page.fill('[data-testid="notes-input"]', SAMPLE_NOTES);
  await page.click('[data-testid="summarize-btn"]');

  // Visible loading state while the summary is generated.
  await expect(page.locator('[data-testid="summarizing"]')).toBeVisible();

  // Result lands and is openable.
  await expect(page.locator('[data-testid="summary-item"]').first()).toBeVisible({
    timeout: 15_000,
  });
  await page.locator('[data-testid="summary-item"]').first().click();

  await expect(page.getByRole("heading", { name: /summary/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /action items/i })).toBeVisible();
  await expect(page.getByText(MOCK_ACTION_ITEM)).toBeVisible();
});

// Criterion 3: Generated summaries persist and reappear after refresh / re-login.
test("criterion 3: summaries persist across refresh and re-login", async ({ page }) => {
  await seedMockKey(page);
  await login(page, "alice@example.com");
  await summarize(page, SAMPLE_NOTES);

  const countAfterCreate = await page.locator('[data-testid="summary-item"]').count();
  expect(countAfterCreate).toBeGreaterThan(0);

  // Survives a hard refresh.
  await page.reload();
  await expect(page.locator('[data-testid="summary-item"]').first()).toBeVisible();
  expect(await page.locator('[data-testid="summary-item"]').count()).toBe(countAfterCreate);

  // Survives logout + re-login as the same user.
  await page.click('[data-testid="logout-btn"]');
  await expect(page).toHaveURL(/\/login/);
  await login(page, "alice@example.com");
  await expect(page.locator('[data-testid="summary-item"]').first()).toBeVisible();
  expect(await page.locator('[data-testid="summary-item"]').count()).toBe(countAfterCreate);
});

// Criterion 4: The UI is responsive (mobile + desktop) and handles empty/error input gracefully.
test("criterion 4: responsive layout and graceful empty-input handling", async ({ page }) => {
  await seedMockKey(page);
  await login(page, "alice@example.com");

  // Empty input is rejected with a friendly message and creates nothing new.
  const beforeCount = await page.locator('[data-testid="summary-item"]').count();
  await page.fill('[data-testid="notes-input"]', "   ");
  await page.click('[data-testid="summarize-btn"]');
  await expect(page.getByText(/paste some notes/i)).toBeVisible();
  await expect(page.locator('[data-testid="summary-item"]')).toHaveCount(beforeCount);

  // Mobile viewport: core controls remain visible and usable.
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(page.locator('[data-testid="notes-input"]')).toBeVisible();
  await expect(page.locator('[data-testid="summarize-btn"]')).toBeVisible();
});

// Criterion 5: Another logged-in user cannot see the first user's summaries.
test("criterion 5: summaries are private per user", async ({ page }) => {
  await seedMockKey(page);

  // Alice creates a summary and grabs its detail URL.
  await login(page, "alice@example.com");
  await summarize(page, SAMPLE_NOTES);
  await page.locator('[data-testid="summary-item"]').first().click();
  await expect(page.getByRole("heading", { name: /action items/i })).toBeVisible();
  const aliceSummaryUrl = page.url();

  // Bob logs in fresh — he must see none of Alice's summaries.
  await page.goto("/dashboard");
  await page.click('[data-testid="logout-btn"]');
  await login(page, "bob@example.com");
  await expect(page.locator('[data-testid="summary-item"]')).toHaveCount(0);

  // Bob cannot open Alice's summary by direct URL.
  await page.goto(aliceSummaryUrl);
  await expect(page.getByText(MOCK_ACTION_ITEM)).toHaveCount(0);
});

// BYOK gate (mandatory): no key → AI disabled with the inline hint visible.
test("byok gate: without a key the summarize action is gated with a hint", async ({ page }) => {
  // No seedMockKey here — visitor has no provider configured.
  await login(page, "carol@example.com");

  await expect(
    page.getByText(/Choose a provider and paste your API key in Settings/i),
  ).toBeVisible();
  await expect(page.locator('[data-testid="summarize-btn"]')).toBeDisabled();
});
