// rosetta: in the browser.
//   - builds the language switcher in the navbar (or, without a navbar, a row
//     of links at the top of the page)
//   - limits Quarto's site search to the page's language
// Both come from the data rosetta.lua puts in <script id="rosetta-data">:
//   { current: "da", languages: ["da", "en", "kl"], style: "dropdown",
//     links: [{ lang: "da", href: "../da/index.html" }, ...],
//     names: { kl: "Kalaallisut" } }

// undefined until the page (and so the data) has loaded
const readData = () => {
  const data = document.getElementById("rosetta-data");
  return data ? JSON.parse(data.textContent) : undefined;
};
let page;

// Search: Quarto loads one search.json for the whole site, with every
// language in it. We wrap the browser's fetch() so that, when that file
// arrives, only this language's pages (and pages outside the language
// folders) are passed on to Quarto's search.
const browserFetch = window.fetch;
window.fetch = async (resource, options) => {
  const response = await browserFetch(resource, options);
  page = page ?? readData();
  const url = typeof resource === "string" ? resource : resource.url;
  if (!page || !response.ok || !url.split(/[?#]/)[0].endsWith("search.json")) {
    return response;
  }
  const items = await response.json();
  const kept = items.filter((item) => {
    const folder = item.href.split("/")[0];
    return folder === page.current || !page.languages.includes(folder);
  });
  return new Response(JSON.stringify(kept), {
    status: response.status,
    headers: { "Content-Type": "application/json" },
  });
};

window.addEventListener("DOMContentLoaded", () => {
  page = page ?? readData();
  if (!page || page.links.length < 2) return; // nothing to switch to

  // A language's name for itself: "Dansk", "English". From `rosetta: names:`
  // if the site gives one, else from the browser, which does not know every
  // language (Kalaallisut, for one): then the code, "KL".
  const nameOf = (code) => {
    if (page.names?.[code]) return page.names[code];
    try {
      const name = new Intl.DisplayNames([code], { type: "language" }).of(code);
      if (name.toLowerCase() === code.toLowerCase()) return code.toUpperCase();
      return name.charAt(0).toUpperCase() + name.slice(1);
    } catch {
      return code.toUpperCase();
    }
  };
  const attributes = (link) =>
    `href="${link.href}" hreflang="${link.lang}" lang="${link.lang}"` +
    (link.lang === page.current ? ' aria-current="page"' : "");
  const active = (link) => (link.lang === page.current ? " active" : "");
  const icon = '<i class="bi bi-translate" aria-hidden="true"></i>';

  // No navbar: a row of links at the top of the page
  const navbar = document.getElementById("navbarCollapse");
  if (!navbar) {
    const row = document.createElement("nav");
    row.className = "rosetta-switcher";
    row.setAttribute("aria-label", "Language");
    row.innerHTML = icon + page.links.map((link) =>
      `<a ${attributes(link)} title="${nameOf(link.lang)}">${link.lang.toUpperCase()}</a>`
    ).join("");
    document.querySelector("main")?.prepend(row);
    return;
  }

  const menu = document.createElement("ul");
  menu.className = "navbar-nav rosetta-navbar";
  // Pushed to the right, unless the navbar already has items there
  if (!navbar.querySelector(".ms-auto")) menu.classList.add("ms-auto");

  if (page.style === "inline") {
    menu.innerHTML =
      `<li class="nav-item"><span class="nav-link">${icon}</span></li>` +
      page.links.map((link) =>
        `<li class="nav-item"><a class="nav-link${active(link)}" ` +
        `${attributes(link)} title="${nameOf(link.lang)}">${link.lang.toUpperCase()}</a></li>`
      ).join("");
  } else {
    menu.innerHTML = `
      <li class="nav-item dropdown">
        <a class="nav-link dropdown-toggle" href="#" role="button"
           data-bs-toggle="dropdown" aria-expanded="false" aria-label="Language">
          ${icon} ${nameOf(page.current)}
        </a>
        <ul class="dropdown-menu dropdown-menu-end">
          ${page.links.map((link) =>
            `<li><a class="dropdown-item${active(link)}" ` +
            `${attributes(link)}>${nameOf(link.lang)}</a></li>`
          ).join("")}
        </ul>
      </li>`;
  }
  navbar.appendChild(menu);
});
