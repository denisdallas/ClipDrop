import React, { useEffect, useRef, useState } from 'react'
import { Check, Download, Loader2 } from 'lucide-react'

import { BRAND_COLOR, PLATFORMS, PlatformIcon } from './platforms'
import type { MediaFormat, MediaResult } from './api'

export function ResultDrawer({ result }: { result: MediaResult }) {
  const imageCount = result.images?.length ?? 1
  const meta =
    result.mediaType === 'video' || result.mediaType === 'audio'
      ? result.duration
      : `${imageCount} ${imageCount === 1 ? 'photo' : 'photos'}`

  return (
    <article className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-4 gap-y-3 rounded-[28px] border border-glass-line bg-glass p-3 shadow-[var(--glass-shadow)] backdrop-blur-xl sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-x-5">
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-fg/[0.04] sm:row-span-2">
        <img src={result.thumbnail} alt="" className="size-full object-cover" />
        {meta && (
          <span className="absolute right-1.5 bottom-1.5 rounded-md bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-white backdrop-blur-sm">
            {meta}
          </span>
        )}
      </div>

      <div className="min-w-0 self-center sm:self-end">
        <div className="flex items-center gap-2 text-[12px] text-muted">
          <span
            className="flex items-center gap-1.5 rounded-full bg-fg/[0.06] px-2 py-0.5 font-medium text-fg/80"
          >
            <span style={{ color: BRAND_COLOR[result.platform] }}>
              <PlatformIcon id={result.platform} className="size-3" />
            </span>
            {PLATFORMS[result.platform].short}
          </span>
          <span className="truncate">{result.author}</span>
        </div>
        <h2 className="mt-1.5 line-clamp-2 text-[14px] leading-snug font-medium tracking-[-0.01em] text-fg sm:text-[15px]">
          {result.title}
        </h2>
      </div>

      <div className="col-span-2 flex flex-wrap gap-2 sm:col-span-1 sm:self-start">
        {result.formats.map((f, i) => (
          <FormatPill key={f.quality} format={f} primary={i === 0} />
        ))}
      </div>
    </article>
  )
}

function FormatPill({ format, primary }: { format: MediaFormat; primary: boolean }) {
  const [state, setState] = useState<'idle' | 'working' | 'done'>('idle')
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const isMock = format.url.startsWith('#mock-')

  function start(e: React.MouseEvent) {
    if (!isMock) return
    e.preventDefault()
    if (state === 'working') return
    setState('working')
    timers.current.push(setTimeout(() => setState('done'), 650))
    timers.current.push(setTimeout(() => setState('idle'), 2400))
  }

  return (
    <a
      href={format.url}
      download={isMock ? undefined : true}
      target={isMock ? undefined : '_blank'}
      rel={isMock ? undefined : 'noopener noreferrer'}
      onClick={start}
      title={format.size}
      className={`flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium whitespace-nowrap transition-[background-color,color,transform] duration-150 ease-[var(--ease-out-strong)] active:scale-[0.97] sm:flex-none ${
        primary ? 'bg-fg text-bg hover:bg-fg/85' : 'bg-fg/[0.06] text-fg/85 hover:bg-fg/[0.1] hover:text-fg'
      }`}
    >
      {state === 'working' ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : state === 'done' ? (
        <Check className="size-3.5" />
      ) : (
        <Download className="size-3.5 opacity-70" />
      )}
      {format.quality === 'file' || format.quality === 'image'
        ? `${format.ext.toUpperCase()} ${format.quality === 'image' ? 'Original' : 'Download'}`
        : PILL_LABEL[format.quality]}
    </a>
  )
}

const PILL_LABEL: Record<MediaFormat['quality'], string> = {
  '1080p': 'MP4 1080p',
  '720p': 'MP4 720p',
  audio: 'MP3 Audio',
  original: 'All photos',
  image: 'JPG Original',
  file: 'Download file',
}
