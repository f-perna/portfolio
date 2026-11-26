const DESKTOP_QUERY = "(width >= 48rem)";

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function startMobileMenu(): void {
  const button =
    document.querySelector<HTMLButtonElement>("[data-menu-button]");
  const panel = document.querySelector<HTMLElement>("#mobile-navigation");
  const desktop = document.querySelector<HTMLElement>("[data-desktop-nav]");
  if (!button || !panel || !desktop) return;

  const desktopQuery = window.matchMedia(DESKTOP_QUERY);
  let closeGeneration = 0;

  const isOpen = (): boolean => button.getAttribute("aria-expanded") === "true";

  const setExpanded = (open: boolean): void => {
    button.setAttribute("aria-expanded", open ? "true" : "false");
    button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  const finishClose = (): void => {
    panel.hidden = true;
    panel.classList.remove("is-open");
  };

  const closeMenu = (options: {
    restoreFocus: boolean;
    immediate?: boolean;
  }): void => {
    const generation = ++closeGeneration;
    const wasOpen = isOpen();
    setExpanded(false);
    panel.classList.remove("is-open");

    if (!wasOpen && panel.hidden) return;

    const hide = (): void => {
      if (generation !== closeGeneration) return;
      finishClose();
    };

    if (options.immediate || prefersReducedMotion()) {
      hide();
    } else {
      const onEnd = (event: TransitionEvent): void => {
        if (event.target !== panel || event.propertyName !== "opacity") return;
        panel.removeEventListener("transitionend", onEnd);
        hide();
      };
      panel.addEventListener("transitionend", onEnd);
      window.setTimeout(() => {
        panel.removeEventListener("transitionend", onEnd);
        hide();
      }, 250);
    }

    if (options.restoreFocus) button.focus();
  };

  const openMenu = (): void => {
    if (desktopQuery.matches) return;
    const generation = ++closeGeneration;
    panel.hidden = false;
    panel.classList.remove("is-open");
    setExpanded(true);
    const reveal = (): void => {
      if (generation !== closeGeneration) return;
      panel.classList.add("is-open");
    };
    if (prefersReducedMotion()) reveal();
    else requestAnimationFrame(() => requestAnimationFrame(reveal));
    panel.querySelector<HTMLAnchorElement>("a")?.focus();
  };

  const insideDisclosure = (target: EventTarget | null): boolean =>
    target instanceof Node &&
    (panel.contains(target) || button.contains(target));

  button.addEventListener("click", () => {
    if (isOpen()) closeMenu({ restoreFocus: false });
    else openMenu();
  });

  panel.querySelectorAll<HTMLAnchorElement>("a").forEach((link) => {
    link.addEventListener("click", () => {
      const id = link.getAttribute("href")?.slice(1);
      const destination = id ? document.getElementById(id) : null;
      if (destination instanceof HTMLElement) destination.focus();
      closeMenu({ restoreFocus: false });
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !isOpen()) return;
    event.preventDefault();
    closeMenu({ restoreFocus: true });
  });

  document.addEventListener("pointerdown", (event) => {
    if (!isOpen() || insideDisclosure(event.target)) return;
    closeMenu({ restoreFocus: false });
  });

  document.addEventListener("focusout", (event) => {
    if (!isOpen() || insideDisclosure(event.relatedTarget)) return;
    if (event.relatedTarget === null) return;
    closeMenu({ restoreFocus: false });
  });

  desktopQuery.addEventListener("change", (event) => {
    if (!event.matches) return;
    const active = document.activeElement;
    if (active instanceof HTMLAnchorElement && panel.contains(active)) {
      const href = active.getAttribute("href");
      const match = Array.from(
        desktop.querySelectorAll<HTMLAnchorElement>("a"),
      ).find((link) => link.getAttribute("href") === href);
      match?.focus();
    } else if (active === button) {
      document.querySelector<HTMLButtonElement>("[data-theme-toggle]")?.focus();
    }
    closeMenu({ restoreFocus: false, immediate: true });
  });
}
