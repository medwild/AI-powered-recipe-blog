/**
 * Public-only Safety Containment Gate (Track A — TRACK-A-CONTAINMENT-1.0.1).
 *
 * Enforces data/safety-containment.json fail-closed at snapshot load, build,
 * export, and route redirect resolution.
 *
 * Security & Safety Invariants:
 * - Strictly requires active === true (rejects false, null, missing, or non-boolean).
 *   Deactivation or reinstatement requires a separately authorized versioned release.
 * - Strictly locks contractVersion, programId, scenario, baseline fingerprint,
 *   expectedContainedCounts, approved HTTP 307 destination, exact [14, 15, 33, 41]
 *   (id, slug) target scope, and orphaned category redirect scope.
 * - Never auto-expires based on reviewDeadlineUtc (autoDeactivateOnDeadline must be false).
 * - Rejects any snapshot containing restricted recipe IDs, slugs, ratings, or linked articles.
 */

import permittedRoutes from "./permitted-recipe-additions.json"
import baseline from "./contained-baseline.json"
import fs from "node:fs"
import path from "node:path"
import type { PublicSnapshotPayload } from "./public-types"
import { computeSnapshotContentHash } from "../scripts/public-snapshot-schema"

export const EXPECTED_CONTRACT_VERSION = "TRACK-A-CONTAINMENT-1.0.1" as const
export const EXPECTED_PROGRAM_ID = "R1-D.5-Supp-V2-Track-A" as const
export const EXPECTED_SCENARIO = "C" as const
export const APPROVED_REDIRECT_DESTINATION = "/recipes/category/small-batch" as const
export const EXPECTED_REDIRECT_STATUS = 307 as const
export const EXPECTED_ENFORCEMENT_POLICY = "FAIL_CLOSED_NO_AUTO_EXPIRY" as const

export const EXPECTED_BASELINE = {
  source: "github-main-post-r1c-verified",
  commitSha: "22d754dea5e0305a59e8f495ced4821b8ac9f200",
  snapshotSha256: "84720f1dff869db224cedf5beae1fa1a5a6949c4126a6276570d4d9ce6513914",
  contentHash: "c2f29fc907db1f49cccc95648de871d89b8089111d47f70ce1d8728ee3106c84",
  sourceUpdatedAt: "2026-11-30T17:40:58.497Z",
  expectedBaselineCounts: {
    recipes: 52,
    articles: 1,
    ratedRecipes: 7,
    categories: 153,
  },
} as const

export const EXPECTED_CONTAINED_COUNTS = {
  recipes: 48,
  articles: 1,
  ratedRecipes: 6,
  categories: 137,
  canonicalCategories: 13,
} as const

export const AUTHORIZED_RESTRICTED_TARGETS = [
  {
    id: 14,
    slug: "chocolate-lava-cakes-for-two",
    safetyTicket: "KT-R1D-014",
    classification: "CONFIRMED_SAFETY_EXCEPTION",
    disposition: "MANDATORY_CONFIRMED_RESTRICTION",
  },
  {
    id: 15,
    slug: "chocolate-chip-cookies-for-2",
    safetyTicket: "KT-R1D-015",
    classification: "REQUIRES_VALIDATION",
    disposition: "PRECAUTIONARY_RESTRICTION_PENDING_VALIDATION",
  },
  {
    id: 33,
    slug: "dessert-for-2",
    safetyTicket: "KT-R1D-033",
    classification: "CONFIRMED_SAFETY_EXCEPTION",
    disposition: "MANDATORY_CONFIRMED_RESTRICTION",
  },
  {
    id: 41,
    slug: "edible-cookie-dough-recipe-for-2",
    safetyTicket: "KT-R1D-041",
    classification: "CONFIRMED_SAFETY_EXCEPTION",
    disposition: "MANDATORY_CONFIRMED_RESTRICTION",
  },
] as const

export const AUTHORIZED_ORPHANED_CATEGORY_REDIRECTS = [
  {
    from: "/recipes/category/baking",
    to: APPROVED_REDIRECT_DESTINATION,
    status: EXPECTED_REDIRECT_STATUS,
  },
  {
    from: "/recipes/category/cookies",
    to: APPROVED_REDIRECT_DESTINATION,
    status: EXPECTED_REDIRECT_STATUS,
  },
] as const

export interface RestrictedRecipeEntry {
  id: number
  slug: string
  safetyTicket: string
  classification: "CONFIRMED_SAFETY_EXCEPTION" | "REQUIRES_VALIDATION"
  disposition: "MANDATORY_CONFIRMED_RESTRICTION" | "PRECAUTIONARY_RESTRICTION_PENDING_VALIDATION"
  redirectFrom: string[]
  redirectTo: string
  redirectStatus: 307
  reason: string
}

export interface SafetyContainmentContract {
  contractVersion: string
  programId: string
  scenario: "C"
  active: boolean
  activatedAtUtc: string
  reviewDeadlineUtc: string
  autoDeactivateOnDeadline: false
  enforcementPolicy: "FAIL_CLOSED_NO_AUTO_EXPIRY"
  reinstatementPolicy: string
  baseline: {
    source: string
    commitSha: string
    snapshotSha256: string
    contentHash: string
    sourceUpdatedAt: string
    expectedBaselineCounts: {
      recipes: number
      articles: number
      ratedRecipes: number
      categories: number
    }
  }
  expectedContainedCounts: {
    recipes: number
    articles: number
    ratedRecipes: number
    categories: number
    canonicalCategories: number
  }
  approvedRedirectDestination: string
  redirectHttpStatus: 307
  restrictedRecipes: RestrictedRecipeEntry[]
  orphanedNonCanonicalCategoryRedirects: Array<{
    from: string
    to: string
    status: 307
  }>
}

let cachedContract: SafetyContainmentContract | null = null

export function getSafetyContainmentPath(): string {
  return path.resolve(process.cwd(), "data/safety-containment.json")
}

export function loadSafetyContainmentContract(
  contractPath = getSafetyContainmentPath(),
): SafetyContainmentContract {
  if (cachedContract && contractPath === getSafetyContainmentPath()) {
    validateSafetyContainmentContract(cachedContract)
    return cachedContract
  }
  if (!fs.existsSync(contractPath)) {
    throw new Error(`SAFETY_CONTAINMENT_MISSING: Contract missing at ${contractPath}. Fail-closed abort.`)
  }
  const parsed = JSON.parse(fs.readFileSync(contractPath, "utf8")) as SafetyContainmentContract
  validateSafetyContainmentContract(parsed)
  if (contractPath === getSafetyContainmentPath()) {
    cachedContract = parsed
  }
  return parsed
}

function isValidIsoUtcTimestamp(value: unknown): value is string {
  return typeof value === "string" && value.endsWith("Z") && Number.isFinite(Date.parse(value))
}

export function validateSafetyContainmentContract(contract: SafetyContainmentContract): void {
  if (!contract || typeof contract !== "object" || Array.isArray(contract)) {
    throw new Error("SAFETY_CONTAINMENT_INVALID_CONTRACT: Safety containment contract must be a plain object.")
  }

  // TRACK-A-SEC-001: Strictly enforce active === true. No runtime flag-flip bypass.
  if (contract.active !== true) {
    throw new Error(
      `SAFETY_CONTAINMENT_CONTRACT_INACTIVE: Safety containment contract requires active === true (received ${JSON.stringify(contract.active)}). Deactivation or reinstatement requires a separate authorized versioned release.`,
    )
  }

  // TRACK-A-SEC-002: Lock contract identity, non-expiring policy, and authorized scope.
  if (contract.contractVersion !== EXPECTED_CONTRACT_VERSION) {
    throw new Error(
      `SAFETY_CONTAINMENT_VERSION_MISMATCH: Expected contractVersion "${EXPECTED_CONTRACT_VERSION}", got ${JSON.stringify(contract.contractVersion)}.`,
    )
  }
  if (contract.programId !== EXPECTED_PROGRAM_ID) {
    throw new Error(
      `SAFETY_CONTAINMENT_PROGRAM_MISMATCH: Expected programId "${EXPECTED_PROGRAM_ID}", got ${JSON.stringify(contract.programId)}.`,
    )
  }
  if (contract.scenario !== EXPECTED_SCENARIO) {
    throw new Error(
      `SAFETY_CONTAINMENT_SCENARIO_MISMATCH: Expected scenario "${EXPECTED_SCENARIO}", got ${JSON.stringify(contract.scenario)}.`,
    )
  }
  if (!isValidIsoUtcTimestamp(contract.activatedAtUtc)) {
    throw new Error(`SAFETY_CONTAINMENT_INVALID_TIMESTAMP: Invalid activatedAtUtc ${JSON.stringify(contract.activatedAtUtc)}.`)
  }
  if (!isValidIsoUtcTimestamp(contract.reviewDeadlineUtc)) {
    throw new Error(`SAFETY_CONTAINMENT_INVALID_TIMESTAMP: Invalid reviewDeadlineUtc ${JSON.stringify(contract.reviewDeadlineUtc)}.`)
  }
  if (contract.autoDeactivateOnDeadline !== false) {
    throw new Error(
      "SAFETY_CONTAINMENT_POLICY_VIOLATION: autoDeactivateOnDeadline must be false (restrictions cannot auto-expire).",
    )
  }
  if (contract.enforcementPolicy !== EXPECTED_ENFORCEMENT_POLICY) {
    throw new Error(
      `SAFETY_CONTAINMENT_POLICY_VIOLATION: Invalid enforcementPolicy ${JSON.stringify(contract.enforcementPolicy)}.`,
    )
  }
  if (typeof contract.reinstatementPolicy !== "string" || contract.reinstatementPolicy.trim().length === 0) {
    throw new Error("SAFETY_CONTAINMENT_POLICY_VIOLATION: Missing reinstatementPolicy.")
  }

  if (contract.redirectHttpStatus !== EXPECTED_REDIRECT_STATUS) {
    throw new Error(
      `SAFETY_CONTAINMENT_REDIRECT_MISMATCH: Invalid redirectHttpStatus ${JSON.stringify(contract.redirectHttpStatus)}.`,
    )
  }
  if (contract.approvedRedirectDestination !== APPROVED_REDIRECT_DESTINATION) {
    throw new Error(
      `SAFETY_CONTAINMENT_REDIRECT_MISMATCH: Invalid approvedRedirectDestination ${JSON.stringify(contract.approvedRedirectDestination)}.`,
    )
  }

  // Validate baseline lock
  if (!contract.baseline || typeof contract.baseline !== "object" || Array.isArray(contract.baseline)) {
    throw new Error("SAFETY_CONTAINMENT_BASELINE_MISMATCH: Missing baseline metadata.")
  }
  if (
    contract.baseline.source !== EXPECTED_BASELINE.source ||
    contract.baseline.commitSha !== EXPECTED_BASELINE.commitSha ||
    contract.baseline.snapshotSha256 !== EXPECTED_BASELINE.snapshotSha256 ||
    contract.baseline.contentHash !== EXPECTED_BASELINE.contentHash ||
    contract.baseline.sourceUpdatedAt !== EXPECTED_BASELINE.sourceUpdatedAt
  ) {
    throw new Error("SAFETY_CONTAINMENT_BASELINE_MISMATCH: Baseline reference or hash does not match authorized R1-C baseline 22d754de.")
  }
  const baseCounts = contract.baseline.expectedBaselineCounts
  if (
    !baseCounts ||
    baseCounts.recipes !== EXPECTED_BASELINE.expectedBaselineCounts.recipes ||
    baseCounts.articles !== EXPECTED_BASELINE.expectedBaselineCounts.articles ||
    baseCounts.ratedRecipes !== EXPECTED_BASELINE.expectedBaselineCounts.ratedRecipes ||
    baseCounts.categories !== EXPECTED_BASELINE.expectedBaselineCounts.categories
  ) {
    throw new Error("SAFETY_CONTAINMENT_BASELINE_MISMATCH: Baseline counts do not match authorized 52/1/7/153 baseline.")
  }

  // Validate expectedContainedCounts lock
  const counts = contract.expectedContainedCounts
  if (
    !counts ||
    typeof counts !== "object" ||
    counts.recipes !== EXPECTED_CONTAINED_COUNTS.recipes ||
    counts.articles !== EXPECTED_CONTAINED_COUNTS.articles ||
    counts.ratedRecipes !== EXPECTED_CONTAINED_COUNTS.ratedRecipes ||
    counts.categories !== EXPECTED_CONTAINED_COUNTS.categories ||
    counts.canonicalCategories !== EXPECTED_CONTAINED_COUNTS.canonicalCategories
  ) {
    throw new Error(
      `SAFETY_CONTAINMENT_EXPECTED_COUNTS_MISMATCH: expectedContainedCounts must strictly match ${JSON.stringify(EXPECTED_CONTAINED_COUNTS)}, got ${JSON.stringify(counts)}.`,
    )
  }

  // Lock exact authorized restricted target set [14, 15, 33, 41]
  if (!Array.isArray(contract.restrictedRecipes)) {
    throw new Error("SAFETY_CONTAINMENT_SCOPE_MISMATCH: restrictedRecipes must be an array.")
  }
  if (contract.restrictedRecipes.length !== AUTHORIZED_RESTRICTED_TARGETS.length) {
    throw new Error(
      `SAFETY_CONTAINMENT_SCOPE_MISMATCH: Expected exactly ${AUTHORIZED_RESTRICTED_TARGETS.length} restricted recipes, got ${contract.restrictedRecipes.length}.`,
    )
  }

  const authorizedById = new Map<number, (typeof AUTHORIZED_RESTRICTED_TARGETS)[number]>(
    AUTHORIZED_RESTRICTED_TARGETS.map((t) => [t.id, t]),
  )
  const seenIds = new Set<number>()
  const seenSlugs = new Set<string>()

  for (const entry of contract.restrictedRecipes) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      throw new Error("SAFETY_CONTAINMENT_SCOPE_MISMATCH: Restricted recipe entry must be an object.")
    }
    if (!Number.isInteger(entry.id) || entry.id <= 0) {
      throw new Error(`SAFETY_CONTAINMENT_SCOPE_MISMATCH: Invalid restricted recipe id ${JSON.stringify(entry.id)}.`)
    }
    if (typeof entry.slug !== "string" || entry.slug.length === 0) {
      throw new Error(`SAFETY_CONTAINMENT_SCOPE_MISMATCH: Invalid restricted recipe slug for id ${entry.id}.`)
    }
    if (seenIds.has(entry.id) || seenSlugs.has(entry.slug)) {
      throw new Error(`SAFETY_CONTAINMENT_SCOPE_MISMATCH: Duplicate restricted recipe entry ${entry.id}:${entry.slug}.`)
    }

    const expectedTarget = authorizedById.get(entry.id)
    if (!expectedTarget) {
      throw new Error(
        `SAFETY_CONTAINMENT_SCOPE_MISMATCH: Unauthorized restricted recipe ID ${entry.id} (${entry.slug}).`,
      )
    }
    if (entry.slug !== expectedTarget.slug) {
      throw new Error(
        `SAFETY_CONTAINMENT_SCOPE_MISMATCH: Restricted recipe #${entry.id} slug mismatch: expected "${expectedTarget.slug}", got "${entry.slug}".`,
      )
    }
    if (
      entry.safetyTicket !== expectedTarget.safetyTicket ||
      entry.classification !== expectedTarget.classification ||
      entry.disposition !== expectedTarget.disposition
    ) {
      throw new Error(
        `SAFETY_CONTAINMENT_SCOPE_MISMATCH: Restricted recipe #${entry.id} metadata mismatch for ${entry.slug}.`,
      )
    }

    if (entry.redirectTo !== APPROVED_REDIRECT_DESTINATION || entry.redirectStatus !== EXPECTED_REDIRECT_STATUS) {
      throw new Error(
        `SAFETY_CONTAINMENT_REDIRECT_MISMATCH: Invalid redirect config for restricted recipe ${entry.id}:${entry.slug} (expected 307 -> ${APPROVED_REDIRECT_DESTINATION}, got ${entry.redirectStatus} -> ${entry.redirectTo}).`,
      )
    }

    const expectedSources = [`/recipes/${expectedTarget.slug}`, `/recettes/${expectedTarget.slug}`]
    if (
      !Array.isArray(entry.redirectFrom) ||
      entry.redirectFrom.length !== expectedSources.length ||
      !expectedSources.every((src) => entry.redirectFrom.includes(src))
    ) {
      throw new Error(
        `SAFETY_CONTAINMENT_REDIRECT_MISMATCH: Restricted recipe ${entry.id}:${entry.slug} redirectFrom must exactly cover ${expectedSources.join(", ")}.`,
      )
    }

    seenIds.add(entry.id)
    seenSlugs.add(entry.slug)
  }

  for (const requiredTarget of AUTHORIZED_RESTRICTED_TARGETS) {
    if (!seenIds.has(requiredTarget.id)) {
      throw new Error(
        `SAFETY_CONTAINMENT_SCOPE_MISMATCH: Missing authorized restricted target ${requiredTarget.id}:${requiredTarget.slug}.`,
      )
    }
  }

  // Lock exact orphaned non-canonical category redirect scope
  if (!Array.isArray(contract.orphanedNonCanonicalCategoryRedirects)) {
    throw new Error("SAFETY_CONTAINMENT_REDIRECT_MISMATCH: orphanedNonCanonicalCategoryRedirects must be an array.")
  }
  if (contract.orphanedNonCanonicalCategoryRedirects.length !== AUTHORIZED_ORPHANED_CATEGORY_REDIRECTS.length) {
    throw new Error(
      `SAFETY_CONTAINMENT_REDIRECT_MISMATCH: Expected exactly ${AUTHORIZED_ORPHANED_CATEGORY_REDIRECTS.length} orphaned category redirects, got ${contract.orphanedNonCanonicalCategoryRedirects.length}.`,
    )
  }
  const seenCategorySources = new Set<string>()
  const authorizedCatMap = new Map<string, (typeof AUTHORIZED_ORPHANED_CATEGORY_REDIRECTS)[number]>(
    AUTHORIZED_ORPHANED_CATEGORY_REDIRECTS.map((c) => [c.from, c]),
  )
  for (const catRedir of contract.orphanedNonCanonicalCategoryRedirects) {
    if (!catRedir || typeof catRedir !== "object" || seenCategorySources.has(catRedir.from)) {
      throw new Error(`SAFETY_CONTAINMENT_REDIRECT_MISMATCH: Invalid or duplicate orphaned category redirect ${JSON.stringify(catRedir)}.`)
    }
    const expectedCat = authorizedCatMap.get(catRedir.from)
    if (!expectedCat || catRedir.to !== expectedCat.to || catRedir.status !== expectedCat.status) {
      throw new Error(
        `SAFETY_CONTAINMENT_REDIRECT_MISMATCH: Orphaned category redirect mismatch for ${JSON.stringify(catRedir)}.`,
      )
    }
    seenCategorySources.add(catRedir.from)
  }
}

export function getRestrictedRecipeRedirect(
  slug: string,
  contract = loadSafetyContainmentContract(),
): string | null {
  validateSafetyContainmentContract(contract)
  const match = contract.restrictedRecipes.find((r) => r.slug === slug)
  return match ? match.redirectTo : null
}

export function assertSnapshotSafeAgainstContainment(
  snapshot: PublicSnapshotPayload,
  contract = loadSafetyContainmentContract(),
): void {
  validateSafetyContainmentContract(contract)

  // Recompute contentHash to prevent tampering or unverified snapshot swaps
  const recomputedHash = computeSnapshotContentHash(snapshot)
  if (recomputedHash !== snapshot.contentHash) {
    throw new Error(
      `Public snapshot contentHash mismatch: expected ${recomputedHash}, got ${snapshot.contentHash}.`,
    )
  }

  const restrictedIds = new Set<number>([
    ...AUTHORIZED_RESTRICTED_TARGETS.map((r) => r.id),
    ...contract.restrictedRecipes.map((r) => r.id),
  ])
  const restrictedSlugs = new Set<string>([
    ...AUTHORIZED_RESTRICTED_TARGETS.map((r) => r.slug),
    ...contract.restrictedRecipes.map((r) => r.slug),
  ])

  const leakedIds = snapshot.recipes.filter((r) => restrictedIds.has(r.id)).map((r) => r.id)
  if (leakedIds.length > 0) {
    throw new Error(
      `SAFETY_CONTAINMENT_VIOLATION: Restricted recipe IDs [${leakedIds.join(", ")}] present in public snapshot.`,
    )
  }

  const leakedSlugs = snapshot.recipes
    .filter((r) => restrictedSlugs.has(r.slug))
    .map((r) => r.slug)
  if (leakedSlugs.length > 0) {
    throw new Error(
      `SAFETY_CONTAINMENT_VIOLATION: Restricted recipe slugs [${leakedSlugs.join(", ")}] present in public snapshot.`,
    )
  }

  const leakedRatings = Object.keys(snapshot.ratingsByRecipeId).filter((idStr) =>
    restrictedIds.has(Number(idStr)),
  )
  if (leakedRatings.length > 0) {
    throw new Error(
      `SAFETY_CONTAINMENT_VIOLATION: Restricted recipe ratings [${leakedRatings.join(", ")}] present in public snapshot.`,
    )
  }

  const leakedArticles = snapshot.articles
    .filter((a) => a.linked_content_id !== null && restrictedIds.has(a.linked_content_id))
    .map((a) => a.id)
  if (leakedArticles.length > 0) {
    throw new Error(
      `SAFETY_CONTAINMENT_VIOLATION: Articles [${leakedArticles.join(", ")}] link to restricted recipe IDs.`,
    )
  }

  const expected = EXPECTED_CONTAINED_COUNTS
  // Freeze the original identities, not the size of future releases.
  const recipes = new Map(snapshot.recipes.map(r => [r.id, r.slug]))
  const original = Object.entries(baseline.recipes)
  if (
    original.length !== expected.recipes ||
    snapshot.counts.recipes !== snapshot.recipes.length ||
    recipes.size !== snapshot.recipes.length ||
    new Set(recipes.values()).size !== recipes.size ||
    original.some(([id, slug]) => recipes.get(Number(id)) !== slug)
  ) {
    throw new Error("SAFETY_CONTAINMENT_COUNT_MISMATCH: Missing or replaced baseline recipe, duplicate identity or inconsistent count.")
  }

  // Extend only with reviewed routes. This does not publish or export a draft.
  const permittedAdditions = new Set(permittedRoutes)
  const categories = new Set(baseline.categories)
  if (categories.size !== expected.categories) {
    throw new Error("SAFETY_CONTAINMENT_COUNT_MISMATCH: Invalid category baseline.")
  }
  for (const recipe of snapshot.recipes) {
    if (Object.hasOwn(baseline.recipes, recipe.id)) continue
    if (!Number.isSafeInteger(recipe.id) || recipe.id <= 0 || !permittedAdditions.has(recipe.slug)) {
      throw new Error("SAFETY_CONTAINMENT_VIOLATION: Unexpected recipe addition.")
    }
    for (const tag of recipe.tags) categories.add(tag)
  }
  if (
    snapshot.articles.length !== expected.articles ||
    snapshot.counts.articles !== expected.articles
  ) {
    throw new Error(
      `SAFETY_CONTAINMENT_COUNT_MISMATCH: Expected ${expected.articles} articles, got ${snapshot.articles.length}.`,
    )
  }
  if (
    Object.keys(snapshot.ratingsByRecipeId).length !== expected.ratedRecipes ||
    snapshot.counts.ratedRecipes !== expected.ratedRecipes
  ) {
    throw new Error(
      `SAFETY_CONTAINMENT_COUNT_MISMATCH: Expected ${expected.ratedRecipes} rated recipes, got ${Object.keys(snapshot.ratingsByRecipeId).length}.`,
    )
  }
  if (
    snapshot.categories.length !== categories.size ||
    snapshot.counts.categories !== categories.size ||
    new Set(snapshot.categories).size !== categories.size ||
    snapshot.categories.some(category => !categories.has(category))
  ) {
    throw new Error(
      `SAFETY_CONTAINMENT_COUNT_MISMATCH: Expected the ${categories.size} baseline and additional categories, got ${snapshot.categories.length}.`,
    )
  }
}
