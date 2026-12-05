// rosetta: turns the language links at the top of a page into a navbar menu.
// Without a navbar, or without JavaScript, the links stay where they are.

// Lets rosetta.css hide the links until they have moved, so they don't flash
document.documentElement.classList.add("rosetta-js");

window.addEventListener("DOMContentLoaded", () => {
  const nav = document.querySelector("nav.rosetta-switcher");
  const navbar = document.getElementById("navbarCollapse");
  if (!nav || !navbar) return;

  // A language's name for itself: "Dansk", "English", "Kalaallisut"
  const nameOf = (code) => {
    try {
      const name = new Intl.DisplayNames([code], { type: "language" }).of(code);
      return name.charAt(0).toUpperCase() + name.slice(1);
    } catch {
      return code.toUpperCase();
    }
  };

  const links = [...nav.querySelectorAll("a")].map((a) => ({
    href: a.getAttribute("href"),
    lang: a.getAttribute("lang"),
    current: a.hasAttribute("aria-current"),
  }));
  const attributes = (link) =>
    `href="${link.href}" hreflang="${link.lang}" lang="${link.lang}"` +
    (link.current ? ' aria-current="page"' : "");
  const icon = '<i class="bi bi-translate" aria-hidden="true"></i>';

  const menu = document.createElement("ul");
  menu.className = "navbar-nav rosetta-navbar";
  // Pushed to the right, unless the navbar already has items there
  if (!navbar.querySelector(".ms-auto")) menu.classList.add("ms-auto");

  if (nav.dataset.style === "inline") {
    menu.innerHTML =
      `<li class="nav-item"><span class="nav-link">${icon}</span></li>` +
      links.map((link) =>
        `<li class="nav-item"><a class="nav-link${link.current ? " active" : ""}" ` +
        `${attributes(link)} title="${nameOf(link.lang)}">${link.lang.toUpperCase()}</a></li>`
      ).join("");
  } else {
    const current = links.find((link) => link.current);
    menu.innerHTML = `
      <li class="nav-item dropdown">
        <a class="nav-link dropdown-toggle" href="#" role="button"
           data-bs-toggle="dropdown" aria-expanded="false" aria-label="Language">
          ${icon} ${nameOf(current.lang)}
        </a>
        <ul class="dropdown-menu dropdown-menu-end">
          ${links.map((link) =>
            `<li><a class="dropdown-item${link.current ? " active" : ""}" ` +
            `${attributes(link)}>${nameOf(link.lang)}</a></li>`
          ).join("")}
        </ul>
      </li>`;
  }

  navbar.appendChild(menu);
  nav.remove();
});
