'use client'

import { useEffect, useRef } from 'react'

type AdsterraOptions = {
  key: string
  format: 'iframe'
  height: number
  width: number
  params: Record<string, never>
}

type AdsterraWindow = Window & { atOptions?: AdsterraOptions }

type Props = {
  placementKey: string
}

export function AdsterraLeaderboard({ placementKey }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container || !placementKey) return

    const mediaQuery = window.matchMedia('(min-width: 776px)')
    const adWindow = window as AdsterraWindow
    let script: HTMLScriptElement | null = null

    const clearAd = () => {
      script?.remove()
      script = null
      container.replaceChildren()
      delete adWindow.atOptions
    }

    const syncAd = () => {
      if (!mediaQuery.matches) {
        clearAd()
        return
      }
      if (script) return

      adWindow.atOptions = {
        key: placementKey,
        format: 'iframe',
        height: 90,
        width: 728,
        params: {},
      }

      script = document.createElement('script')
      script.async = true
      script.src = `https://bellnewyork.org/22/${encodeURIComponent(placementKey)}`
      container.appendChild(script)
    }

    syncAd()
    mediaQuery.addEventListener('change', syncAd)

    return () => {
      mediaQuery.removeEventListener('change', syncAd)
      clearAd()
    }
  }, [placementKey])

  return <div ref={containerRef} id="adsterra-728x90" className="h-[90px] w-[728px] max-w-full overflow-hidden" />
}
