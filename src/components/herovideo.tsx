import { useEffect, useState } from 'react'

type HeroVideoProps = {
  /** Small WebP/JPG frame (~30-60 KB). Shown instantly. */
  posterSrc: string
  /** Short silent loop, ~1-2 MB (10-12 s, 540p). Desktop/fast connections only. */
  loopSrc: string
  /** Full video. Only downloaded after the visitor taps play. */
  fullSrc: string
}

type Mode = 'poster' | 'loop' | 'full'

// Only autoplay the short loop on large screens with a decent connection.
function canAutoplayLoop(): boolean {
  if (typeof window === 'undefined') return false

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const isDesktop = window.matchMedia('(min-width: 1024px)').matches

  const conn = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string }
  }).connection
  const slow =
    conn?.saveData === true ||
    conn?.effectiveType === 'slow-2g' ||
    conn?.effectiveType === '2g' ||
    conn?.effectiveType === '3g'

  return isDesktop && !reducedMotion && !slow
}

export function HeroVideo({ posterSrc, loopSrc, fullSrc }: HeroVideoProps) {
  const [mode, setMode] = useState<Mode>('poster')

  // Decide after first paint so the page never waits on video.
  useEffect(() => {
    if (!canAutoplayLoop()) return
    const id = window.setTimeout(() => setMode((m) => (m === 'poster' ? 'loop' : m)), 800)
    return () => window.clearTimeout(id)
  }, [])

  return (
    <div className="relative rounded-[18px] overflow-hidden border border-white/[0.16] bg-black shadow-[0_30px_80px_-25px_rgba(0,0,0,.9)]">
      {/* Fixed aspect ratio reserves space, so there is no layout shift. */}
      <div className="relative w-full aspect-video">
        {mode === 'full' ? (
          <video
            key="full"
            className="absolute inset-0 h-full w-full object-cover"
            src={fullSrc}
            poster={posterSrc}
            controls
            autoPlay
            playsInline
            preload="auto"
          />
        ) : (
          <>
            {mode === 'loop' && (
              <video
                key="loop"
                className="absolute inset-0 h-full w-full object-cover"
                src={loopSrc}
                poster={posterSrc}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
              />
            )}

            {/* Poster is the first paint, then the loop covers it. */}
            {mode === 'poster' && (
              <img
                src={posterSrc}
                alt="PacketPros Academy preview"
                width={1280}
                height={720}
                decoding="async"
                // @ts-expect-error fetchpriority is valid HTML; older React types lack it
                fetchpriority="high"
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-[#090014]/70 via-transparent to-transparent pointer-events-none" />

            <button
              type="button"
              onClick={() => setMode('full')}
              aria-label="Play full video"
              className="absolute inset-0 z-10 grid place-items-center group"
            >
              <span className="grid h-16 w-16 place-items-center rounded-full bg-white/90 text-[#7C3AED] shadow-2xl transition group-hover:scale-105">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M8 5.2v13.6c0 .8.9 1.3 1.6.9l10.2-6.8c.6-.4.6-1.3 0-1.7L9.6 4.3C8.9 3.9 8 4.4 8 5.2Z" />
                </svg>
              </span>
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default HeroVideo