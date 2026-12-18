// Run in a separate process with the public site's aliases and compiled styles.
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { createElement as el } from "react"
import { renderToStaticMarkup as render } from "react-dom/server"
import { RecipeHero } from "@/components/recipe-hero"
import { RecipeInstructions } from "@/components/recipe-instructions"
import { RecipeIngredients } from "@/components/recipe-ingredients"
import { stripDuplicateSections } from "@/components/recipe-article-body"
import { ReactMarkdownContent } from "@/components/react-markdown-content"
import type { Recipe } from "@/lib/types"
import type { StepPhoto } from "@/lib/step-photos"

const folder = process.argv[2]
const [draft] = JSON.parse(readFileSync(join(folder, "preview.json"), "utf8")).drafts
const recipe: Recipe = { ...draft, publishedAt: null,
  ingredients: draft.ingredients.map((name: string) => ({ name })) }
const photos: StepPhoto[] = (draft.photos ?? []).map((p: StepPhoto) => ({ ...p, slug: recipe.slug }))
const hero = photos.find(p => !p.step && p.url === recipe.heroImageUrl)
const shell = readFileSync(".next/server/app/index.html", "utf8")
const css = Array.from(shell.matchAll(/<link rel="stylesheet" href="(\/_next\/static\/css\/[\w.-]+)"/g),
  m => readFileSync(m[1].replace("/_next/", ".next/"), "utf8")).join("\n")
if (!css) throw Error("Build public styles first")
const styles = css.replace(/url\([^)]*?([a-f0-9]+-s(?:\.p)?\.woff2)[^)]*\)/g,
  (_, name) => "url(data:font/woff2;base64," + readFileSync(".next/static/media/" + name).toString("base64") + ")")
let header = render(el(RecipeHero, { recipe }))
  .replace(/<link [^>]*>|<script.*?<\/script>|<a [^>]*href="https:\/\/pinterest.com.*?<\/a>/gs, "")
  .replace('<button type="button"', '<button onclick="window.print()" type="button"')
if (hero) {
  const image = render(el("img", { src: hero.url, alt: hero.alt, className: "h-full w-full object-cover" }))
  header = header.replace(/<img [^>]*>/, () => image.slice(image.indexOf("<img")))
  if (hero.kind === "illustration") header = header.replace(/<figcaption.*?<\/figcaption>/,
    '<figcaption class="absolute bottom-3 left-3 rounded-full bg-black/70 px-2 py-1 text-xs text-white">AI illustration</figcaption>')
}
const main = header + render(el(RecipeIngredients, { ingredients: recipe.ingredients })) +
  render(el(RecipeInstructions, { slug: recipe.slug, instructions: recipe.instructions, photos })) +
  render(el("section", { className: "mx-auto max-w-3xl px-4 pt-12" },
    el(ReactMarkdownContent, { children: stripDuplicateSections(draft.contentMarkdown, true, true, recipe.title) })))
const html = '<!doctype html>' + shell.match(/<html[^>]*>/)?.[0] +
  '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">' +
  render(el("title", null, recipe.title)) + '<style>' + styles + '</style></head><body class="font-sans antialiased">' +
  '<main class="pb-12"><div class="mx-auto max-w-3xl px-4 pt-6">Chef Augustin · Draft preview</div>' +
  main.replaceAll('href="/', 'href="https://www.chefaugustin.com/') + '</main></body></html>'
writeFileSync(join(folder, "preview.html"), html)
