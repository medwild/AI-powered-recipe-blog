// Accept geographic cuisine labels, including the compound labels in the catalog.
const cuisine = /^(?:american|italian|french|mexican|asian|chinese|japanese|indian|mediterranean|thai|spanish|greek)(?:-inspired|-american| bistro)?$/i

// Reviewed editorial labels for published recipes whose source only identifies
// a diet, serving size or meal type. Explicit cuisine metadata takes precedence.
const reviewedCuisine = new Map<string, string>([
  ["one-pan-vegetarian-risotto-for-two", "Italian-inspired"],
  ["easy-dinner-recipes-for-two", "Mediterranean-inspired"],
  ["whole30-chicken-skillet-tomatoes-garlic", "Mediterranean-inspired"],
  ["garlic-butter-chicken-pasta-for-two", "Italian-American"],
  ["one-pan-chicken-rice-for-two", "American"],
  ["one-pan-garlic-tomato-chicken-rice", "American"],
  ["creamy-parmesan-garlic-chicken-orzo-for-two", "Italian-inspired"],
  ["salmon-orzo-with-dill-and-capers-for-two", "Mediterranean-inspired"],
  ["summer-herb-chicken-orzo-with-zucchini-for-two", "Italian-inspired"],
  ["easter-dinner-for-two", "French-inspired"],
  ["easy-week-of-meals", "American"],
])

export function recipeCuisine(slug: string, tags: string[] | null | undefined, declared?: unknown): string | undefined {
  if (typeof declared === "string") {
    const labels = declared.split(",").map(label => label.trim())
    if (labels.every(label => cuisine.test(label))) return labels.join(", ")
  }
  for (const tag of tags ?? []) {
    const match = tag.match(/\b(american|italian|french|mexican|asian|chinese|japanese|indian|mediterranean|thai|spanish|greek)(?:-inspired|-american)?\b/i)
    if (match) return match[0].toLowerCase().replace(/^[a-z]/, letter => letter.toUpperCase())
  }
  return reviewedCuisine.get(slug)
}
