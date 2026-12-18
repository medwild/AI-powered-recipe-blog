// Accept geographic cuisine labels, including the compound labels in the catalog.
const cuisine = /^(?:american|italian|french|mexican|asian|chinese|japanese|indian|mediterranean|thai|spanish|greek)(?:-inspired|-american| bistro)?$/i

export function recipeCuisine(tags: string[] | null | undefined, declared?: unknown): string | undefined {
  if (typeof declared === "string") {
    const labels = declared.split(",").map(label => label.trim())
    if (labels.every(label => cuisine.test(label))) return labels.join(", ")
  }
  for (const tag of tags ?? []) {
    const match = tag.match(/\b(american|italian|french|mexican|asian|chinese|japanese|indian|mediterranean|thai|spanish|greek)(?:-inspired|-american)?\b/i)
    if (match) return match[0].toLowerCase().replace(/^[a-z]/, letter => letter.toUpperCase())
  }
  return undefined
}
