const menuToggle = document.querySelector(".menu-toggle");
const menuText = document.querySelector(".menu-text");
const navLinks = document.querySelector(".nav-links");
const navItems = document.querySelectorAll(
  ".nav-links a[href^='#']:not(.nav-cta)",
);
const sections = document.querySelectorAll("main section[id]");
const yearTarget = document.querySelector("#year");
const revealItems = document.querySelectorAll(".reveal");
const scrollTopButton = document.querySelector(".scroll-top");
const viewQrButton = document.querySelector("#view-qr-button");
const qrModal = document.querySelector("#resume-qr-modal");
const closeQrButton = document.querySelector("#close-qr-button");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

const themeToggle = document.querySelector(".theme-toggle");
const themeStorageKey = "zin-portfolio-theme";
const savedTheme = (() => {
  try { return localStorage.getItem(themeStorageKey); } catch { return null; }
})();
const initialTheme = savedTheme === "dark" || savedTheme === "light"
  ? savedTheme
  : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

const applyTheme = (theme, persist = false) => {
  document.documentElement.dataset.theme = theme;
  const darkMode = theme === "dark";
  scrollTopButton?.closest(".ios-surface")?.classList.toggle("dark", darkMode);
  if (!themeToggle) return;
  themeToggle.setAttribute("aria-label", darkMode ? "Switch to light mode" : "Switch to dark mode");
  themeToggle.setAttribute("title", darkMode ? "Switch to light mode" : "Switch to dark mode");
  themeToggle.setAttribute("aria-pressed", String(darkMode));
  if (persist) {
    try { localStorage.setItem(themeStorageKey, theme); } catch { /* Storage may be unavailable. */ }
  }
};

applyTheme(initialTheme);
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme, true);
  });
}


if (yearTarget) {
  yearTarget.textContent = new Date().getFullYear();
}

const closeMenu = () => {
  if (!menuToggle || !navLinks || !menuText) {
    return;
  }

  navLinks.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuText.textContent = "Menu";
};

if (menuToggle && navLinks && menuText) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuText.textContent = isOpen ? "Close" : "Menu";
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      closeMenu();
    });
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 820) {
      closeMenu();
    }
  });
}

if (!motionPreference.matches && "IntersectionObserver" in window) {
  document.documentElement.classList.add("js-reveal");
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: "0px 0px -32px 0px" },
  );

  revealItems.forEach((item) => {
    revealObserver.observe(item);
  });
} else {
  revealItems.forEach((item) => {
    item.classList.add("is-visible");
  });
}

if ("IntersectionObserver" in window && navItems.length && sections.length) {
  const setActiveLink = (id) => {
    navItems.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", isActive);

      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visibleEntry = entries
        .filter((entry) => entry.isIntersecting)
        .sort(
          (first, second) => second.intersectionRatio - first.intersectionRatio,
        )[0];

      if (visibleEntry) {
        setActiveLink(visibleEntry.target.id);
      }
    },
    {
      rootMargin: "-35% 0px -50% 0px",
      threshold: 0,
    },
  );

  sections.forEach((section) => {
    sectionObserver.observe(section);
  });
}

const syncScrollTopButton = () => {
  if (!scrollTopButton) {
    return;
  }

  scrollTopButton.classList.toggle("is-visible", window.scrollY > 320);
};

if (scrollTopButton) {
  scrollTopButton.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: motionPreference.matches ? "auto" : "smooth",
    });
  });

  syncScrollTopButton();
  window.addEventListener("scroll", syncScrollTopButton, { passive: true });
}

const closeQrModal = () => {
  if (!qrModal) {
    return;
  }

  qrModal.setAttribute("hidden", "");
  document.body.classList.remove("is-modal-open");
};

if (viewQrButton && qrModal) {
  const openQrModal = () => {
    qrModal.removeAttribute("hidden");
    document.body.classList.add("is-modal-open");
  };

  viewQrButton.addEventListener("click", openQrModal);

  if (closeQrButton) {
    closeQrButton.addEventListener("click", () => {
      closeQrModal();
      viewQrButton.focus();
    });
  }

  qrModal.addEventListener("click", (event) => {
    if (event.target === qrModal) {
      closeQrModal();
    }
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !qrModal.hasAttribute("hidden")) {
      closeQrModal();
      viewQrButton.focus();
    }
  });
}

document.querySelectorAll(".project-media img").forEach((image) => {
  const frame = image.parentElement;
  const showPlaceholder = () => {
    const path = document.createElement("code");
    path.textContent = image.dataset.src || image.getAttribute("src");
    frame.classList.add("is-placeholder");
    frame.replaceChildren("Add screenshot", path);
  };

  if (image.dataset.src) {
    showPlaceholder();
    return;
  }

  if (image.complete) {
    if (!image.naturalWidth) showPlaceholder();
  } else {
    image.addEventListener("error", showPlaceholder, { once: true });
  }
});

const projectFilters = document.querySelector(".project-filters");
const projectCount = document.querySelector(".project-count");
const projectCards = document.querySelectorAll("[data-project]");

if (projectFilters && projectCount && projectCards.length) {
  const buttons = [...projectFilters.querySelectorAll("[data-filter]")];
  const indicator = document.createElement("span");
  indicator.className = "project-filter-indicator";
  indicator.setAttribute("aria-hidden", "true");
  projectFilters.prepend(indicator);
  let activeButton = buttons[0];

  const moveIndicator = () => {
    if (!activeButton) return;
    const bounds = projectFilters.getBoundingClientRect();
    const activeBounds = activeButton.getBoundingClientRect();
    const x = activeBounds.left - bounds.left - projectFilters.clientLeft;
    const y = activeBounds.top - bounds.top - projectFilters.clientTop;
    indicator.style.width = `${activeBounds.width}px`;
    indicator.style.height = `${activeBounds.height}px`;
    indicator.style.transform = `translate(${x}px, ${y}px)`;
  };

  const setProjectFilter = (button) => {
    activeButton = button;
    const filter = button.dataset.filter;
    let visible = 0;

    buttons.forEach((item) => {
      item.setAttribute("aria-pressed", String(item === button));
    });
    projectCards.forEach((card) => {
      const matches = filter === "all" || card.dataset.project.split(" ").includes(filter);
      card.classList.toggle("is-entering", card.hidden && matches);
      card.hidden = !matches;
      if (matches) visible += 1;
    });
    projectCount.textContent = `${visible} of ${projectCards.length} projects shown`;
    moveIndicator();
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => setProjectFilter(button));
  });
  projectFilters.hidden = false;
  projectCount.hidden = false;
  setProjectFilter(buttons[0]);
  window.addEventListener("resize", moveIndicator);
  document.fonts?.ready.then(moveIndicator);
}

// Dismiss the intro as soon as resources finish, with a bounded fallback in the head.
const dismissLoader = () => {
  clearTimeout(window.portfolioLoadingDeadline);
  document.documentElement.classList.remove("is-loading");
};
if (document.readyState === "complete") {
  dismissLoader();
} else {
  window.addEventListener("load", dismissLoader, { once: true });
}
window.addEventListener("pageshow", dismissLoader);
document.addEventListener("keydown", dismissLoader, { once: true });

const syncMotionPreference = () => {
  if (motionPreference.matches) {
    dismissLoader();
    document.documentElement.classList.remove("js-reveal");
  }
};
motionPreference.addEventListener("change", syncMotionPreference);
syncMotionPreference();
