// Minimal, tolerant BibTeX parser — enough for Research OS exports
// (@article / @misc, fields in {braces} or "quotes", authors joined by " and ").
// Not a full BibTeX grammar; unknown constructs are skipped rather than fatal.

export function parseBib(text) {
  const entries = new Map();
  const re = /@(\w+)\s*\{\s*([^,\s]+)\s*,/g;
  let m;
  while ((m = re.exec(text))) {
    const type = m[1].toLowerCase();
    if (type === "comment" || type === "preamble" || type === "string") continue;
    const key = m[2];
    // scan the balanced body starting after the match
    let depth = 1;
    let i = re.lastIndex;
    while (i < text.length && depth > 0) {
      if (text[i] === "{") depth++;
      else if (text[i] === "}") depth--;
      i++;
    }
    const body = text.slice(re.lastIndex, i - 1);
    entries.set(key, { key, type, ...parseFields(body) });
    re.lastIndex = i;
  }
  return entries;
}

function parseFields(body) {
  const fields = {};
  const re = /(\w+)\s*=\s*/g;
  let m;
  while ((m = re.exec(body))) {
    const name = m[1].toLowerCase();
    let i = re.lastIndex;
    let value = "";
    if (body[i] === "{") {
      let depth = 1;
      i++;
      const start = i;
      while (i < body.length && depth > 0) {
        if (body[i] === "{") depth++;
        else if (body[i] === "}") depth--;
        i++;
      }
      value = body.slice(start, i - 1);
    } else if (body[i] === '"') {
      const start = ++i;
      while (i < body.length && body[i] !== '"') i++;
      value = body.slice(start, i);
      i++;
    } else {
      const start = i;
      while (i < body.length && body[i] !== "," && body[i] !== "\n") i++;
      value = body.slice(start, i);
    }
    fields[name] = value.replace(/[{}]/g, "").replace(/\s+/g, " ").trim();
    re.lastIndex = i;
  }
  return fields;
}

// "Kalman, R. E. and Bucy, R." -> "Kalman & Bucy" ; >2 authors -> "First et al."
export function shortAuthors(author) {
  if (!author) return "";
  const names = author.split(/\s+and\s+/i).map((n) => {
    const comma = n.indexOf(",");
    return (comma >= 0 ? n.slice(0, comma) : n.split(/\s+/).pop()).trim();
  });
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  return `${names[0]} et al.`;
}
