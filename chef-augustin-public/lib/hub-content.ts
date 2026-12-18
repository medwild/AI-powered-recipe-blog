// lib/hub-content.ts
// Topical map — level 2: category hubs for the 11 collection keywords whose
// SERP intent is GUIDE/IDEAS (verified by SERP research 2026-08-04). Each hub
// uses explicit recipe selections, resolved against the public catalog.
// 10 generic "dinner for two" hubs consolidated into 2 survivors on 2026-08-20
// (cannibalization fix: easy-dinner-ideas-for-two + recipes-for-two retained).

export interface Hub {
  slug: string
  category: "guides" | "idees"
  title: string
  metaTitle: string
  metaDescription: string
  intro: string[]
  /** Omit for planning guides that make no recipe suitability claims. */
  recipeSlugs?: string[]
  /** Hero image (Cloudinary) — used on collection cards + hub pages. */
  heroImageUrl: string
}

export const HUBS: Hub[] = [
  {
    slug: "easy-dinner-ideas-for-two",
    category: "guides",
    title: "Easy Dinner Ideas for Two in 30 Minutes or Less",
    metaTitle: "Easy Dinner Ideas for Two in 30 Minutes or Less",
    metaDescription: "Pick a dinner for two by the time you have. Compare quick pasta, vegetable stir-fry, chicken bowls and seafood with total times up to 30 minutes.",
    intro: [
      "Have 20 minutes? Start with garlic butter chicken pasta. If you have a few minutes more, compare the stir-fry and rice bowls. Check for ingredients that need thawing before you start.",
      "With half an hour, look for the shrimp skillet or gnocchi. Set the table and measure the sauce ingredients before heating the pan.",
    ],
    recipeSlugs: [
      "garlic-butter-chicken-pasta-for-two",
      "vegetable-stir-fry-for-two",
      "easy-chicken-rice-bowls-for-two",
      "easy-beef-ramen-noodle-recipes",
      "easy-dinner-recipes-for-two",
      "one-pan-gnocchi-for-two",
      "creamy-spinach-pasta-for-two",
      "salmon-orzo-with-dill-and-capers-for-two",
    ],
    heroImageUrl: "https://res.cloudinary.com/dpgm5gata/image/upload/f_auto,q_auto/v1786279107/recipes/collections-easy-dinner-ideas-for-two.jpg",
  },
  {
    slug: "romantic-dinner-ideas-for-two",
    category: "idees",
    title: "Date Night Dinners for Two",
    metaTitle: "Date Night Dinners for Two",
    metaDescription: "Choose a date night dinner for two by how much time you want to spend at the stove, from baked ziti to a last-minute steak sear.",
    intro: [
      "For time away from the stove, pick baked ziti. For a shared cooking project, take turns stirring risotto while the other person makes a salad.",
      "Steak and shrimp are best finished just before serving. Set out warm plates and prepare any sides first.",
    ],
    recipeSlugs: [
      "romantic-dinner-for-two-at-home",
      "mushroom-risotto-for-two",
      "steak-dinner-ideas-for-2",
      "easy-dinner-recipes-for-two",
      "lemon-butter-chicken-pasta-for-two",
    ],
    heroImageUrl: "https://res.cloudinary.com/dpgm5gata/image/upload/f_auto,q_auto/v1786279120/recipes/collections-romantic-dinner-ideas-for-two.jpg",
  },
  {
    slug: "slow-cooker-recipes-for-two",
    category: "guides",
    title: "How to Plan a Slow Cooker Dinner for Two",
    metaTitle: "How to Plan a Slow Cooker Dinner for Two",
    metaDescription: "Plan a small slow cooker dinner around the size of your crock, time on low and any last-minute steps for rice, gravy or pasta.",
    intro: [
      "Start with the capacity listed in the recipe. Check the fill guidance for your appliance before scaling a large recipe down to a two-serving batch.",
      "Work backward from dinner. Allow time for the final steps, especially when pasta or rice needs to finish cooking before you serve.",
    ],
    recipeSlugs: [
      "2-qt-slow-cooker-recipes",
      "slow-cooker-chicken-rice-for-two",
      "easy-slow-cooker-pasta-recipes",
    ],
    heroImageUrl: "https://res.cloudinary.com/dpgm5gata/image/upload/f_auto,q_auto/v1786279122/recipes/collections-slow-cooker-recipes-for-two.jpg",
  },
  {
    slug: "recipes-for-two",
    category: "guides",
    title: "Recipes for Two and How to Scale a Meal",
    metaTitle: "Recipes for Two and How to Scale a Meal",
    metaDescription: "Learn how to scale a dinner for two, choose the right pan and use the rest of a package in a second meal.",
    intro: [
      "Start with the pan. Half a batch in the original skillet leaves a shallow layer of sauce that reduces faster. Choose a smaller pan while keeping enough space to brown the food.",
      "For two dinners from one shopping trip, pair the spinach pasta with garlic butter chicken bites to use the remaining greens. For a weekend menu, pair the mashed potatoes with steak.",
    ],
    recipeSlugs: [
      "creamy-spinach-pasta-for-two",
      "easy-and-healthy-dinner-recipes-for-two",
      "creamy-mashed-potatoes-for-two",
      "steak-dinner-ideas-for-2",
    ],
    heroImageUrl: "https://res.cloudinary.com/dpgm5gata/image/upload/f_auto,q_auto/v1786279120/recipes/collections-recipes-for-two.jpg",
  },
  {
    slug: "easy-whole30-recipes",
    category: "guides",
    title: "Whole30 Dinner Planning for Two",
    metaTitle: "Whole30 Dinner Planning for Two",
    metaDescription: "Read labels for broth, tomatoes and seasoning blends before making a chicken skillet for two during Whole30.",
    intro: [
      "For the chicken skillet below, check the chicken for a marinade and read the ingredients on your broth and canned tomatoes. Products with the same name can contain different ingredients.",
      "Compare each label with the current rules for your program. A recipe name cannot confirm the products in your pantry.",
    ],
    recipeSlugs: [
      "whole30-chicken-skillet-tomatoes-garlic",
    ],
    heroImageUrl: "https://res.cloudinary.com/dpgm5gata/image/upload/f_auto,q_auto/v1786279114/recipes/collections-easy-whole30-recipes.jpg",
  },
  {
    slug: "easy-carnivore-recipes",
    category: "guides",
    title: "How to Read a Carnivore Dinner Recipe",
    metaTitle: "How to Read a Carnivore Dinner Recipe",
    metaDescription: "Check ingredients beyond the main cut of meat, including marinades, compound butters, spice blends and cooking liquids.",
    intro: [
      "A steak dinner can include garlic butter, vegetables and a wine reduction. Read the full method as well as the ingredient list. Look for sauces added after cooking and check pre-seasoned cuts at the store.",
      "This is a label-reading guide. We have no verified collection for this dietary pattern. Discuss restrictive eating plans with a registered dietitian before making changes.",
    ],
    heroImageUrl: "https://res.cloudinary.com/dpgm5gata/image/upload/f_auto,q_auto/v1786279107/recipes/collections-easy-carnivore-recipes.jpg",
  },
  {
    slug: "easy-low-fodmap-recipes",
    category: "guides",
    title: "Low FODMAP Meal Planning for Two",
    metaTitle: "Low FODMAP Meal Planning for Two",
    metaDescription: "Check portion sizes and hidden ingredients in packaged broth, sauces and spice blends when planning a low FODMAP meal for two.",
    intro: [
      "Start with the amount each person will eat. Divide the full batch by the actual yield, then compare each portion with a current food reference recommended by your dietitian.",
      "Check packaged broth and spice blends for onion and garlic. Record the brand and portion when discussing a meal with your dietitian. We have not verified individual recipes for low FODMAP serving sizes.",
    ],
    heroImageUrl: "https://res.cloudinary.com/dpgm5gata/image/upload/f_auto,q_auto/v1786279109/recipes/collections-easy-low-fodmap-recipes.jpg",
  },
  {
    slug: "easy-ibs-dinner-recipes",
    category: "guides",
    title: "Planning Dinner for Two With IBS",
    metaTitle: "Planning Dinner for Two With IBS",
    metaDescription: "Plan a shared dinner around individual tolerances and keep a simple record of ingredients and portions to discuss with your clinician.",
    intro: [
      "People with IBS can tolerate different foods. Agree on a base that works for both diners and keep optional toppings separate. Write down the ingredients in prepared sauces so each person can make an informed choice.",
      "If you track symptoms with a clinician, record portion size and meal timing alongside the ingredients. This guide does not certify individual dishes as suitable for IBS.",
    ],
    heroImageUrl: "https://res.cloudinary.com/dpgm5gata/image/upload/f_auto,q_auto/v1786279108/recipes/collections-easy-ibs-dinner-recipes.jpg",
  },
  {
    slug: "easy-lactose-free-dinner-recipes",
    category: "guides",
    title: "Planning a Lactose-Free Dinner for Two",
    metaTitle: "Planning a Lactose-Free Dinner for Two",
    metaDescription: "Check dairy ingredients in broth and seasonings and learn how lactose-free and dairy-free labels differ when cooking for two.",
    intro: [
      "Lactose-free milk can still contain milk proteins. A lactose-free label alone does not establish that a food is safe for someone with a milk allergy.",
      "The skillet below uses olive oil and tomatoes. Check the labels on the broth and frozen vegetables for added dairy and avoid finishing with ordinary cream if you need a lactose-free meal.",
    ],
    recipeSlugs: [
      "whole30-chicken-skillet-tomatoes-garlic",
    ],
    heroImageUrl: "https://res.cloudinary.com/dpgm5gata/image/upload/f_auto,q_auto/v1786279109/recipes/collections-easy-lactose-free-dinner-recipes.jpg",
  },
  {
    slug: "easy-meals-for-beginners",
    category: "guides",
    title: "Easy Meals for Beginners Cooking for Two",
    metaTitle: "Easy Meals for Beginners Cooking for Two",
    metaDescription: "Practice a single kitchen skill at a time with a vegetable stir-fry, stovetop mac and cheese and a skillet gnocchi dinner.",
    intro: [
      "Start with the stir-fry to practice cutting vegetables into even pieces. Prepare the sauce first so you can focus on the pan once it is hot.",
      "Next, try mac and cheese to practice gentle heat. For gnocchi, pat the pieces dry and let the underside turn golden before stirring.",
    ],
    recipeSlugs: [
      "vegetable-stir-fry-for-two",
      "mac-and-cheese-for-2",
      "one-pan-gnocchi-for-two",
    ],
    heroImageUrl: "https://res.cloudinary.com/dpgm5gata/image/upload/f_auto,q_auto/v1786279111/recipes/collections-easy-meals-for-beginners.jpg",
  },
  {
    slug: "baking-for-2",
    category: "guides",
    title: "Small-Batch Oven Dinners for Two",
    metaTitle: "Small-Batch Oven Dinners for Two",
    metaDescription: "Choose a small baking dish for two and compare a puff pastry chicken pot pie, baked ziti, lasagna and stuffed peppers.",
    intro: [
      "Choose a dish that keeps the filling close to the depth in the recipe. A shallow layer dries at the edges while a deeper filling can take longer to heat through.",
      "For a crisp pastry top, follow the pot pie instructions. For browned cheese, try baked ziti or lasagna. Check that any skillet and handle are oven-safe before transferring them.",
    ],
    recipeSlugs: [
      "chicken-pot-pie-for-2",
      "romantic-dinner-for-two-at-home",
      "easy-lasagna-recipe",
      "stuffed-peppers-for-two",
    ],
    heroImageUrl: "https://res.cloudinary.com/dpgm5gata/image/upload/f_auto,q_auto/v1786279103/recipes/collections-baking-for-2.jpg",
  },
]

export function getHubBySlug(slug: string): Hub | undefined {
  return HUBS.find((h) => h.slug === slug)
}

/**
 * Reverse mapping: which hub should a recipe link up to (link silo leaf→hub)?
 * Priority by tag — first matching tag wins.
 */
export function getHubForRecipe(tags: string[]): Hub | undefined {
  const priority: Array<[string, string]> = [
    // healthy hub merged into easy-dinner-ideas (2026-08-20 cannibalization
    // consolidation) — healthy-tagged recipes now link to the generic head hub.
    ["healthy", "easy-dinner-ideas-for-two"],
    ["romantic", "romantic-dinner-ideas-for-two"],
    ["date night", "romantic-dinner-ideas-for-two"],
    ["slow cooker", "slow-cooker-recipes-for-two"],
    // crockpot hub merged into slow-cooker (2026-08-20) — same appliance, one page.
    ["crockpot", "slow-cooker-recipes-for-two"],
    ["low fodmap", "easy-low-fodmap-recipes"],
    ["whole30", "easy-whole30-recipes"],
    ["carnivore", "easy-carnivore-recipes"],
    ["beginner", "easy-meals-for-beginners"],
    ["baking", "baking-for-2"],
    ["dessert", "baking-for-2"],
    ["lactose free", "easy-lactose-free-dinner-recipes"],
    ["thanksgiving", "recipes-for-two"],
    ["easter", "recipes-for-two"],
    ["easy", "easy-dinner-ideas-for-two"],
  ]
  const lower = tags.map((t) => t.toLowerCase())
  for (const [tag, slug] of priority) {
    if (lower.some((t) => t.includes(tag))) return getHubBySlug(slug)
  }
  // Fallback : toute recette « for two » / dinner remonte au hub maître
  // (silo leaf→hub garanti — aucune recette sans lien vers un hub).
  if (lower.some((t) => t.includes("dinner") || t.includes("for two") || t.includes("two"))) {
    return getHubBySlug("recipes-for-two")
  }
  return undefined
}

/** Cluster ID → hub slug (one pillar per cluster — topical authority silo). */
const CLUSTER_TO_HUB: Record<string, string> = {
  "chicken-dinners-for-two": "easy-dinner-ideas-for-two",
  "small-batch-slow-cooker": "slow-cooker-recipes-for-two",
  "one-pan-dinners-for-two": "easy-dinner-ideas-for-two",
  "asian-inspired-dinners": "easy-dinner-ideas-for-two",
  // budget-meals + quick-healthy hubs merged into easy-dinner-ideas (2026-08-20).
  "budget-meals-for-two": "easy-dinner-ideas-for-two",
  "quick-healthy-dinners": "easy-dinner-ideas-for-two",
}

/**
 * Hub for a cluster (leaf→pillar link). Falls back to getHubForRecipe
 * so every recipe still has a pillar even if its cluster has no hub.
 */
export function getHubForCluster(clusterId: string, tags: string[]): Hub | undefined {
  const slug = CLUSTER_TO_HUB[clusterId]
  if (slug) return getHubBySlug(slug)
  return getHubForRecipe(tags)
}
