import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Book } from 'lucide-react'
import bg_image from '../assets/images/background.webp'
import poster from '../assets/images/poster.webp'

// Lazy-load sections below the fold so they don't block the first paint.
const WhyPacketPros = lazy(() => import('../sections/whypacketPros'))
const About = lazy(() => import('../sections/About'))

const VIDEO_URL =
  'https://storage.googleapis.com/video_bucket_20/compressed_video.mp4'

// Shown while the video is paused / not loaded yet.
// Swap this for a dedicated small poster image (e.g. hero-poster.webp) when you have one.
const VIDEO_POSTER = poster

const APPLICATION_URL =
  'https://api.leadconnectorhq.com/widget/form/eeFl3bbUna9r48PmceIG'

// The video starts after the first scroll OR after this delay, whichever is first.
const VIDEO_START_DELAY_MS = 5000

export function Icon({
  type,
  size = 24,
}: {
  type: string
  size?: number
}) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }

  switch (type) {
    case 'roadmap':
      return (
        <svg {...common}>
          <path d="M4 6h16" />
          <path d="M4 12h16" />
          <path d="M4 18h16" />
          <circle cx="7" cy="6" r="1.5" />
          <circle cx="15" cy="12" r="1.5" />
          <circle cx="10" cy="18" r="1.5" />
        </svg>
      )

    case 'lab':
      return (
        <svg {...common}>
          <path d="M9 3h6" />
          <path d="M10 3v6l-5 8.5A2.3 2.3 0 0 0 7 21h10a2.3 2.3 0 0 0 2-3.5L14 9V3" />
          <path d="M8 16h8" />
        </svg>
      )

    case 'career':
      return (
        <svg {...common}>
          <path d="M4 19V5" />
          <path d="M4 5c4-2 8 2 16 0v10c-8 2-12-2-16 0" />
        </svg>
      )

    case 'foundation':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M8 12h8" />
          <path d="M12 8v8" />
          <path d="m15 15 3 3" />
        </svg>
      )

    case 'engineering':
      return (
        <svg {...common}>
          <path d="M12 2 5 5v6c0 4.7 2.9 8.4 7 11 4.1-2.6 7-6.3 7-11V5l-7-3Z" />
          <path d="m10 13 2-4 2 2-2 4-2-2Z" />
        </svg>
      )

    case 'realworld':
      return (
        <svg {...common}>
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <path d="M9 7h6" />
          <path d="M9 11h6" />
          <path d="M9 15h3" />
          <circle cx="16" cy="16" r="2" />
        </svg>
      )

    case 'resume':
      return (
        <svg {...common}>
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <circle cx="12" cy="9" r="2" />
          <path d="M9 15c.8-1.3 1.8-2 3-2s2.2.7 3 2" />
        </svg>
      )

    case 'launch':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="m12 7 3 5-3 5-3-5 3-5Z" />
        </svg>
      )

    case 'play':
      return (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M8 5.2v13.6c0 .8.9 1.3 1.6.9l10.2-6.8c.6-.4.6-1.3 0-1.7L9.6 4.3C8.9 3.9 8 4.4 8 5.2Z" />
        </svg>
      )

    case 'arrow':
      return (
        <svg {...common}>
          <path d="M5 12h14" />
          <path d="m13 6 6 6-6 6" />
        </svg>
      )

    case 'check':
      return (
        <svg {...common}>
          <path d="m5 12 4 4L19 6" />
        </svg>
      )

    default:
      return null
  }
}

export const Home = () => {
  const videoRef = useRef<HTMLDivElement | null>(null)
  const videoElementRef = useRef<HTMLVideoElement | null>(null)

  const [isMuted, setIsMuted] = useState(true)
  // false = video not downloaded yet (poster only). true = start loading + playing.
  const [videoActive, setVideoActive] = useState(false)

  const toggleMute = () => {
    if (!videoElementRef.current) return

    videoElementRef.current.muted = !videoElementRef.current.muted
    setIsMuted(videoElementRef.current.muted)
  }

  // Start the video on first scroll/touch-scroll OR after 5 seconds, whichever comes first.
  useEffect(() => {
    if (videoActive) return

    const start = () => setVideoActive(true)
    const timer = window.setTimeout(start, VIDEO_START_DELAY_MS)

    const options: AddEventListenerOptions = { passive: true, once: true }
    window.addEventListener('scroll', start, options)
    window.addEventListener('wheel', start, options)
    window.addEventListener('touchmove', start, options)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('scroll', start)
      window.removeEventListener('wheel', start)
      window.removeEventListener('touchmove', start)
    }
  }, [videoActive])

  // Once active: play while the video is on screen, pause when it scrolls away.
  useEffect(() => {
    const video = videoElementRef.current
    const box = videoRef.current
    if (!videoActive || !video || !box) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void video.play().catch(() => {
            /* autoplay blocked: the poster stays visible */
          })
        } else {
          video.pause()
        }
      },
      { threshold: 0.25 }
    )

    observer.observe(box)
    return () => observer.disconnect()
  }, [videoActive])

  return (
    <div className="bg-white">
      {/* Hero section */}
      <section className="relative overflow-hidden min-h-[775px] bg-[#090014]">
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${bg_image})` }}
        />

        {/* Dark purple overlay */}
        <div className="absolute inset-0 bg-[#10001f]/75" />

        {/* Purple glows: desktop only (huge blurs are slow on phones) */}
        <div className="hidden md:block absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-[#7C3AED]/10 blur-[140px]" />
        <div className="hidden md:block absolute -bottom-60 right-0 w-[650px] h-[650px] rounded-full bg-[#9333EA]/10 blur-[160px]" />

        {/* Grid texture */}
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)
            `,
            backgroundSize: '55px 55px',
          }}
        />

        <div className="relative z-10 w-full max-w-[1250px] mx-auto px-6 lg:px-10 py-20">
          <div className="grid lg:grid-cols-[1fr_1.05fr] gap-12 lg:gap-16 items-center">
            {/* Hero content */}
            <div className="max-w-[590px]">
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/[0.08] border border-white/[0.14] text-[#D7B9FF] text-[12px] font-semibold mb-6 md:backdrop-blur-md">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A855F7] shadow-[0_0_12px_#A855F7]" />
                NETWORK ENGINEERING ACADEMY
              </div>

              <h1 className="text-[42px] sm:text-[52px] lg:text-[60px] font-extrabold tracking-[-2px] leading-[1.02] text-white">
                Become
                <br />
                <span className="text-white">Job-Ready for a</span>
                <br />
                <span className="bg-gradient-to-r from-[#C084FC] via-[#A855F7] to-[#7C3AED] bg-clip-text text-transparent">
                  Network Engineer Career
                </span>
              </h1>

              <p className="mt-6 text-[15px] md:text-[16px] leading-[1.8] text-[#C9C0DC] max-w-[540px]">
                Learn networking through structured lessons, hands-on labs,
                enterprise experience, and career coaching designed to help
                you confidently pursue your first Network Engineer role.
              </p>

              {/* Buttons */}
              <div className="flex flex-wrap gap-3.5 mt-8">
                <Link
                  to="/signup"
                  className="group inline-flex items-center gap-2 rounded-[10px] px-6 py-3.5 bg-gradient-to-r from-[#9333EA] to-[#6D28D9] text-white text-[14px] font-bold shadow-[0_10px_30px_-8px_rgba(147,51,234,.8)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_15px_35px_-8px_rgba(147,51,234,.9)]"
                >
                  Enroll Now
                  <span className="transition-transform duration-200 group-hover:translate-x-1">
                    <Icon type="arrow" size={16} />
                  </span>
                </Link>

                {/* External URL: plain anchor, not a router Link */}
                <a
                  href={APPLICATION_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-[10px] px-6 py-3.5 border border-[#A855F7]/60 bg-white/[0.05] md:backdrop-blur-md text-white text-[14px] font-semibold transition-all duration-200 hover:bg-white/[0.1] hover:border-[#C084FC]"
                >
                  <span className="w-6 h-6 rounded-full bg-[#7C3AED] grid place-items-center">
                    <Book size={14} />
                  </span>
                  Apply Now
                </a>
              </div>

              {/* Trust */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-9 text-[12px] text-[#AAA0C0]">
                {['Beginner Friendly', 'Hands-On Labs', 'Career Focused'].map(
                  (item) => (
                    <div key={item} className="flex items-center gap-2">
                      <span className="text-[#C084FC]">
                        <Icon type="check" size={15} />
                      </span>
                      {item}
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Video */}
            <div ref={videoRef} className="relative">
              {/* Glow behind video (desktop only) */}
              <div className="hidden md:block absolute -inset-5 rounded-[28px] bg-[#7C3AED]/25 blur-3xl" />

              <div className="relative rounded-[18px] overflow-hidden border border-white/[0.16] bg-black shadow-[0_30px_80px_-25px_rgba(0,0,0,.9)]">
                {/*
                  No src and preload="none" until videoActive is true, so nothing
                  downloads while the page is loading. The poster shows meanwhile.
                */}
                <video
                  ref={videoElementRef}
                  src={videoActive ? VIDEO_URL : undefined}
                  poster={VIDEO_POSTER}
                  preload="none"
                  loop
                  muted={isMuted}
                  playsInline
                  className="w-full aspect-video object-cover"
                />

                {/* Video overlay */}
                <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#090014]/70 via-transparent to-transparent" />

                {/* Mute button */}
                <button
                  type="button"
                  onClick={toggleMute}
                  className="absolute bottom-4 right-4 z-20 w-10 h-10 rounded-full bg-black/60 md:backdrop-blur-md border border-white/20 text-white text-xs hover:bg-black/80 transition"
                  aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                >
                  {isMuted ? '🔇' : '🔊'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Below the fold: loaded after the hero */}
      <Suspense fallback={<div className="min-h-[400px]" />}>
        <WhyPacketPros />
        <About />
      </Suspense>
    </div>
  )
}

export default Home