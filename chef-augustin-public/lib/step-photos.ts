import reviewed from "./reviewed-step-photos.json"

// Enroll only reviewed assets. Matching the instruction prevents stale photos after edits.
export type StepPhoto = {
  slug: string
  step: number
  text: string
  url: string
  alt: string
  width: number
  height: number
  kind: "photograph" | "illustration"
}

const approved: readonly StepPhoto[] = reviewed.map(photo => {
  if (photo.kind !== "illustration" && photo.kind !== "photograph") {
    throw new Error("Missing photo classification for " + photo.url)
  }
  return { ...photo, kind: photo.kind }
})

export function getStepPhoto(
  slug: string,
  instruction: { step: number; text: string },
  photos: readonly StepPhoto[] = approved,
) {
  const photo = photos.find(p => p.slug === slug && p.step === instruction.step && p.text === instruction.text)
  if (!photo || !photo.alt.trim() ||
      ![photo.width, photo.height].every(n => Number.isSafeInteger(n) && n > 0)) {
    return undefined
  }
  if (/^\/recipe-steps\/[a-z0-9-]+\/\d+-[a-z0-9-]+\.webp$/.test(photo.url) &&
      photo.url.startsWith(`/recipe-steps/${slug}/${instruction.step}-`)) {
    return { ...photo, src: photo.url }
  }
  // Studio uploads already compressed WebP files with Cloudinary SEO suffixes.
  // Reuse the original below the delivery cap to avoid an extra transformation.
  if (/^https:\/\/res\.cloudinary\.com\/[\w-]+\/images\/v\d+\/recipes\/reviewed\/[a-f0-9]{64}\/[a-z0-9-]+\.webp$/.test(photo.url)) {
    if (photo.width <= 960) return { ...photo, src: photo.url }
    return { ...photo, src: photo.url.replace("/images/", "/images/w_960/"),
      width: 960, height: Math.max(1, Math.round(photo.height * 960 / photo.width)) }
  }
  if (!/^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/v\d+\/[\w/-]+\.(?:jpe?g|png|webp|avif)$/i.test(photo.url)) {
    return undefined
  }
  const width = Math.min(photo.width, 960)
  const src = photo.url.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`)
  return { ...photo, src }
}

export function stepImageUrl(slug: string, instruction: { step: number; text: string }) {
  const photo = getStepPhoto(slug, instruction)
  if (!photo) return undefined
  return new URL(photo.src, process.env.NEXT_PUBLIC_SITE_URL || "https://www.chefaugustin.com").href
}
