-- rosetta: gives each page the language of its folder, and links it to the
-- same page in the other languages: a switcher at the top, and hreflang
-- links in the <head> for search engines.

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

-- The page's path relative to the project, like "da/sub/about.qmd"
local function project_path()
  local input = quarto.doc.input_file
  local root = quarto.project.directory
  if not input or not root or input:sub(1, #root) ~= root then return nil end
  return (input:sub(#root + 2):gsub("\\", "/"))
end

function Pandoc(doc)
  local languages = site_languages(doc.meta)
  local path = project_path()
  if not languages or not path then return doc end

  local lang, rest = path:match("^([^/]+)/(.+)%.qmd$")
  if not lang or not contains(languages, lang) then return doc end
  doc.meta.lang = lang

  -- From da/sub/about.html, the other languages are at ../../en/sub/about.html
  local _, depth = rest:gsub("/", "")
  local up = string.rep("../", depth + 1)

  local links, alternates = {}, {}
  for _, other in ipairs(languages) do
    local href = up .. other .. "/" .. rest .. ".html"
    if other == lang then
      table.insert(links, '<strong>' .. other:upper() .. '</strong>')
    else
      table.insert(links, string.format(
        '<a href="%s" hreflang="%s" lang="%s">%s</a>', href, other, other, other:upper()))
    end
    table.insert(alternates, string.format(
      '<link rel="alternate" hreflang="%s" href="%s">', other, href))
  end

  quarto.doc.include_text("in-header", table.concat(alternates, "\n"))
  doc.blocks:insert(1, pandoc.RawBlock("html",
    '<nav class="rosetta-switcher" aria-label="Language">' ..
    table.concat(links, " · ") .. '</nav>'))
  return doc
end
