// Local editorial artwork. Keep the Cloudinary snapshot unchanged for rollback.
const covers = new Map([
  ["easy-dinner-recipes-for-two", {
    stem: "garlic-butter-shrimp-zucchini-for-two",
    alt: "Garlic butter shrimp with golden zucchini half-moons and chopped parsley in a black skillet.",
  }],
  ["whole30-chicken-skillet-tomatoes-garlic", {
    stem: "whole30-chicken-tomato-basil-for-two",
    alt: "Two seared chicken breasts in chunky tomato sauce with zucchini, peppers and torn basil.",
  }],
])

export function recipeCover(slug: string) {
  const entry = covers.get(slug)
  if (!entry) return undefined
  const path = "/recipe-covers/" + entry.stem
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "https://www.chefaugustin.com"
  const absolute = (format: string) => new URL(path + "-" + format + ".webp", origin).href
  return {
    alt: entry.alt,
    portrait: path + "-portrait.webp",
    mobile: path + "-mobile.webp",
    url: absolute("portrait"),
    social: absolute("wide"),
    images: ["square", "card", "wide", "portrait"].map(absolute),
  }
}
