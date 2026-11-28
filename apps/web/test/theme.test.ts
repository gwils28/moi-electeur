import { describe, expect, it } from "vitest";
import { effectiveTheme, parseTheme, THEME_KEY, THEME_SCRIPT } from "../src/lib/theme";

describe("thème (PLAN D62)", () => {
  it("n'accepte que light ou dark", () => {
    expect(parseTheme("light")).toBe("light");
    expect(parseTheme("dark")).toBe("dark");
    expect(parseTheme("blue")).toBeNull();
    expect(parseTheme(null)).toBeNull();
    expect(parseTheme(undefined)).toBeNull();
  });

  it("choix explicite prioritaire, sinon le système", () => {
    expect(effectiveTheme(null, true)).toBe("dark");
    expect(effectiveTheme(null, false)).toBe("light");
    expect(effectiveTheme("light", true)).toBe("light");
    expect(effectiveTheme("dark", false)).toBe("dark");
  });

  it("le script en ligne applique la valeur mémorisée, ignore le reste et les erreurs", () => {
    const run = (stored: string | null, throws = false) => {
      const el = { dataset: {} as Record<string, string> };
      const localStorage = {
        getItem: (k: string) => {
          if (throws) throw new Error("bloqué");
          return k === THEME_KEY ? stored : null;
        },
      };
      new Function("localStorage", "document", THEME_SCRIPT)(localStorage, {
        documentElement: el,
      });
      return el.dataset.theme;
    };
    expect(run("dark")).toBe("dark");
    expect(run("light")).toBe("light");
    expect(run("<script>")).toBeUndefined();
    expect(run(null)).toBeUndefined();
    expect(run("dark", true)).toBeUndefined();
  });
});
