export const dynamic = "force-static"

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.chefaugustin.com"
const AGENTS = ["*", "OAI-SearchBot", "PerplexityBot", "Bingbot", "Googlebot"]

export function GET() {
  const groups = AGENTS.map(agent => [
    `User-Agent: ${agent}`,
    "Content-Signal: search=yes, ai-train=no",
    "Allow: /",
    "Allow: /api/recipes/raw",
    "Disallow: /dashboard",
    "Disallow: /login",
    "Disallow: /api/",
  ].join("\n"))
  const body = [...groups, `Sitemap: ${BASE_URL}/sitemap.xml\n`].join("\n\n")
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
