import React from 'react'
import { Gem, KeyRound, Zap } from 'lucide-react'

export function FeatureStrip() {
  return (
    <section aria-label="Why ClipDrop" className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
      <ul className="grid gap-10 sm:grid-cols-3 sm:gap-8">
        {FEATURES.map(({ title, body, Icon, tone }) => (
          <li key={title} className="flex flex-col items-start">
            <span
              className={`grid size-9 place-items-center rounded-xl border border-hairline ${
                tone === 'emerald' ? 'bg-accent/10 text-accent-text' : 'bg-cyan/10 text-cyan-text'
              }`}
            >
              <Icon className="size-[18px]" strokeWidth={2} />
            </span>
            <h3 className="mt-4 text-[15px] font-semibold tracking-[-0.01em] text-fg">{title}</h3>
            <p className="mt-1.5 max-w-[30ch] text-[14px] leading-relaxed text-muted">{body}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

const FEATURES = [
  {
    title: 'No Login Needed',
    body: 'Paste any public link and save media instantly without creating an account.',
    Icon: KeyRound,
    tone: 'emerald',
  },
  {
    title: 'Original Quality',
    body: 'Grab HD MP4 videos, crisp MP3 audio, or multi-photo carousels directly.',
    Icon: Gem,
    tone: 'cyan',
  },
  {
    title: 'Fast & Private',
    body: 'Zero tracking, no file storage, and instant direct-to-device downloads.',
    Icon: Zap,
    tone: 'emerald',
  },
] as const
