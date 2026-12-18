import type { Metadata } from "next"
import Link from "next/link"
import { ChefHat } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

export const metadata: Metadata = {
  title: "About Chef Augustin and Our Recipes",
  description:
    "Meet Chef Augustin, the editorial voice behind our dinners for two. Learn how we use AI and what to check before you cook.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Chef Augustin and Our Recipes",
    description:
      "Our approach to small-batch cooking, recipe development and AI-assisted content.",
    type: "profile",
  },
}

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 py-14">
          <header className="flex flex-col items-center gap-6 text-center">
            <div className="flex h-32 w-32 items-center justify-center rounded-full border-4 border-primary/20 bg-primary/10">
              <ChefHat className="h-14 w-14 text-primary" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-serif text-4xl">Chef Augustin Lefèvre</h1>
              <p className="mt-2 text-lg text-muted-foreground">
                The house persona behind Easy Weeknight Dinners for Two — practical,
                small-batch cooking grounded in classic French technique.
              </p>
            </div>
          </header>

          <section className="mt-12 space-y-6 text-base leading-relaxed text-muted-foreground">
            <p>
              <strong>Chef Augustin Lefèvre</strong> is the house persona of Easy Weeknight
              Dinners for Two — a voice built on classic French technique and practical
              small-batch cooking. The name represents a brand, not an individual chef.
            </p>
            <p>
              A smaller dinner takes more than halving the ingredients. A wide pan
              can dry out a sauce before the pasta is tender. We focus on pan size,
              liquid levels and visual cues so you can adjust as you cook.
            </p>
          </section>

          <section className="mt-12 rounded-2xl border border-border bg-card p-8">
            <h2 className="font-serif text-2xl">How to Use Our Recipes</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li><strong>Before you start</strong> — check the yield, pan size and full ingredient list.</li>
              <li><strong>While cooking</strong> — treat times as estimates and use a food thermometer for safe internal temperatures.</li>
              <li><strong>For dietary needs</strong> — check package labels and substitutions against your own requirements.</li>
            </ul>
          </section>

          <section className="mt-12">
            <h2 className="font-serif text-2xl">What to Expect</h2>
            <div className="mt-4 space-y-3 text-muted-foreground leading-relaxed">
              <p>
                New recipes are published regularly, with a focus on seasonal ingredients
                and practical weeknight cooking. You&apos;ll find everything from 15-minute
                pantry dinners to slow-cooked weekend projects — all scaled for two.
                Each recipe includes clear step-by-step instructions, ingredient notes,
                and tips for avoiding the most common mistakes.
              </p>
              <p>
                Beyond recipes, the site covers cooking techniques, equipment guides,
                and the occasional deep dive into food science. The goal is simple:
                help you become a more confident cook, one dinner at a time, without
                the waste and stress that comes with cooking for a crowd.
              </p>
            </div>
          </section>

          <section className="mt-12 rounded-xl border border-muted bg-muted/30 p-6">
            <h2 className="font-serif text-lg">About Our Content</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              We use AI to help research and draft recipes and create some illustrations.
              Illustrations show intended results. They do not document a kitchen test.
              Unless a recipe describes a specific kitchen test, treat it as unverified in the kitchen.
            </p>
          </section>

          <section className="mt-12 text-center">
            <Button
              render={<Link href="/recipes" />}
              nativeButton={false}
              size="lg"
            >
              Browse all recipes
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </section>
        </div>
      </main>

      {/* Organization JSON-LD schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Chef Augustin",
            url: process.env.NEXT_PUBLIC_SITE_URL || "https://www.chefaugustin.com",
            description:
              "Practical small-batch dinner recipes for two, grounded in French cooking technique.",
          }),
        }}
      />

      <SiteFooter />
    </div>
  )
}
