import React from 'react'

type Props = {
  /** Your ad network's placement id. */
  slotName: string
  /**
   * "WIDTHxHEIGHT", or "DESKTOP/MOBILE" for a responsive slot, e.g. "728x90/300x250"
   * serves a 300x250 on phones and a 728x90 from the `sm` breakpoint. The box reserves
   * that space so nothing shifts when the ad fills it.
   */
  dimensions: string
  className?: string
  /** Paste the network tag here (e.g. an <ins class="adsbygoogle"> element). */
  children?: React.ReactNode
}

/** Hairline, emerald-glass ad wrapper with a "Sponsored" micro-label. Themed via tokens. */
export function AdSlot({ slotName, dimensions, className = '', children }: Props) {
  const [desktop, mobile] = dimensions.split('/')
  const [dw, dh] = size(desktop)
  // A single leaderboard swaps to the standard 320x50 mobile banner.
  const [mw, mh] = mobile ? size(mobile) : dw >= 468 ? [320, 50] : [dw, dh]

  return (
    <aside
      aria-label="Sponsored"
      data-ad-slot={slotName}
      data-ad-size={dimensions}
      className={`mx-auto w-full max-w-[var(--mw)] shrink-0 sm:max-w-[var(--dw)] ${className}`}
      style={{ '--mw': `${mw}px`, '--dw': `${dw}px`, '--mh': `${mh}px`, '--dh': `${dh}px` } as React.CSSProperties}
    >
      <p className="mb-1.5 text-[10px] font-medium tracking-wide text-muted/70">Sponsored</p>
      <div className="flex min-h-[var(--mh)] w-full items-center justify-center overflow-hidden rounded-xl border border-hairline bg-glass/40 sm:min-h-[var(--dh)]">
        {/* Paste the approved ad network's <script> tag and placement markup here, or pass them as children. */}
        {children}
      </div>
    </aside>
  )
}

function size(s: string): [number, number] {
  const [w, h] = s.split('x').map((n) => parseInt(n, 10))
  return [w, h]
}
