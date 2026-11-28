"use client";

import { useSyncExternalStore } from "react";
import { effectiveTheme, parseTheme, THEME_KEY, type Theme } from "@/lib/theme";
import { fr } from "@/i18n/fr";
import { Icon } from "./Icon";

const DARK_QUERY = "(prefers-color-scheme: dark)";
const EVENT = "moi-electeur:theme";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(DARK_QUERY);
  mq.addEventListener("change", onChange);
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    mq.removeEventListener("change", onChange);
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function snapshot(): Theme {
  return effectiveTheme(
    parseTheme(document.documentElement.dataset.theme),
    window.matchMedia(DARK_QUERY).matches,
  );
}

/**
 * Bascule clair / sombre (PLAN D62) : bouton à état (`aria-pressed` = thème sombre actif).
 * Le choix est mémorisé dans ce navigateur et appliqué sur <html> (`data-theme`).
 */
export function ThemeToggle() {
  // Côté serveur, le thème est inconnu : « clair » jusqu'à l'hydratation (sans erreur de rendu).
  const theme = useSyncExternalStore(subscribe, snapshot, () => "light" as Theme);
  const dark = theme === "dark";

  const toggle = () => {
    const next: Theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Stockage indisponible (navigation privée stricte) : le choix vaut pour la page seulement.
    }
    window.dispatchEvent(new Event(EVENT));
  };

  return (
    <button
      type="button"
      className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-fg hover:bg-surface-2 aria-pressed:bg-surface-2"
      aria-pressed={dark}
      onClick={toggle}
      data-testid="theme-toggle"
    >
      <Icon name={dark ? "moon" : "sun"} />
      {/* Libellé fixe (nom accessible = texte visible, RGAA 11.2) ; l'état est porté par
          `aria-pressed` et l'icône (lune : sombre actif, soleil : clair). */}
      <span className="sr-only sm:not-sr-only">{fr.theme.toggle}</span>
    </button>
  );
}
