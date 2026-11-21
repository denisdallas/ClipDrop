import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'

import { PLATFORMS, PLATFORM_IDS, ROUTE_PATH, type Route } from './platforms'

export function TopBar({
  active,
  onNavigate,
  theme = 'dark',
  onToggleTheme,
}: {
  active: Route
  onNavigate?: (route: Route) => void
  theme?: 'dark' | 'light'
  onToggleTheme?: () => void
}) {
  const go = (route: Route) => (e: React.MouseEvent) => {
    e.preventDefault()
    onNavigate?.(route)
  }

  return (
    <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
      <a href="/" onClick={go('all')} aria-label="ClipDrop home" className="flex shrink-0 items-center gap-2.5 rounded-md">
        <Logo />
        <span className="hidden text-[15px] font-semibold tracking-[-0.02em] sm:inline">ClipDrop</span>
      </a>

      <div className="flex min-w-0 items-center gap-2 sm:gap-5">
      <nav aria-label="Platforms" className="flex min-w-0 items-center gap-3 overflow-x-auto [scrollbar-width:none] sm:gap-6">
        {PLATFORM_IDS.map((id) => {
          const isActive = active === id
          return (
            <a
              key={id}
              href={ROUTE_PATH[id]}
              onClick={go(isActive ? 'all' : id)}
              aria-current={isActive ? 'page' : undefined}
              className={`text-[13px] whitespace-nowrap transition-colors duration-150 ${
                isActive ? 'text-fg' : 'text-muted hover:text-fg'
              }`}
            >
              {PLATFORMS[id].short}
            </a>
          )
        })}
      </nav>
      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
        className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border border-glass-line bg-glass text-muted backdrop-blur-xl transition-colors duration-150 hover:text-fg"
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={theme}
            initial={{ opacity: 0, rotate: -60, scale: 0.8 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 60, scale: 0.8 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="grid place-items-center"
          >
            {theme === 'dark' ? <Moon className="size-4" /> : <Sun className="size-4" />}
          </motion.span>
        </AnimatePresence>
      </button>
      </div>
    </header>
  )
}

/** A drop falling into a tray — the "drop" in ClipDrop. */
function Logo() {
  return (
    <svg viewBox="0 0 28 28" className="size-7" aria-hidden>
      <rect width="28" height="28" rx="8" fill="var(--color-accent)" />
      <path
        d="M14 6.5c2.6 3 4.2 5.3 4.2 7.3a4.2 4.2 0 0 1-8.4 0c0-2 1.6-4.3 4.2-7.3Z"
        fill="var(--color-accent-ink)"
      />
      <path d="M8 20.5h12" stroke="var(--color-accent-ink)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}
