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

    const adWindow = window as AdsterraWindow
    adWindow.atOptions = {
      key: placementKey,
      format: 'iframe',
      height: 90,
      width: 728,
      params: {},
    }

    const script = document.createElement('script')
    script.async = true
    script.src = `https://bellnewyork.org/22/${encodeURIComponent(placementKey)}`
    container.appendChild(script)

    return () => {
      script.remove()
      container.replaceChildren()
      delete adWindow.atOptions
    }
  }, [placementKey])

  return (
    <div
      ref={containerRef}
      id="adsterra-728x90"
      style={{ width: 728, maxWidth: '100%', height: 90, margin: '16px auto', overflow: 'hidden' }}
    />
  )
}
