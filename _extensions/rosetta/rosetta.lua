-- rosetta: gives each page the language of its folder, and links it to the
-- same page in every language it is fully translated into: hreflang links in
-- the <head>, and the data rosetta.js needs for the switcher in the navbar
-- and for limiting the site search to the page's language.

local STYLES = { dropdown = true, inline = true }

local function contains(list, value)
  for _, item in ipairs(list) do
    if item == value then return true end
  end
  return false
end

-- The project directory. quarto.project.directory can be nil (seen in
-- `quarto preview <file>`), so fall back to the environment. nil outside a
-- project.
local function project_root()
  return quarto.project.directory or os.getenv("QUARTO_PROJECT_DIR")
end

-- What rosetta.ts wrote to .quarto/rosetta.json:
--   { languages = { "da", "en", "kl" }, switcher = "inline",
--     siteUrl = "https://example.org", -- only when the site sets site-url
--     names = { kl = "Kalaallisut" },  -- only when the site sets names
--     pages = { ["sub/about"] = { complete = { "da", "en" },
--                                 offered = { "da", "en", "kl" } } } }
-- complete: fully translated, gets hreflang links. offered: in the switcher.
-- nil if the file is missing (a render that skipped rosetta.ts).
local function read_status()
  local root = project_root()
  if not root then return nil end
  local file = io.open(root .. "/.quarto/rosetta.json", "r")
  if not file then return nil end
  local text = file:read("a")
  file:close()
  return pandoc.json.decode(text, false)
end

-- `rosetta: switcher:` is dropdown (the default) or inline
local function switcher_style(value)
  if value == nil then return "dropdown" end
  if STYLES[value] then return value end
  quarto.log.warning("rosetta: switcher must be dropdown or inline, not '" ..
    tostring(value) .. "'. Using dropdown.")
  return "dropdown"
end

-- The page's path relative to the project, like "da/sub/about.qmd"
local function project_path()
  local input = quarto.doc.input_file
  local root = project_root()
  if not input or not root or input:sub(1, #root) ~= root then return nil end
  return (input:sub(#root + 2):gsub("\\", "/"))
end

-- A twin lists its untranslated title, subtitle and description in
--   rosetta-untranslated: { lang: da, fields: [title], mark: true }
-- Here they are wrapped in a span with that language, the same way
-- rosetta.ts wraps running text. Only the page shows the span: the browser
-- tab, the sidebar and the search index get the plain text.
local function label_untranslated(meta)
  local note = meta["rosetta-untranslated"]
  meta["rosetta-untranslated"] = nil
  if type(note) ~= "table" or not note.lang or not note.fields then return end
  local classes = { "rosetta-untranslated" }
  if note.mark then table.insert(classes, "rosetta-mark") end
  local attr = pandoc.Attr("", classes, { lang = pandoc.utils.stringify(note.lang) })
  for _, field in ipairs(note.fields) do
    local name = pandoc.utils.stringify(field)
    local value = meta[name]
    if pandoc.utils.type(value) == "Inlines" then
      meta[name] = pandoc.Inlines({ pandoc.Span(value, attr) })
    end
  end
end

function Pandoc(doc)
  local status = read_status()
  local path = project_path()
  if not status or not path then return doc end
  local languages = status.languages

  local lang, key = path:match("^([^/]+)/(.+)%.qmd$")
  if not lang or not contains(languages, lang) then return doc end
  doc.meta.lang = lang

  label_untranslated(doc.meta)

  local page = status.pages[key] or { complete = {}, offered = {} }

  -- From da/sub/about.html, the other languages are at ../../en/sub/about.html
  local _, depth = key:gsub("/", "")
  local up = string.rep("../", depth + 1)

  local links, alternates = {}, {}
  for _, other in ipairs(languages) do
    local href = up .. other .. "/" .. key .. ".html"
    if contains(page.complete, other) then
      -- Search engines want full addresses here: used when site-url is set
      local address = status.siteUrl
        and (status.siteUrl .. "/" .. other .. "/" .. key .. ".html") or href
      table.insert(alternates, string.format(
        '<link rel="alternate" hreflang="%s" href="%s">', other, address))
    end
    if other == lang or contains(page.offered, other) then
      table.insert(links, { lang = other, href = href })
    end
  end
  if #alternates > 1 then
    quarto.doc.include_text("in-header", table.concat(alternates, "\n"))
  end

  -- rosetta.js builds the switcher from this and limits search to `lang`.
  -- It is data in a <script>, which Quarto's search index skips, so the
  -- language names never turn up as search text. Every language page gets
  -- it, even one with nothing to switch to, for the search.
  quarto.doc.add_html_dependency({
    name = "rosetta",
    version = "0.5.3",
    scripts = { "rosetta.js" },
    stylesheets = { "rosetta.css" },
  })
  local data = pandoc.json.encode({
    current = lang,
    languages = languages,
    style = switcher_style(status.switcher),
    links = links,
    names = status.names,
  })
  doc.blocks:insert(1, pandoc.RawBlock("html",
    '<script type="application/json" id="rosetta-data">' .. data .. '</script>'))
  return doc
end
