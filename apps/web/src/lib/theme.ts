/**
 * Thème clair ou sombre (PLAN D62). Par défaut, celui du système ; un choix explicite est
 * mémorisé dans ce navigateur (localStorage, préférence d'affichage, rien n'est envoyé) et posé
 * en `data-theme` sur <html>. Le script `THEME_SCRIPT` l'applique avant le premier rendu.
 */
export type Theme = "light" | "dark";

export const THEME_KEY = "moi-electeur:theme";

/** Script en ligne (avec le nonce de la CSP) : pas de flash du mauvais thème au chargement. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)});if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export function parseTheme(v: string | null | undefined): Theme | null {
  return v === "light" || v === "dark" ? v : null;
}

/** Thème affiché : choix explicite, sinon celui du système. */
export function effectiveTheme(stored: Theme | null, systemDark: boolean): Theme {
  return stored ?? (systemDark ? "dark" : "light");
}
