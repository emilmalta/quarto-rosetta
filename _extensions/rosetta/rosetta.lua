-- Placeholder: proves the extension is loaded.
function Pandoc(doc)
  io.stderr:write("rosetta: filter ran on " .. quarto.doc.input_file .. "\n")
  return doc
end
