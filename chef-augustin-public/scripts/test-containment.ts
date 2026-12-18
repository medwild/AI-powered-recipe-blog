/**
 * Positive and Negative Regression Tests for Track A Public Safety Containment
 * (TRACK-A-CONTAINMENT-1.0.1).
 *
 * Strictly public-only test suite with zero private Studio imports or database dependencies.
 * Private Studio exporter containment tests run separately from the Studio root.
 */

import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { NextRequest } from "next/server"
import nextConfig from "../next.config.mjs"
import { GET as recettesRedirectGet } from "../app/recettes/[slug]/route"
import { computeSnapshotContentHash, validatePublicSnapshot, type PublicSnapshotPayload } from "./public-snapshot-schema"
import {
  APPROVED_REDIRECT_DESTINATION,
  AUTHORIZED_ORPHANED_CATEGORY_REDIRECTS,
  AUTHORIZED_RESTRICTED_TARGETS,
  EXPECTED_CONTAINED_COUNTS,
  EXPECTED_CONTRACT_VERSION,
  assertSnapshotSafeAgainstContainment,
  getRestrictedRecipeRedirect,
  loadSafetyContainmentContract,
  validateSafetyContainmentContract,
} from "../lib/safety-containment"
import { HUBS } from "../lib/hub-content"

function buildSynthetic52RecipeSnapshot(containedSnapshot: PublicSnapshotPayload): PublicSnapshotPayload {
  const clone = structuredClone(containedSnapshot)
  for (const target of AUTHORIZED_RESTRICTED_TARGETS) {
    const sample = structuredClone(containedSnapshot.recipes[0])
    sample.id = target.id
    sample.slug = target.slug
    clone.recipes.push(sample)
  }
  clone.counts.recipes = clone.recipes.length
  clone.ratingsByRecipeId["14"] = { avg: 4.9, count: 12 }
  clone.counts.ratedRecipes = Object.keys(clone.ratingsByRecipeId).length
  clone.contentHash = computeSnapshotContentHash(clone)
  return clone
}

async function main() {
  const contract = loadSafetyContainmentContract()
  const snapshotPath = path.resolve(process.cwd(), "data/public-content.json")
  const snapshot = JSON.parse(fs.readFileSync(snapshotPath, "utf8")) as PublicSnapshotPayload
  const uncontained52Snapshot = buildSynthetic52RecipeSnapshot(snapshot)

  // =========================================================================
  // CORE PUBLIC CONTAINMENT & REDIRECT TESTS
  // =========================================================================

  // 1. Positive contract & contained snapshot check
  validateSafetyContainmentContract(contract)
  assertSnapshotSafeAgainstContainment(snapshot, contract)
  assert.equal(contract.active, true)
  assert.equal(contract.contractVersion, EXPECTED_CONTRACT_VERSION)
  assert.equal(contract.restrictedRecipes.map((r) => r.id).join(","), "14,15,33,41")
  assert.equal(contract.autoDeactivateOnDeadline, false)
  assert.equal(snapshot.recipes.length, snapshot.counts.recipes)
  assert.equal(snapshot.articles.length, 1)
  assert.equal(snapshot.categories.length, snapshot.counts.categories)
  assert.equal(Object.keys(snapshot.ratingsByRecipeId).length, 6)

  // 2. Reject snapshot if ANY restricted ID [14, 15, 33, 41] is reintroduced
  for (const restricted of contract.restrictedRecipes) {
    const clone = structuredClone(snapshot)
    const sample = structuredClone(clone.recipes[0])
    sample.id = restricted.id
    sample.slug = `synthetic-${restricted.slug}`
    clone.recipes.push(sample)
    clone.counts.recipes = clone.recipes.length
    clone.contentHash = computeSnapshotContentHash(clone)

    assert.throws(
      () => assertSnapshotSafeAgainstContainment(clone, contract),
      /SAFETY_CONTAINMENT_VIOLATION/,
      `Must reject synthetic snapshot containing restricted ID ${restricted.id}`,
    )
  }

  // 3. Reject snapshot if restricted slug appears under a different ID
  {
    const clone = structuredClone(snapshot)
    const sample = structuredClone(clone.recipes[0])
    sample.id = 99999
    sample.slug = "edible-cookie-dough-recipe-for-2"
    clone.recipes.push(sample)
    clone.counts.recipes = clone.recipes.length
    clone.contentHash = computeSnapshotContentHash(clone)

    assert.throws(
      () => assertSnapshotSafeAgainstContainment(clone, contract),
      /SAFETY_CONTAINMENT_VIOLATION/,
      "Must reject synthetic snapshot containing restricted slug",
    )
  }

  // 4. Reject snapshot with tampered contentHash
  {
    const clone = structuredClone(snapshot)
    clone.contentHash = "0".repeat(64)
    assert.throws(
      () => assertSnapshotSafeAgainstContainment(clone, contract),
      /contentHash mismatch/,
      "Must reject tampered contentHash",
    )
  }

  // 5. Reject contract that attempts automatic expiry on deadline
  {
    const badContract = structuredClone(contract) as unknown as Record<string, unknown>
    badContract.autoDeactivateOnDeadline = true
    assert.throws(
      () => validateSafetyContainmentContract(badContract as never),
      /autoDeactivateOnDeadline/,
      "Must forbid automatic expiration on review deadline",
    )
  }

  // Exercise growth in memory even after the pilot has been released.
  {
    const expanded = structuredClone(snapshot)
    const slug = "chickpea-curry-for-two-tomato-based-no-coconut-milk-one-can"
    if (!expanded.recipes.some(r => r.slug === slug)) {
      const tags = ["budget meals", "chickpea curry", "no coconut milk", "vegetarian"]
      expanded.recipes.push({ ...expanded.recipes[0], id: 99999, slug, tags })
      expanded.categories = [...new Set([...expanded.categories, ...tags])].sort()
      expanded.counts.categories = expanded.categories.length
      expanded.counts.recipes = expanded.recipes.length
    }
    expanded.contentHash = computeSnapshotContentHash(expanded)
    assertSnapshotSafeAgainstContainment(expanded, contract)

    const pilot = expanded.recipes.find(r => r.slug === slug)!
    const image = `https://res.cloudinary.com/example/images/v123/recipes/reviewed/${"a".repeat(64)}/curry.webp`
    for (const url of [image, image.replace("https:", "http:"), image.replace(".com/", ".com.invalid/"), image.replace("reviewed", "other")]) {
      pilot.heroImageUrl = url
      expanded.contentHash = computeSnapshotContentHash(expanded)
      assert.equal(validatePublicSnapshot(expanded).ok, url === image)
    }
    pilot.heroImageUrl = image
    expanded.contentHash = computeSnapshotContentHash(expanded)

    function rejectChange(change: (s: PublicSnapshotPayload) => void) {
      const modified = structuredClone(expanded)
      change(modified)
      modified.contentHash = computeSnapshotContentHash(modified)
      assert.throws(() => assertSnapshotSafeAgainstContainment(modified, contract),
        /SAFETY_CONTAINMENT_(COUNT_MISMATCH|VIOLATION)/)
    }
    rejectChange(s => { s.counts.recipes-- })
    rejectChange(s => { s.recipes = s.recipes.filter(r => r.id !== 1); s.counts.recipes-- })
    rejectChange(s => { s.recipes.find(r => r.id === 1)!.slug = "replacement" })
    rejectChange(s => { s.recipes.find(r => r.slug === slug)!.slug = "unreviewed" })
    rejectChange(s => { s.recipes.find(r => r.slug === slug)!.id = 1 })
    rejectChange(s => { s.recipes.find(r => r.slug === slug)!.slug = s.recipes.find(r => r.id === 1)!.slug })
    rejectChange(s => { s.categories[0] = "unrelated" })
    rejectChange(s => { s.categories.pop(); s.counts.categories-- })
    for (const target of contract.restrictedRecipes) {
      rejectChange(s => { s.recipes.find(r => r.slug === slug)!.id = target.id })
      rejectChange(s => { s.recipes.find(r => r.slug === slug)!.slug = target.slug })
    }
  }

  // 7. Redirect verification in next.config.mjs & /recettes/[slug] resolver
  assert.ok(typeof nextConfig.redirects === "function", "nextConfig.redirects must be defined")
  const configuredRedirects = await nextConfig.redirects()
  const sourceCounts = new Map<string, number>()
  for (const r of configuredRedirects) {
    sourceCounts.set(r.source, (sourceCounts.get(r.source) ?? 0) + 1)
  }
  const duplicateSources = Array.from(sourceCounts.entries()).filter(([, c]) => c > 1)
  assert.deepEqual(
    duplicateSources,
    [],
    `Duplicate redirect sources in next.config.mjs: ${JSON.stringify(duplicateSources)}`,
  )

  for (const restricted of contract.restrictedRecipes) {
    const expectedSource = `/recipes/${restricted.slug}`
    const rule = configuredRedirects.find((r) => r.source === expectedSource)
    assert.ok(rule, `Missing redirect rule for ${expectedSource}`)
    assert.equal(rule.permanent, false, `Redirect for ${expectedSource} must be temporary (permanent: false -> 307)`)
    assert.equal(rule.destination, APPROVED_REDIRECT_DESTINATION)
    assert.equal(getRestrictedRecipeRedirect(restricted.slug, contract), APPROVED_REDIRECT_DESTINATION)

    const destinationChain = configuredRedirects.find((r) => r.source === rule.destination)
    assert.equal(destinationChain, undefined, `Redirect destination ${rule.destination} must not chain`)
  }

  for (const catRedir of contract.orphanedNonCanonicalCategoryRedirects) {
    const rule = configuredRedirects.find((r) => r.source === catRedir.from)
    assert.ok(rule, `Missing orphaned category redirect ${catRedir.from}`)
    assert.equal(rule.permanent, false)
    assert.equal(rule.destination, APPROVED_REDIRECT_DESTINATION)
  }

  // 8. Verify static baking-for-2 hub prose does not promote restricted recipes
  const bakingHub = HUBS.find((h) => h.slug === "baking-for-2")
  assert.ok(bakingHub)
  const hubText = `${bakingHub.metaTitle} ${bakingHub.metaDescription} ${bakingHub.intro.join(" ")}`
  assert.equal(
    /lava cake|cookie dough|chocolate chip cookie/i.test(hubText),
    false,
    "baking-for-2 prose still promotes restricted recipes",
  )

  // =========================================================================
  // TRACK-A-CONTAINMENT-1.0.1 HARDENING & NEGATIVE REGRESSION TESTS
  // =========================================================================

  // 9. TRACK-A-SEC-001: Reject active=false against uncontained 52-recipe snapshot, contained snapshot, and redirect helper
  {
    const inactiveContract = structuredClone(contract) as unknown as Record<string, unknown>
    inactiveContract.active = false

    assert.throws(
      () => validateSafetyContainmentContract(inactiveContract as never),
      /SAFETY_CONTAINMENT_CONTRACT_INACTIVE/,
      "Must reject contract with active=false",
    )
    assert.throws(
      () => assertSnapshotSafeAgainstContainment(uncontained52Snapshot, inactiveContract as never),
      /SAFETY_CONTAINMENT_CONTRACT_INACTIVE/,
      "Must reject 52-recipe uncontained snapshot when active=false",
    )
    assert.throws(
      () => assertSnapshotSafeAgainstContainment(snapshot, inactiveContract as never),
      /SAFETY_CONTAINMENT_CONTRACT_INACTIVE/,
      "Must reject even contained snapshot when active=false",
    )
    assert.throws(
      () => getRestrictedRecipeRedirect("chocolate-lava-cakes-for-two", inactiveContract as never),
      /SAFETY_CONTAINMENT_CONTRACT_INACTIVE/,
      "Must reject redirect lookup bypass when active=false",
    )
  }

  // 10. TRACK-A-SEC-001: Reject missing active property
  {
    const missingActive = structuredClone(contract) as unknown as Record<string, unknown>
    delete missingActive.active

    assert.throws(
      () => validateSafetyContainmentContract(missingActive as never),
      /SAFETY_CONTAINMENT_CONTRACT_INACTIVE/,
      "Must reject contract with missing active property",
    )
    assert.throws(
      () => assertSnapshotSafeAgainstContainment(uncontained52Snapshot, missingActive as never),
      /SAFETY_CONTAINMENT_CONTRACT_INACTIVE/,
    )
  }

  // 11. TRACK-A-SEC-001: Reject non-boolean active property ("true", "false", 1, 0, null, {}, [])
  for (const invalidActive of ["true", "false", 1, 0, null, {}, []]) {
    const badContract = structuredClone(contract) as unknown as Record<string, unknown>
    badContract.active = invalidActive
    assert.throws(
      () => validateSafetyContainmentContract(badContract as never),
      /SAFETY_CONTAINMENT_CONTRACT_INACTIVE/,
      `Must reject non-boolean active=${JSON.stringify(invalidActive)}`,
    )
  }

  // 12. TRACK-A-SEC-002: Reject missing restricted target (reduced list of 3)
  {
    const reducedContract = structuredClone(contract)
    reducedContract.restrictedRecipes = reducedContract.restrictedRecipes.filter((r) => r.id !== 15)
    assert.throws(
      () => validateSafetyContainmentContract(reducedContract),
      /SAFETY_CONTAINMENT_SCOPE_MISMATCH/,
      "Must reject reduced restriction list missing target #15",
    )
    assert.throws(
      () => assertSnapshotSafeAgainstContainment(snapshot, reducedContract),
      /SAFETY_CONTAINMENT_SCOPE_MISMATCH/,
    )
  }

  // 13. TRACK-A-SEC-002: Reject substituted restricted target ID, slug, or classification
  {
    const swappedId = structuredClone(contract)
    swappedId.restrictedRecipes[0].id = 99
    assert.throws(
      () => validateSafetyContainmentContract(swappedId),
      /SAFETY_CONTAINMENT_SCOPE_MISMATCH/,
      "Must reject substituted restricted recipe ID",
    )

    const swappedSlug = structuredClone(contract)
    swappedSlug.restrictedRecipes[0].slug = "some-other-recipe"
    assert.throws(
      () => validateSafetyContainmentContract(swappedSlug),
      /SAFETY_CONTAINMENT_SCOPE_MISMATCH/,
      "Must reject substituted restricted recipe slug",
    )

    const swappedTicket = structuredClone(contract)
    swappedTicket.restrictedRecipes[1].classification = "CONFIRMED_SAFETY_EXCEPTION"
    assert.throws(
      () => validateSafetyContainmentContract(swappedTicket),
      /SAFETY_CONTAINMENT_SCOPE_MISMATCH/,
      "Must reject unauthorized classification alteration on #15",
    )
  }

  // 14. TRACK-A-SEC-002: Reject unexpected additional restricted target (5 entries)
  {
    const extraTarget = structuredClone(contract)
    extraTarget.restrictedRecipes.push({
      id: 7,
      slug: "chicken-dinner-for-two",
      safetyTicket: "KT-R1D-007",
      classification: "REQUIRES_VALIDATION",
      disposition: "PRECAUTIONARY_RESTRICTION_PENDING_VALIDATION",
      redirectFrom: ["/recipes/chicken-dinner-for-two", "/recettes/chicken-dinner-for-two"],
      redirectTo: APPROVED_REDIRECT_DESTINATION,
      redirectStatus: 307,
      reason: "Unauthorized extra restriction target",
    })
    assert.throws(
      () => validateSafetyContainmentContract(extraTarget),
      /SAFETY_CONTAINMENT_SCOPE_MISMATCH/,
      "Must reject unexpected additional restricted target",
    )
  }

  // 15. TRACK-A-SEC-002: Reject modified expectedContainedCounts
  for (const field of ["recipes", "articles", "ratedRecipes", "categories", "canonicalCategories"] as const) {
    const badCounts = structuredClone(contract)
    badCounts.expectedContainedCounts[field] = badCounts.expectedContainedCounts[field] + 1
    assert.throws(
      () => validateSafetyContainmentContract(badCounts),
      /SAFETY_CONTAINMENT_EXPECTED_COUNTS_MISMATCH/,
      `Must reject modified expectedContainedCounts.${field}`,
    )
  }

  // 16. TRACK-A-SEC-002: Reject invalid or unexpected contractVersion
  for (const badVersion of ["TRACK-A-CONTAINMENT-1.0.0", "2.0.0", "", null]) {
    const badVersionContract = structuredClone(contract) as unknown as Record<string, unknown>
    badVersionContract.contractVersion = badVersion
    assert.throws(
      () => validateSafetyContainmentContract(badVersionContract as never),
      /SAFETY_CONTAINMENT_VERSION_MISMATCH/,
      `Must reject unexpected contractVersion ${JSON.stringify(badVersion)}`,
    )
  }

  // 17. TRACK-A-SEC-002: Reject modified redirect destination or HTTP status
  {
    const badApprovedDest = structuredClone(contract)
    badApprovedDest.approvedRedirectDestination = "/recipes"
    assert.throws(
      () => validateSafetyContainmentContract(badApprovedDest),
      /SAFETY_CONTAINMENT_REDIRECT_MISMATCH/,
      "Must reject modified approvedRedirectDestination",
    )

    const badEntryDest = structuredClone(contract)
    badEntryDest.restrictedRecipes[2].redirectTo = "/recipes"
    assert.throws(
      () => validateSafetyContainmentContract(badEntryDest),
      /SAFETY_CONTAINMENT_REDIRECT_MISMATCH/,
      "Must reject modified entry redirectTo",
    )

    const badStatus = structuredClone(contract) as unknown as Record<string, unknown>
    badStatus.redirectHttpStatus = 308
    assert.throws(
      () => validateSafetyContainmentContract(badStatus as never),
      /SAFETY_CONTAINMENT_REDIRECT_MISMATCH/,
      "Must reject non-307 redirectHttpStatus",
    )

    const badCatRedirect = structuredClone(contract)
    badCatRedirect.orphanedNonCanonicalCategoryRedirects[0].to = "/recipes"
    assert.throws(
      () => validateSafetyContainmentContract(badCatRedirect),
      /SAFETY_CONTAINMENT_REDIRECT_MISMATCH/,
      "Must reject modified orphaned category redirect destination",
    )

    const extraCatRedirect = structuredClone(contract)
    extraCatRedirect.orphanedNonCanonicalCategoryRedirects.push({
      from: "/recipes/category/quick",
      to: APPROVED_REDIRECT_DESTINATION,
      status: 307,
    })
    assert.throws(
      () => validateSafetyContainmentContract(extraCatRedirect),
      /SAFETY_CONTAINMENT_REDIRECT_MISMATCH/,
      "Must reject expanded orphaned category redirect scope",
    )
  }

  // 18. Expired reviewDeadlineUtc MUST NOT deactivate valid containment
  {
    const expiredDeadlineContract = structuredClone(contract)
    expiredDeadlineContract.reviewDeadlineUtc = "2020-01-01T00:00:00.000Z"

    validateSafetyContainmentContract(expiredDeadlineContract)
    assertSnapshotSafeAgainstContainment(snapshot, expiredDeadlineContract)
    assert.equal(
      getRestrictedRecipeRedirect("chocolate-lava-cakes-for-two", expiredDeadlineContract),
      APPROVED_REDIRECT_DESTINATION,
    )
    assert.throws(
      () => assertSnapshotSafeAgainstContainment(uncontained52Snapshot, expiredDeadlineContract),
      /SAFETY_CONTAINMENT_VIOLATION/,
      "Expired reviewDeadlineUtc must never permit the 52-recipe snapshot",
    )
  }

  // 19. Public cross-surface consistency: runtime contract == next.config.mjs == /recettes/[slug] HTTP GET handler
  const expectedRecipeSources = AUTHORIZED_RESTRICTED_TARGETS.map((t) => `/recipes/${t.slug}`)
  const expectedCategorySources = AUTHORIZED_ORPHANED_CATEGORY_REDIRECTS.map((c) => c.from)
  for (const src of [...expectedRecipeSources, ...expectedCategorySources]) {
    const rule = configuredRedirects.find((r) => r.source === src)
    assert.ok(rule, `next.config.mjs missing Track A rule ${src}`)
    assert.equal(rule.permanent, false)
    assert.equal(rule.destination, APPROVED_REDIRECT_DESTINATION)
  }

  for (const target of AUTHORIZED_RESTRICTED_TARGETS) {
    const req = new NextRequest(`https://www.chefaugustin.com/recettes/${target.slug}`, {
      headers: { host: "www.chefaugustin.com" },
    })
    const res = await recettesRedirectGet(req, { params: Promise.resolve({ slug: target.slug }) })
    assert.equal(res.status, 307, `/recettes/${target.slug} must return 307`)
    assert.equal(
      res.headers.get("location"),
      `https://www.chefaugustin.com${APPROVED_REDIRECT_DESTINATION}`,
      `/recettes/${target.slug} location header mismatch`,
    )
  }

  console.log(
    JSON.stringify(
      {
        status: "PUBLIC_CONTAINMENT_TESTS_PASSED",
        suiteScope: "PUBLIC_ONLY",
        privateExporterChecksIncluded: false,
        privateExporterNote:
          "Private Studio exporter containment tests run separately from the Studio root with Studio dependencies.",
        contractVersion: EXPECTED_CONTRACT_VERSION,
        expectedContainedCounts: EXPECTED_CONTAINED_COUNTS,
        publicTestsExecuted: 19,
        publicRegressionsVerified: [
          "reject_reintroduced_restricted_ids_14_15_33_41",
          "reject_restricted_slug_alias",
          "reject_tampered_contentHash",
          "reject_auto_expiry_on_deadline",
          "reject_mismatched_recipe_count",
          "reject_active_false_against_52_recipe_snapshot",
          "reject_missing_active_property",
          "reject_non_boolean_active_values",
          "reject_missing_restricted_target",
          "reject_substituted_restricted_id_or_slug_or_ticket",
          "reject_unexpected_additional_target",
          "reject_modified_expected_contained_counts",
          "reject_invalid_or_unexpected_contract_version",
          "reject_modified_redirect_destination_or_status_or_category_scope",
          "preserve_containment_when_review_deadline_in_past",
          "public_cross_surface_consistency_contract_next_config_and_recettes_handler",
        ],
      },
      null,
      2,
    ),
  )
}

main().catch((err) => {
  console.error("[test-containment] Failed:", err)
  process.exit(1)
})
