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

-- The site's languages, from `rosetta: languages:` in _quarto.yml.
-- Quarto rewrites a value that names an existing folder ("da") as a path
-- from the page ("../da"), so we keep only the last part.
local function site_languages(meta)
  if not meta.rosetta or not meta.rosetta.languages then return nil end
  local list = {}
  for _, lang in ipairs(meta.rosetta.languages) do
    table.insert(list, pandoc.utils.stringify(lang):match("([^/]+)$"))
  end
  return list
end

-- `rosetta: switcher:` is dropdown (the default) or inline
local function switcher_style(meta)
  if not meta.rosetta.switcher then return "dropdown" end
  local style = pandoc.utils.stringify(meta.rosetta.switcher)
  if STYLES[style] then return style end
  quarto.log.warning("rosetta: switcher must be dropdown or inline, not '" ..
    style .. "'. Using dropdown.")
  return "dropdown"
end

-- The page's path relative to the project, like "da/sub/about.qmd"
local function project_path()
  local input = quarto.doc.input_file
  local root = quarto.project.directory
  if not input or not root or input:sub(1, #root) ~= root then return nil end
  return (input:sub(#root + 2):gsub("\\", "/"))
end

-- The languages each page is fully translated into, as rosetta.ts wrote
-- them: { ["sub/about"] = { "da", "en" } }. nil if the file is missing.
local function read_complete()
  local file = io.open(quarto.project.directory .. "/.quarto/rosetta.json", "r")
  if not file then return nil end
  local text = file:read("a")
  file:close()
  return pandoc.json.decode(text, false)
end

function Pandoc(doc)
  local languages = site_languages(doc.meta)
  local path = project_path()
  if not languages or not path then return doc end

  local lang, key = path:match("^([^/]+)/(.+)%.qmd$")
  if not lang or not contains(languages, lang) then return doc end
  doc.meta.lang = lang

  -- Without the file (a render that skipped rosetta.ts), offer every language
  local complete = read_complete()
  local available = complete and (complete[key] or {}) or languages

  -- From da/sub/about.html, the other languages are at ../../en/sub/about.html
  local _, depth = key:gsub("/", "")
  local up = string.rep("../", depth + 1)

  local links, alternates = {}, {}
  for _, other in ipairs(languages) do
    local href = up .. other .. "/" .. key .. ".html"
    if contains(available, other) then
      table.insert(alternates, string.format(
        '<link rel="alternate" hreflang="%s" href="%s">', other, href))
    end
    if other == lang or contains(available, other) then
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
    version = "0.3.0",
    scripts = { "rosetta.js" },
    stylesheets = { "rosetta.css" },
  })
  local data = pandoc.json.encode({
    current = lang,
    languages = languages,
    style = switcher_style(doc.meta),
    links = links,
  })
  doc.blocks:insert(1, pandoc.RawBlock("html",
    '<script type="application/json" id="rosetta-data">' .. data .. '</script>'))
  return doc
end
