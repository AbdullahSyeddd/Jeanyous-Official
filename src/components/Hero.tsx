
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowDown,
  ArrowUpRight,
  Pause,
  Play,
} from "lucide-react";

export default function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reducedMotion = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
  const video = videoRef.current;

  if (!video) return;

  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;

  if (reducedMotion) {
    video.pause();
    return;
  }

  void video.play().catch(() => {
    setPlaying(false);
  });
}, [reducedMotion]);

  async function toggleVideo() {
    const video = videoRef.current;

    if (!video) return;

    if (video.paused) {
      try {
        await video.play();
      } catch {
        setPlaying(false);
      }
    } else {
      video.pause();
    }
  }

  return (
    <section
      id="home"
      aria-label="Jeanyous featured collection"
      className="relative isolate flex min-h-[85svh] items-center justify-center overflow-hidden bg-noir text-ivory md:min-h-[90svh]"
    >
      {/* Full background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-cover bg-center"
        style={{
          backgroundImage:
            'url("https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1800&q=85")',
        }}
      >
        {!videoError && (
          <video
            ref={videoRef}
            src="/videos/hero.mp4"
            poster="/banners/collection-hero.jpeg"
            autoPlay={!reducedMotion}
            muted
            loop
            playsInline
            preload="auto"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => {
              setVideoError(true);
              setPlaying(false);
            }}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        )}
      </div>

      {/* Readability overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-black/35"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-black/60 via-transparent to-black/15"
      />

      {/* Hero content */}
      <motion.div
        initial={
          reducedMotion ? false : { opacity: 0, y: 30 }
        }
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reducedMotion ? 0 : 0.9,
          ease: "easeOut",
        }}
        className="relative mx-auto w-full max-w-[1100px] px-5 py-28 text-center md:px-12"
      >
        <p className="mb-7 text-[10px] font-semibold uppercase tracking-[0.35em] text-ivory/90 md:text-xs">
          JEANYOUS / THE NEW EDIT
        </p>

        <h1 className="font-editorial text-[clamp(3.2rem,11vw,10rem)] font-normal leading-none tracking-[-0.065em]">
          JEANYOUS.
        </h1>

        <p className="font-editorial mt-5 text-[clamp(1.7rem,4vw,3.5rem)] italic leading-tight">
          Wear Your Own Story.
        </p>

        <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-ivory/90 md:text-base">
          Contemporary essentials designed for
          individuality, comfort and everyday confidence.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link
            to="/collections"
            className="group inline-flex min-h-13 items-center justify-center gap-5 bg-ivory px-7 py-4 text-[11px] font-bold uppercase tracking-[0.13em] text-noir transition hover:bg-burgundy hover:text-white"
          >
            Explore Collections
            <ArrowUpRight
              size={17}
              className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          </Link>

          <Link
            to="/customize"
            className="inline-flex min-h-13 items-center justify-center border border-ivory/70 px-7 py-4 text-[11px] font-bold uppercase tracking-[0.13em] text-ivory transition hover:bg-ivory hover:text-noir"
          >
            Customize Now
          </Link>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-6 hidden items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-ivory/80 md:left-12 md:flex">
        <ArrowDown size={16} />
        Scroll to explore
      </div>

      {/* Accessible video control */}
      {!videoError && (
        <button
          type="button"
          onClick={() => void toggleVideo()}
          aria-label={
            playing ? "Pause background video" : "Play background video"
          }
          className="absolute bottom-7 right-6 flex h-12 w-12 items-center justify-center rounded-full border border-white/60 bg-black/20 text-white backdrop-blur-sm transition hover:bg-ivory hover:text-noir md:right-12"
        >
          {playing ? (
            <Pause size={19} />
          ) : (
            <Play size={19} />
          )}
        </button>
      )}
    </section>
  );
}
