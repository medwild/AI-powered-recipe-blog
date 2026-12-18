// components/hub-listing.tsx
// Renders a topical hub: editorial intro + cards of curated existing recipes
// (deterministic, from DB tags — no hallucinated links) + ItemList JSON-LD.
import Link from "next/link"
import Image from "next/image"
import { cloudinaryUrl } from "@/lib/cloudinary-url"
import { getHubBySlug } from "@/lib/hub-content"
import { getPublishedRecipes } from "@/lib/public-data"
import { RecipeCard } from "@/components/recipe-card"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"

export async function HubListing({ slug }: { slug: string }) {
  const hub = getHubBySlug(slug)
  if (!hub) return null

  const recipes = hub.recipeSlugs ? await getPublishedRecipes() : []
  const bySlug = new Map(recipes.map((recipe) => [recipe.slug, recipe]))
  const curated = (hub.recipeSlugs ?? []).flatMap((id) => bySlug.get(id) ?? [])

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: hub.title,
    numberOfItems: curated.length,
    itemListElement: curated.map((r, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `https://www.chefaugustin.com/recipes/${r.slug}`,
      name: r.title,
    })),
  }

  // BreadcrumbList — hubs were the only page type without one (audit 2026-08-08 P2-12)
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.chefaugustin.com/" },
      { "@type": "ListItem", position: 2, name: hub.title, item: `https://www.chefaugustin.com/${hub.category}/${hub.slug}` },
    ],
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-14">
        <article>
          {hub.heroImageUrl ? (
            <div className="relative mb-8 aspect-[16/9] overflow-hidden rounded-3xl border border-border shadow-2xl shadow-primary/10">
              <Image
                src={cloudinaryUrl(hub.heroImageUrl, 1200)}
                alt={hub.title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-cover"
              />
            </div>
          ) : null}
          <h1 className="text-3xl font-bold">{hub.title}</h1>
          {hub.intro.map((p, i) => (
            <p key={i} className="mt-4 max-w-2xl text-muted-foreground">{p}</p>
          ))}
          {curated.length > 0 && (
            <>
              <h2 className="mt-10 text-2xl font-semibold">Recipes in this guide</h2>
              <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {curated.map((r) => <RecipeCard key={r.id} recipe={r} />)}
              </div>
              <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList).replace(/</g, "\\u003c") }}
              />
            </>
          )}
          <p className="mt-8 text-muted-foreground">
            {slug === "easy-dinner-ideas-for-two" ? (
              <Link className="text-primary underline" href="/recipes/collections/one-pan-dinners-for-two">
                More time tonight? Browse one-pan dinners for two.
              </Link>
            ) : (
              <Link className="text-primary underline" href="/guides">Browse cooking guides for two</Link>
            )}
          </p>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
          />
        </article>
      </main>
      <SiteFooter />
    </div>
  )
}
