import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createHash } from "node:crypto"
import { renderToStaticMarkup } from "react-dom/server"
import additions from "../lib/permitted-recipe-additions.json"
import photos from "../lib/reviewed-step-photos.json"
import { getStepPhoto } from "../lib/step-photos"
import { recipeCover } from "../lib/recipe-covers"
import type { PublicSnapshotPayload } from "./public-snapshot-schema"

const snapshot: PublicSnapshotPayload = JSON.parse(readFileSync("data/public-content.json", "utf8"))
const read = (name: string) => readFileSync(".next/server/app/" + name, "utf8")
const sitemap = read("sitemap.xml.body")
const origin = process.env.NEXT_PUBLIC_SITE_URL || "https://www.chefaugustin.com"
const slugs = new Set(photos.map(p => p.slug))
for (const recipe of snapshot.recipes) {
  if (additions.includes(recipe.slug) || recipeCover(recipe.slug)) slugs.add(recipe.slug)
}

for (const slug of slugs) {
  const recipe = snapshot.recipes.find(r => r.slug === slug)
  assert(recipe?.instructions.length, slug)
  const html = read("recipes/" + slug + ".html")
  const canonical = new URL("/recipes/" + slug, origin).href
  assert(html.includes('rel="canonical" href="' + canonical + '"'), slug)
  assert(sitemap.includes("<loc>" + canonical + "</loc>"), slug)
  assert.equal(html.match(/<h1\b/g)?.length, 1, slug)
  assert.match(html, /<meta name="description" content="[^"]+"/)
  const nodes = Array.from(html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs),
    m => JSON.parse(m[1])["@graph"] ?? []).flat()
  const steps = nodes.find(n => n["@type"] === "Recipe")?.recipeInstructions
  assert.equal(steps?.length, recipe.instructions.length, slug)
  assert.equal(photos.filter(p => p.slug === slug).length, steps.length, slug)
  const seen = new Set<string>()
  if (additions.includes(slug)) {
    const urls = [recipe.heroImageUrl, ...steps.map((step: {image: string}) => step.image)]
    const objects = nodes.filter(n => n["@type"] === "ImageObject")
    for (const url of urls) {
      assert(url && html.includes('src="' + url + '"'), slug + " missing rendered image")
      assert.equal(objects.filter(n => n.contentUrl === url && n.description?.trim()).length, 1, slug + " missing ImageObject")
    }
    seen.add(recipe.heroImageUrl!.match(/\/reviewed\/([a-f0-9]{64})\//)?.[1] ?? recipe.heroImageUrl!)
  }
  for (const [index, instruction] of recipe.instructions.entries()) {
    const id = "step-" + instruction.step
    const label = slug + "#" + id
    const photo = getStepPhoto(slug, instruction)
    assert(photo, label + " missing or outdated image")
    const step = steps[index]
    assert.equal(step["@type"], "HowToStep", label)
    assert.equal(step.text, instruction.text, label)
    assert.equal(step.url, canonical + "#" + id, label)
    assert.equal(step.image, new URL(photo.src, origin).href, label)
    const row = html.split('id="' + id + '"')[1]?.split("</li>")[0]
    assert(row?.includes(renderToStaticMarkup(instruction.text)), label)
    const img = row.match(/<img\b[^>]*>/g)
    assert(img && img.length === 1, label)
    for (const [key, value] of Object.entries({ src: photo.src, alt: photo.alt,
      width: photo.width, height: photo.height, loading: "lazy" })) {
      assert(img[0].includes(' ' + key + '="' + renderToStaticMarkup(String(value)) + '"'), label + " " + key)
    }
    if (photo.kind === "illustration") assert(row.includes("AI illustration"), label)
    const fingerprint = photo.src.startsWith("/")
      ? createHash("sha256").update(readFileSync(".next/standalone/public" + photo.src)).digest("hex")
      : photo.url.match(/\/reviewed\/([a-f0-9]{64})\//)?.[1] ?? photo.url
    assert(!seen.has(fingerprint), label + " duplicate image")
    seen.add(fingerprint)
  }
  console.log(slug, steps.length, "illustrated steps verified")
}
