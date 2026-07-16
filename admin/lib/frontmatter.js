// Frontmatter merge for admin saves.
//
// The admin form only knows the fields in its schema. Before this existed,
// saving rebuilt frontmatter from the form alone and silently destroyed any
// key the schema didn't list — fatal for Research OS import metadata.
//
// Contract: keys the form owns (`knownKeys`) are taken from the incoming
// form values (including their removal when cleared); every other existing
// key — scalars, arrays, nested objects — survives untouched.

export function mergeFrontmatter(existing, incoming, knownKeys) {
  const known = new Set(knownKeys || Object.keys(incoming || {}));
  const merged = {};
  // form-owned keys first, in form order (stable, human-readable files)
  for (const [k, v] of Object.entries(incoming || {})) merged[k] = v;
  // preserve unknown keys in their original order
  for (const [k, v] of Object.entries(existing || {})) {
    if (!known.has(k) && !(k in merged)) merged[k] = v;
  }
  return merged;
}
