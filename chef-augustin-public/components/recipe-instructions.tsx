import Image from "next/image"
import { getStepPhoto, type StepPhoto } from "@/lib/step-photos"
import type { Instruction } from "@/lib/types"

export function RecipeInstructions({
  slug,
  instructions,
  photos,
}: {
  slug: string
  instructions: Instruction[]
  photos?: readonly StepPhoto[]
}) {
  if (!instructions || instructions.length === 0) return null

  return (
    <section
      aria-labelledby="instructions-heading"
      className="mx-auto max-w-3xl px-4 pt-12"
    >
      <h2
        id="instructions-heading"
        className="font-serif text-2xl text-foreground"
      >
        Instructions
      </h2>
      <ol className="mt-8 flex flex-col gap-8" role="list">
        {instructions.map((step) => {
          const photo = getStepPhoto(slug, step, photos)
          return (
            // id="step-N" : ancre consommée par le JSON-LD HowToStep.url (GSC
            // « Champ url manquant dans recipeInstructions » — non critique).
            <li key={step.step} id={`step-${step.step}`} className="relative flex scroll-mt-24 gap-5">
              {/* Oversized background number — decorative watermark */}
              <span
                className="absolute -top-8 -left-2 select-none font-serif text-[7rem] leading-none text-primary/[0.04] pointer-events-none hidden sm:block"
                aria-hidden="true"
              >
                {step.step}
              </span>
              {/* Foreground step number */}
              <span
                className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
                aria-hidden="true"
              >
                {step.step}
              </span>
              <div className="relative z-10 min-w-0 flex-1 pt-1.5">
                <p className="text-base leading-relaxed text-foreground">{step.text}</p>
                {photo && (
                  <figure className="mt-4">
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      loading="lazy"
                      unoptimized
                      className="h-auto w-full rounded-xl"
                    />
                    {photo.kind === "illustration" && (
                      <figcaption className="mt-1 text-sm text-muted-foreground">AI illustration</figcaption>
                    )}
                  </figure>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
