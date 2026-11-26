import { persistTheme, resolveTheme, type Theme } from "./theme";

function opposite(theme: Theme): Theme {
  return theme === "dark" ? "light" : "dark";
}

function setChecked(button: HTMLButtonElement, theme: Theme): void {
  button.setAttribute("aria-checked", theme === "dark" ? "true" : "false");
}

export function startThemeToggle(): void {
  const button = document.querySelector<HTMLButtonElement>(
    "[data-theme-toggle]",
  );
  if (!button) return;

  setChecked(button, resolveTheme());

  button.addEventListener("click", () => {
    const next = opposite(resolveTheme());
    persistTheme(next);
    setChecked(button, next);
  });

  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", () => {
      setChecked(button, resolveTheme());
    });
}
