import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Bascule clair / sombre (PLAN D62). */
const bg = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const LIGHT_BG = "rgb(248, 250, 252)";
const DARK_BG = "rgb(15, 23, 42)";

test.describe("système clair", () => {
  test.use({ colorScheme: "light" });

  test("bascule vers le sombre, choix mémorisé au rechargement et entre pages", async ({
    page,
  }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Thème sombre" });
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(await bg(page)).toBe(LIGHT_BG);

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(await bg(page)).toBe(DARK_BG);

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(await bg(page)).toBe(DARK_BG);
    await page.getByRole("link", { name: "Boussole" }).click();
    await expect(page.getByRole("button", { name: "Thème sombre" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(await bg(page)).toBe(DARK_BG);

    await page.getByRole("button", { name: "Thème sombre" }).click();
    expect(await bg(page)).toBe(LIGHT_BG);
  });

  test("le script du thème passe la CSP (aucune violation)", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => {
      if (/Content Security Policy|CSP/i.test(m.text())) errors.push(m.text());
    });
    await page.addInitScript(() => localStorage.setItem("moi-electeur:theme", "dark"));
    await page.goto("/methodologie");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(errors).toEqual([]);
  });
});

test.describe("système sombre", () => {
  test.use({ colorScheme: "dark" });

  test("suit le système par défaut, choix clair prioritaire", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Thème sombre" });
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(await bg(page)).toBe(DARK_BG);
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(await bg(page)).toBe(LIGHT_BG);
    await page.reload();
    expect(await bg(page)).toBe(LIGHT_BG);
  });
});

/** Thème sombre choisi dans l'app (système clair) : axe, contrastes compris. */
test.describe("thème sombre forcé", () => {
  test.use({ colorScheme: "light" });
  for (const path of ["/", "/boussole", "/positions", "/methodologie"]) {
    test(`${path} : axe sans violation`, async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem("moi-electeur:theme", "dark"));
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(await bg(page)).toBe(DARK_BG);
      const r = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    });
  }
});
