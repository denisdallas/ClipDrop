'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import Script from 'next/script'
import { X } from 'lucide-react'

type FluidPlayerOptions = {
  vastOptions: {
    vastTimeout: number
    adList: { roll: 'preRoll'; vastTag: string }[]
    vastAdvanced: {
      vastLoadedCallback: () => void
      noVastVideoCallback: () => void
      vastVideoEndedCallback: () => void
    }
  }
}

type FluidPlayerInstance = {
  play?: () => Promise<void> | void
  destroy?: () => void
}

declare global {
  interface Window {
    fluidPlayer?: (videoId: string, options: FluidPlayerOptions) => FluidPlayerInstance
  }
}

const FLUID_PLAYER_SCRIPT = 'https://cdn.fluidplayer.com/v3/current/fluidplayer.min.js'
const VAST_TAG = 'https://s.magsrv.com/v1/vast.php?idz=6102112'
const FLUID_BLANK_VIDEO = 'https://cdn.fluidplayer.com/static/blank.mp4'
const COUNTDOWN_SECONDS = 5

type Props = { onProceed: () => void }

export function DownloadInterstitial({ onProceed }: Props) {
  const videoId = `download-ad-${useId().replace(/:/g, '')}`
  const dialogRef = useRef<HTMLDialogElement>(null)
  const playerRef = useRef<FluidPlayerInstance | null>(null)
  const [secondsRemaining, setSecondsRemaining] = useState(COUNTDOWN_SECONDS)
  const [adUnavailable, setAdUnavailable] = useState(false)

  const initializePlayer = useCallback(() => {
    if (!window.fluidPlayer || !document.getElementById(videoId) || playerRef.current) return

    try {
      const player = window.fluidPlayer(videoId, {
        vastOptions: {
          vastTimeout: 3500,
          adList: [{ roll: 'preRoll', vastTag: VAST_TAG }],
          vastAdvanced: {
            vastLoadedCallback: () => setAdUnavailable(false),
            noVastVideoCallback: () => setAdUnavailable(true),
            vastVideoEndedCallback: () => setAdUnavailable(false),
          },
        },
      })
      playerRef.current = player
      const playResult = player.play?.()
      if (playResult && typeof playResult.then === 'function') {
        void playResult.catch(() => setAdUnavailable(true))
      }
    } catch {
      setAdUnavailable(true)
    }
  }, [videoId])

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()

    const deadline = Date.now() + COUNTDOWN_SECONDS * 1000
    const updateCountdown = () => {
      setSecondsRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)))
    }
    updateCountdown()
    const intervalId = window.setInterval(updateCountdown, 100)

    return () => {
      window.clearInterval(intervalId)
      if (dialog?.open) dialog.close()
    }
  }, [])

  useEffect(() => {
    if (window.fluidPlayer) initializePlayer()

    return () => {
      playerRef.current?.destroy?.()
      playerRef.current = null
    }
  }, [initializePlayer])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="download-modal-title"
      aria-describedby="download-modal-status"
      onCancel={(event) => {
        event.preventDefault()
        onProceed()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onProceed()
      }}
      className="fixed inset-0 m-auto flex h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg flex-col overflow-y-auto rounded-[28px] border border-glass-line bg-bg p-0 text-fg shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >
      <Script
        src={FLUID_PLAYER_SCRIPT}
        strategy="afterInteractive"
        onReady={initializePlayer}
        onError={() => setAdUnavailable(true)}
      />

      <div className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.18em] text-muted">ADVERTISEMENT</p>
          <h2 id="download-modal-title" className="mt-1 text-lg font-semibold tracking-tight sm:text-xl">
            Preparing your download...
          </h2>
        </div>
        <button
          type="button"
          aria-label="Close and continue to download"
          onClick={onProceed}
          className="grid size-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-fg/[0.08] hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="px-5 pt-4 sm:px-6">
        <div className="aspect-video overflow-hidden rounded-2xl bg-black ring-1 ring-white/10">
          <video
            id={videoId}
            className="size-full"
            muted
            playsInline
            controls
            preload="none"
            aria-label="Video advertisement"
          >
            <source src={FLUID_BLANK_VIDEO} type="video/mp4" />
          </video>
        </div>
      </div>

      <div className="px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
        <p id="download-modal-status" role="status" aria-live="polite" className="text-center text-sm font-medium text-fg">
          {secondsRemaining > 0
            ? `Your download will be ready in ${secondsRemaining}s...`
            : 'Your download is ready to continue.'}
        </p>
        <p className="mt-1.5 text-center text-xs leading-relaxed text-muted">
          {adUnavailable
            ? 'The video ad could not load. Your download will still be available.'
            : 'If the ad does not load, your download will still unlock when the countdown ends.'}
        </p>
        <button
          type="button"
          disabled={secondsRemaining > 0}
          onClick={onProceed}
          className="mt-4 flex h-12 w-full items-center justify-center rounded-full bg-linear-to-r from-accent to-cyan px-5 text-sm font-semibold text-accent-ink shadow-[var(--cta-shadow)] transition-[filter,transform,opacity] duration-150 hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:brightness-100"
        >
          {secondsRemaining > 0 ? 'Continue Download' : 'Download Now'}
        </button>
      </div>
    </dialog>
  )
}
