'use client'

import React, { useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { AlertCircle, ArrowDown, ClipboardPaste, Loader2, X } from 'lucide-react'

import { AdsterraLeaderboard } from './AdsterraLeaderboard'
import { DownloadInterstitial } from './DownloadInterstitial'
import { FeatureStrip } from './FeatureStrip'
import { ResultDrawer } from './ResultDrawer'
import { SiteFooter } from './SiteFooter'
import { TopBar } from './TopBar'
import { useTheme } from './ThemeProvider'
import {
  BRAND_COLOR,
  HERO_COPY,
  PLATFORMS,
  PLATFORM_IDS,
  PlatformIcon,
  SAMPLE_LINKS,
  detectPlatform,
  type PlatformId,
  type Route,
} from './platforms'
import { fetchMedia, mockFor, validateUrl, type MediaError, type MediaResult } from './api'

type Props = Partial<typeof args> & { adsterraPlacementKey?: string }

export default function Downloader(props: Props) {
  const { platform, state, adZones, adsterraPlacementKey } = { ...args, ...props }
  const { theme, toggleTheme } = useTheme()

  // Remount when the previewed state or route changes so the screen reseeds cleanly.
  return (
    <Screen
      key={`${platform}-${state}`}
      route={platform as Route}
      preview={state as Preview}
      adZones={adZones}
      adsterraPlacementKey={adsterraPlacementKey}
      theme={theme}
      onToggleTheme={toggleTheme}
    />
  )
}

function Screen({
  route,
  preview,
  adZones,
  adsterraPlacementKey,
  theme,
  onToggleTheme,
}: {
  route: Route
  preview: Preview
  adZones: boolean
  adsterraPlacementKey?: string
  theme: Theme
  onToggleTheme: () => void
}) {
  const seeded = seed(route, preview)
  const [url, setUrl] = useState(seeded.url)
  const [status, setStatus] = useState<Status>(seeded.status)
  const [result, setResult] = useState<MediaResult | null>(seeded.result)
  const [error, setError] = useState<MediaError | null>(seeded.error)
  const [pasteBlocked, setPasteBlocked] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const requestId = useRef(0)
  const [pendingDownloadUrl, setPendingDownloadUrl] = useState<string | null>(null)
  const reduce = useReducedMotion()

  const copy = HERO_COPY[route]
  const detected = detectPlatform(url)
  const preselected = route === 'all' ? null : route
  const showingResult = status === 'done' && !!result
  const sampleLink = SAMPLE_LINKS[route === 'all' ? 'youtube' : route].video

  async function run(target: string) {
    const v = validateUrl(target)
    if (typeof v !== 'string') {
      setStatus('error')
      setError(v)
      setResult(null)
      return
    }
    const id = ++requestId.current
    setStatus('loading')
    setError(null)
    const res = await fetchMedia(target)
    if (id !== requestId.current) return
    if ('data' in res) {
      setResult(res.data)
      setStatus('done')
    } else {
      setError(res.error)
      setResult(null)
      setStatus('error')
    }
  }

  function requestDownload(target: string) {
    if (typeof validateUrl(target) !== 'string') {
      void run(target)
      return
    }
    setPendingDownloadUrl(target)
  }

  function continueDownload() {
    const target = pendingDownloadUrl
    setPendingDownloadUrl(null)
    if (target) void run(target)
  }

  function reset() {
    requestId.current++
    setUrl('')
    setStatus('idle')
    setError(null)
    setResult(null)
  }

  async function paste() {
    try {
      const text = await navigator.clipboard.readText()
      if (!text) throw new Error('empty')
      setUrl(text.trim())
      if (status === 'error') setStatus('idle')
    } catch {
      inputRef.current?.focus()
      setPasteBlocked(true)
      setTimeout(() => setPasteBlocked(false), 3000)
    }
  }

  function toggleSample() {
    if (showingResult || status === 'loading') return reset()
    setUrl(sampleLink)
    run(sampleLink)
  }

  const ease = [0.23, 1, 0.32, 1] as const
  const rise = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 6 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.26, ease, delay: i * 0.05 },
        }

  return (
    <div
      data-theme={theme}
      className="relative isolate flex min-h-screen w-full flex-col overflow-hidden bg-bg font-sans text-fg transition-colors duration-200"
    >
      {/* Ambient spotlight — emerald/cyan blend, crossfading to the detected platform's colour */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {[null, ...PLATFORM_IDS].map((id) => (
          <div
            key={id ?? 'base'}
            className="absolute top-[46%] left-1/2 h-[560px] w-[min(1000px,160vw)] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300 ease-out"
            style={{
              opacity: (id === null ? !detected : detected === id) ? 1 : 0,
              background: id
                ? `radial-gradient(closest-side, color-mix(in oklab, ${BRAND_COLOR[id]} 12%, transparent), transparent)`
                : 'var(--spotlight-base)',
            }}
          />
        ))}
      </div>

      <TopBar active={route} theme={theme} onToggleTheme={onToggleTheme} />

      <main className="flex flex-1 flex-col items-center justify-center px-4 pt-6 pb-6 sm:px-6">
        {adZones && adsterraPlacementKey && <AdsterraLeaderboard placementKey={adsterraPlacementKey} />}

        <motion.div layout={!reduce} transition={{ duration: 0.26, ease }} className="flex w-full max-w-2xl flex-col items-center">
          <motion.h1
            {...rise(0)}
            className="text-center text-[40px] leading-none font-semibold tracking-[-0.045em] sm:text-6xl"
          >
            {copy.h1}
          </motion.h1>
          <motion.p {...rise(1)} className="mt-4 text-center text-[14px] text-muted sm:text-[15px]">
            {copy.sub}
          </motion.p>

          {/* Platform icons */}
          <motion.ul {...rise(2)} aria-label="Fill a sample link" className="mt-8 flex items-center gap-1.5">
            {PLATFORM_IDS.map((id) => (
              <PlatformDot
                key={id}
                id={id}
                lit={detected === id}
                hinted={!detected && preselected === id}
                onSelect={() => {
                  if (detected === id) return reset()
                  requestId.current++
                  setUrl(SAMPLE_LINKS[id].video)
                  setStatus('idle')
                  setError(null)
                  setResult(null)
                }}
              />
            ))}
          </motion.ul>

          {/* Command bar */}
          <motion.form
            {...rise(3)}
            onSubmit={(e) => {
              e.preventDefault()
              requestDownload(url)
            }}
            className="mt-5 flex h-16 w-full items-center gap-1 rounded-full border border-glass-line bg-glass pr-2 pl-5 shadow-[var(--glass-shadow)] backdrop-blur-xl transition-[border-color,background-color] duration-200 focus-within:border-accent/40"
          >
            <input
              ref={inputRef}
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              value={url}
              onChange={(e) => {
                setUrl(e.target.value)
                if (status === 'error') setStatus('idle')
              }}
              placeholder={pasteBlocked ? 'Clipboard blocked — press Ctrl/⌘ + V' : preselected ? `Paste a ${PLATFORMS[preselected].short} link` : 'Paste a link'}
              aria-label="Media URL"
              className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-fg placeholder:text-muted/70 focus:outline-none"
            />
            {url ? (
              <IconButton label="Clear" onClick={() => { reset(); inputRef.current?.focus() }}>
                <X className="size-4" />
              </IconButton>
            ) : (
              <IconButton label="Paste from clipboard" onClick={paste}>
                <ClipboardPaste className="size-4" />
              </IconButton>
            )}
            <button
              type="submit"
              disabled={status === 'loading'}
              className="ml-1 flex h-12 shrink-0 items-center gap-2 rounded-full bg-linear-to-r from-accent to-cyan px-4 text-[14px] font-semibold text-accent-ink shadow-[var(--cta-shadow)] transition-[filter,transform] duration-150 ease-[var(--ease-out-strong)] hover:brightness-110 active:scale-[0.97] disabled:cursor-progress sm:px-5"
            >
              {status === 'loading' ? <Loader2 className="size-4 animate-spin" /> : <ArrowDown className="size-4" strokeWidth={2.5} />}
              <span>{status === 'loading' ? 'Fetching' : 'Download'}</span>
            </button>
          </motion.form>

          {/* Error + sample toggle */}
          <motion.div {...rise(4)} className="mt-3 flex min-h-5 w-full flex-col items-center gap-2">
            <AnimatePresence initial={false}>
              {status === 'error' && error && (
                <motion.p
                  key="err"
                  role="alert"
                  initial={{ opacity: 0, y: -3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease }}
                  className="flex max-w-lg items-start gap-1.5 text-center text-[13px] text-danger"
                >
                  <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                  <span>{error.message}</span>
                </motion.p>
              )}
            </AnimatePresence>
            <button
              type="button"
              onClick={toggleSample}
              className="text-[12px] text-muted/80 underline decoration-fg/15 underline-offset-4 transition-colors duration-150 hover:text-fg hover:decoration-fg/40"
            >
              {showingResult || status === 'loading' ? 'Hide result' : 'Preview sample result'}
            </button>
          </motion.div>

          {/* Result drawer */}
          <AnimatePresence initial={false}>
            {showingResult && result && (
              <motion.div
                key="drawer"
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.24, ease }}
                className="mt-6 w-full"
              >
                <ResultDrawer result={result} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

      </main>

      <FeatureStrip />

      <SiteFooter />

      {pendingDownloadUrl !== null && <DownloadInterstitial onProceed={continueDownload} />}
    </div>
  )
}

function PlatformDot({
  id,
  lit,
  hinted,
  onSelect,
}: {
  id: PlatformId
  lit: boolean
  hinted: boolean
  onSelect: () => void
}) {
  const name = PLATFORMS[id].name
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const tooltipVisible = hovered || focused

  return (
    <li className="relative" style={{ '--brand': BRAND_COLOR[id] } as React.CSSProperties}>
      <button
        type="button"
        onClick={onSelect}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        aria-pressed={lit}
        aria-label={lit ? `${name} selected — click to clear` : `Fill a sample ${name} link`}
        className={`grid size-9 cursor-pointer place-items-center rounded-full outline-none
          transition-[color,transform,filter] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)]
          active:scale-95 motion-reduce:transition-colors motion-reduce:hover:transform-none ${
            hovered || focused
              ? '-translate-y-0.5 scale-110 text-[var(--brand)] [filter:drop-shadow(0_0_10px_color-mix(in_oklab,var(--brand)_55%,transparent))]'
              : lit
                ? 'scale-110 text-[var(--brand)] [filter:drop-shadow(0_0_10px_color-mix(in_oklab,var(--brand)_70%,transparent))]'
                : hinted
                  ? 'text-fg/70'
                  : 'text-fg/40'
          }`}
      >
        <PlatformIcon id={id} className="size-[18px]" />
      </button>
      <span
        role="tooltip"
        className={`pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 rounded-full border border-glass-line bg-glass px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-fg backdrop-blur-xl transition-[opacity,transform] duration-150 ease-out ${
          tooltipVisible ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
        }`}
      >
        {name}
      </span>
    </li>
  )
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid size-10 shrink-0 place-items-center rounded-full text-muted transition-colors duration-150 hover:bg-fg/[0.06] hover:text-fg"
    >
      {children}
    </button>
  )
}

type Theme = 'dark' | 'light'
type Status = 'idle' | 'loading' | 'done' | 'error'
type Preview = 'idle' | 'detected' | 'loading' | 'result' | 'error'

function seed(route: Route, preview: Preview) {
  const base = { url: '', status: 'idle' as Status, result: null as MediaResult | null, error: null as MediaError | null }
  const p: PlatformId = route === 'all' ? 'youtube' : route
  const link = SAMPLE_LINKS[p].video
  if (preview === 'detected') return { ...base, url: link }
  if (preview === 'loading') return { ...base, url: link, status: 'loading' as Status }
  if (preview === 'result') return { ...base, url: link, status: 'done' as Status, result: mockFor(p, link) }
  if (preview === 'error') {
    const bad = 'https://vimeo.com/824804225'
    const v = validateUrl(bad)
    return { ...base, url: bad, status: 'error' as Status, error: typeof v === 'string' ? null : v }
  }
  return base
}

export const args = {
  platform: 'all',
  state: 'idle',
  theme: 'dark',
  adZones: true,
}

export const argTypes = {
  platform: { control: 'select', options: ['all', 'youtube', 'tiktok', 'instagram', 'facebook', 'twitter', 'pinterest'] },
  state: { control: 'select', options: ['idle', 'detected', 'loading', 'result', 'error'] },
  theme: { control: 'radio', options: ['dark', 'light'] },
  adZones: { control: 'boolean' },
}
