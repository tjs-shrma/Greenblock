/*
 * GreenBlock landing page (route: "/")
 * Ported from the v0 Next.js design so it runs in the Vite project.
 * Put this file at src/pages/LandingPage.tsx (replace the placeholder).
 *
 * Needs: npm install framer-motion
 * Needs: the CSS snippet from landing-theme.css added to the end of src/styles/index.css
 * Needs: public/images/neighbourhood-map.png
 */

import { useState } from 'react';
import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Droplets, Leaf, Moon, Sparkles, Sun, Trash2, Trophy } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/* ---------- Small helpers ---------- */

function cx(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(' ');
}

function GlowLink({
  href,
  tone = 'filled',
  size = 'lg',
  children,
}: {
  href: string;
  tone?: 'filled' | 'outline';
  size?: 'sm' | 'lg';
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-300 ease-out',
        'hover:-translate-y-0.5 motion-reduce:hover:translate-y-0',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gb-fg',
        size === 'sm' ? 'h-9 px-4 text-sm' : 'h-12 px-7 text-base',
        tone === 'filled' &&
          'bg-gb-primary text-gb-primary-fg hover:shadow-[0_8px_32px_-4px_var(--gb-glow)]',
        tone === 'outline' &&
          'border-2 border-gb-fg/80 bg-transparent text-gb-fg hover:bg-gb-fg/5 hover:shadow-[0_8px_28px_-8px_var(--gb-glow)]'
      )}
    >
      {children}
    </a>
  );
}

/* ---------- Background ---------- */

function BackgroundBlobs() {
  const reduce = useReducedMotion();
  const opacity = 'var(--gb-blob-op)';
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <motion.div
        className="absolute -top-40 -left-32 size-[28rem] rounded-full bg-gb-lime blur-3xl"
        style={{ opacity }}
        animate={reduce ? undefined : { x: [0, 60, 0], y: [0, 40, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-1/3 -right-40 size-[32rem] rounded-full bg-gb-lime blur-3xl"
        style={{ opacity }}
        animate={reduce ? undefined : { x: [0, -50, 0], y: [0, -30, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -bottom-40 left-1/3 size-[24rem] rounded-full bg-gb-aqua blur-3xl"
        style={{ opacity }}
        animate={reduce ? undefined : { x: [0, 40, 0], y: [0, -50, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}

/* ---------- Header ---------- */

function SiteHeader({ dark, onToggle }: { dark: boolean; onToggle: () => void }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 md:px-8"
    >
      <a href="/" className="flex items-center gap-2" aria-label="GreenBlock home">
        <span className="flex size-9 items-center justify-center rounded-xl bg-gb-primary text-gb-primary-fg">
          <Leaf className="size-5" aria-hidden="true" />
        </span>
        <span className="font-gb-heading text-xl font-extrabold tracking-tight">GreenBlock</span>
      </a>
      <div className="flex items-center gap-2">
        <motion.button
          type="button"
          onClick={onToggle}
          aria-label="Toggle light and dark mode"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="flex size-9 items-center justify-center rounded-full text-gb-fg transition hover:bg-gb-secondary"
        >
          {dark ? <Sun className="size-5" aria-hidden="true" /> : <Moon className="size-5" aria-hidden="true" />}
        </motion.button>
        <GlowLink href="/login" size="sm">
          Launch App
        </GlowLink>
      </div>
    </motion.header>
  );
}

/* ---------- Hero text ---------- */

const WORDS = ['Make', 'your', 'block', 'greener.'];

function HeroCopy() {
  return (
    <div className="flex flex-col items-start gap-6">
      <h1 className="font-gb-heading text-5xl leading-[1.02] font-black tracking-tight text-balance sm:text-6xl xl:text-7xl">
        <span className="sr-only">Make your block greener. Together.</span>
        <span aria-hidden="true" className="flex flex-wrap gap-x-[0.25em]">
          {WORDS.map((word, i) => (
            <motion.span
              key={word}
              className="inline-block"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              {word}
            </motion.span>
          ))}
          <motion.span
            className="mt-2 inline-block -rotate-2 rounded-2xl bg-gb-primary px-4 pb-1 text-gb-primary-fg"
            initial={{ opacity: 0, y: 28, rotate: -8 }}
            animate={{ opacity: 1, y: 0, rotate: -2 }}
            transition={{ delay: 0.15 + WORDS.length * 0.12, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            Together.
          </motion.span>
        </span>
      </h1>

      <motion.p
        className="max-w-md text-lg leading-relaxed text-gb-muted text-pretty"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.85, duration: 0.5 }}
      >
        Report waste, save water and power, and win as a neighbourhood.
      </motion.p>

      <motion.div
        className="flex flex-wrap gap-3"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.5 }}
      >
        <GlowLink href="/login">
          Get Started
          <ArrowRight className="size-4" aria-hidden="true" />
        </GlowLink>
        <GlowLink href="/app/waste" tone="outline">
          See How It Works
        </GlowLink>
      </motion.div>
    </div>
  );
}

/* ---------- Map + floating feature cards ---------- */

const PINS = [
  { top: '24%', left: '30%', color: 'bg-gb-red', label: 'Overflowing bin reported' },
  { top: '40%', left: '66%', color: 'bg-gb-yellow', label: 'Litter cleanup in progress' },
  { top: '62%', left: '40%', color: 'bg-gb-lime', label: 'Area cleaned' },
  { top: '72%', left: '74%', color: 'bg-gb-red', label: 'Illegal dumping reported' },
  { top: '18%', left: '72%', color: 'bg-gb-lime', label: 'Recycling point' },
];

type Feature = {
  title: string;
  detail: string;
  icon: LucideIcon;
  iconClass: string;
  position: string;
  bob: number;
};

const FEATURES: Feature[] = [
  {
    title: 'Report Garbage',
    detail: 'Snap, pin, done',
    icon: Trash2,
    iconClass: 'bg-gb-red/15 text-gb-red',
    position: 'lg:absolute lg:-top-4 lg:-left-12',
    bob: 0,
  },
  {
    title: 'Track Water & Power',
    detail: 'Live usage, per home',
    icon: Droplets,
    iconClass: 'bg-gb-aqua/20 text-gb-aqua',
    position: 'lg:absolute lg:top-1/2 lg:-right-10',
    bob: 0.8,
  },
  {
    title: 'Join Challenges',
    detail: 'Win as a street',
    icon: Trophy,
    iconClass: 'bg-gb-lime/25 text-gb-icon',
    position: 'lg:absolute lg:-bottom-6 lg:left-4',
    bob: 1.6,
  },
];

function MapShowcase() {
  const reduce = useReducedMotion();

  return (
    <div className="relative mx-auto flex w-full max-w-md flex-col gap-4 lg:max-w-[26rem]">
      <motion.figure
        className="relative overflow-hidden rounded-[2rem] border border-gb-border bg-gb-card p-3 shadow-[0_24px_80px_-24px_var(--gb-glow)]"
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="relative aspect-square overflow-hidden rounded-[1.5rem]">
          <img
            src="/images/neighbourhood-map.png"
            alt="Illustrated map of a neighbourhood with streets, homes, a park and a canal"
            className="absolute inset-0 h-full w-full object-cover"
          />
          {PINS.map((pin, i) => (
            <motion.span
              key={pin.label}
              role="img"
              aria-label={pin.label}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ top: pin.top, left: pin.left }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 1.1 + i * 0.18, type: 'spring', stiffness: 420, damping: 12 }}
            >
              <span className={cx('absolute inset-0 rounded-full opacity-60 blur-md', pin.color)} />
              {!reduce && <span className={cx('absolute inset-0 animate-ping rounded-full opacity-40', pin.color)} />}
              <span className={cx('relative block size-4 rounded-full border-2 border-gb-offwhite', pin.color)} />
            </motion.span>
          ))}
        </div>

        <motion.figcaption
          className="absolute top-6 right-6 flex items-center gap-2 rounded-full bg-gb-forest py-1.5 pr-4 pl-1.5 text-gb-offwhite shadow-lg"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2, duration: 0.5 }}
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-gb-lime text-gb-forest">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[0.65rem] font-medium tracking-wide uppercase opacity-80">Eco Score</span>
            <span className="font-gb-heading text-lg font-extrabold">78</span>
          </span>
        </motion.figcaption>
      </motion.figure>

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:contents">
        {FEATURES.map((feature, i) => (
          <motion.li
            key={feature.title}
            className={cx('z-10', feature.position)}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3 + i * 0.15, duration: 0.5 }}
          >
            <motion.div
              className="flex items-center gap-3 rounded-2xl border border-gb-border bg-gb-card/90 p-3 pr-4 shadow-xl backdrop-blur-md"
              animate={reduce ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: feature.bob }}
            >
              <span className={cx('flex size-10 shrink-0 items-center justify-center rounded-xl', feature.iconClass)}>
                <feature.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="flex flex-col">
                <span className="font-gb-heading text-sm font-semibold whitespace-nowrap">{feature.title}</span>
                <span className="text-xs text-gb-muted">{feature.detail}</span>
              </span>
            </motion.div>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- The page ---------- */

export function LandingPage() {
  // Light/dark is kept on this page only, so it never changes the app's own theme.
  const [dark, setDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('gb-landing-theme');
      if (saved) return saved === 'dark';
    } catch {
      /* storage not available: fall through to the system setting */
    }
    return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  function toggleTheme() {
    setDark((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('gb-landing-theme', next ? 'dark' : 'light');
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  return (
    <div
      className={cx(
        'gb-landing relative isolate flex min-h-dvh flex-col overflow-hidden bg-gb-bg text-gb-fg lg:h-dvh',
        dark && 'gb-dark'
      )}
    >
      <BackgroundBlobs />
      <SiteHeader dark={dark} onToggle={toggleTheme} />
      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-5 py-8 md:px-8 lg:grid-cols-2 lg:gap-8 lg:py-0">
        <HeroCopy />
        <MapShowcase />
      </main>
      <motion.footer
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.4, duration: 0.5 }}
        className="mx-auto flex w-full max-w-6xl items-center gap-4 px-5 pb-5 md:px-8"
      >
        <span className="h-px flex-1 bg-gb-border" aria-hidden="true" />
        <p className="text-sm text-gb-muted">Built for a cleaner neighbourhood.</p>
        <span className="h-px flex-1 bg-gb-border" aria-hidden="true" />
      </motion.footer>
    </div>
  );
}

export default LandingPage;
