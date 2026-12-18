import type { RecipeCardData } from "@/lib/types"

export function HomepageJsonLd({ featured }: { featured: RecipeCardData[] }) {
  const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://www.chefaugustin.com"

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify([
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            "@id": `${SITE}/#organization`,
            name: "Chef Augustin",
            url: SITE,
            logo: `${SITE}/logo-header.png`,
            email: "hello@chefaugustin.com",
            description:
              "Chef Augustin Lefèvre shares practical small-batch dinner recipes for two.",
            sameAs: [
              "https://www.instagram.com/chefaugustin",
              "https://www.pinterest.com/cookwithaugustin",
              "https://www.youtube.com/@chefaugustin",
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            publisher: { "@id": `${SITE}/#organization` },
            name: "Chef Augustin",
            url: SITE,
            potentialAction: {
              "@type": "SearchAction",
              target: {
                "@type": "EntryPoint",
                urlTemplate: `${SITE}/recipes?q={search_term_string}`,
              },
              "query-input": "required name=search_term_string",
            },
          },
          ...(featured.length ? [{
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Featured",
            itemListElement: featured.map((recipe, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: recipe.title,
              url: `${SITE}/recipes/${recipe.slug}`,
            })),
          }] : []),
        ]).replace(/</g, "\\u003c"),
      }}
    />
  )
}
