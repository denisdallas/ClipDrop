import React from 'react'

export type PlatformId = 'youtube' | 'tiktok' | 'instagram' | 'facebook' | 'twitter' | 'pinterest'
export type Route = 'all' | PlatformId

export const PLATFORM_IDS: PlatformId[] = ['youtube', 'tiktok', 'instagram', 'facebook', 'twitter', 'pinterest']

export const PLATFORMS: Record<PlatformId, { name: string; short: string; path: string; hosts: string[] }> = {
  youtube: { name: 'YouTube', short: 'YouTube', path: '/youtube', hosts: ['youtube.com', 'youtu.be', 'm.youtube.com'] },
  tiktok: { name: 'TikTok', short: 'TikTok', path: '/tiktok', hosts: ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'] },
  instagram: { name: 'Instagram', short: 'Instagram', path: '/instagram', hosts: ['instagram.com', 'instagr.am'] },
  facebook: { name: 'Facebook', short: 'Facebook', path: '/facebook', hosts: ['facebook.com', 'fb.watch', 'm.facebook.com'] },
  twitter: { name: 'X (Twitter)', short: 'X', path: '/twitter', hosts: ['x.com', 'twitter.com', 'mobile.twitter.com'] },
  pinterest: { name: 'Pinterest', short: 'Pinterest', path: '/pinterest', hosts: ['pinterest.com', 'pin.it'] },
}

export const ROUTE_PATH: Record<Route, string> = {
  all: '/',
  youtube: '/youtube',
  tiktok: '/tiktok',
  instagram: '/instagram',
  facebook: '/facebook',
  twitter: '/twitter',
  pinterest: '/pinterest',
}

/** Matches a typed or pasted string to a supported platform, tolerant of missing protocol. */
export function detectPlatform(input: string): PlatformId | null {
  const raw = input.trim().toLowerCase()
  if (!raw) return null
  let host = ''
  try {
    host = new URL(raw.startsWith('http') ? raw : `https://${raw}`).hostname.replace(/^www\./, '')
  } catch {
    return null
  }
  for (const id of PLATFORM_IDS) {
    if (PLATFORMS[id].hosts.some((h) => host === h || host.endsWith(`.${h}`))) return id
  }
  return null
}

export const SAMPLE_LINKS: Record<PlatformId, { video: string; album?: string }> = {
  youtube: { video: 'https://www.youtube.com/watch?v=jNQXAC9IVRw' },
  tiktok: {
    video: 'https://www.tiktok.com/@kaelacooks/video/7301928374651928374',
    album: 'https://www.tiktok.com/@wanderwithjun/photo/7310298374650012345',
  },
  instagram: {
    video: 'https://www.instagram.com/reel/C3xKp9LsT2q/',
    album: 'https://www.instagram.com/p/C4aLm2NoRt8/',
  },
  facebook: { video: 'https://www.facebook.com/watch/?v=1029384756102938' },
  twitter: { video: 'https://x.com/nasa/status/1798234567890123456' },
  pinterest: { video: 'https://www.pinterest.com/pin/104427285103507210/' },
}

/** Brand accent each icon lights up in when its link is detected. */
export const BRAND_COLOR: Record<PlatformId, string> = {
  youtube: 'var(--color-brand-youtube)',
  tiktok: 'var(--color-brand-tiktok)',
  instagram: 'var(--color-brand-instagram)',
  facebook: 'var(--color-brand-facebook)',
  twitter: 'var(--color-brand-x)',
  pinterest: 'var(--color-brand-pinterest)',
}

/** Short, punchy hero copy for the single-screen layout. */
export const HERO_COPY: Record<Route, { h1: string; sub: string }> = {
  all: { h1: 'Save anything.', sub: 'YouTube, TikTok, Instagram, Facebook, X and Pinterest. No login, no watermark.' },
  youtube: { h1: 'Save from YouTube.', sub: 'Videos and Shorts as 1080p MP4 or MP3. No login.' },
  tiktok: { h1: 'Save from TikTok.', sub: 'Videos without the watermark. No login.' },
  instagram: { h1: 'Save from Instagram.', sub: 'Reels and posts from public accounts. No login.' },
  facebook: { h1: 'Save from Facebook.', sub: 'Public videos and Reels in HD. No login.' },
  twitter: { h1: 'Save from X.', sub: 'Videos and GIFs from any public post. No login.' },
  pinterest: { h1: 'Save from Pinterest.', sub: 'Download public video pins and high-resolution images. No login.' },
}

export const PAGE_COPY: Record<Route, { h1: string; description: string }> = {
  all: {
    h1: 'Download any video. No login, no limits.',
    description:
      'Paste a link from YouTube, TikTok, Instagram, Facebook or X and save it as MP4 or MP3 in seconds. Free, and nothing to sign up for.',
  },
  youtube: {
    h1: 'YouTube Video Downloader',
    description:
      'Save YouTube videos and Shorts as 1080p MP4, or pull the audio as MP3. Paste the link — no account, no extension.',
  },
  tiktok: {
    h1: 'TikTok Downloader — No Watermark',
    description:
      'Download TikTok videos without the watermark, plus every image from photo slideshows. Works with share links from the app.',
  },
  instagram: {
    h1: 'Instagram Reels, Posts & Carousel Downloader',
    description:
      'Save Reels in HD and download every photo from a carousel post individually. Public accounts only — nothing to log into.',
  },
  facebook: {
    h1: 'Facebook Video Downloader',
    description:
      'Download public Facebook videos and Reels in HD or SD. Paste a facebook.com or fb.watch link and choose your quality.',
  },
  twitter: {
    h1: 'X (Twitter) Video Downloader',
    description:
      'Save videos and GIFs from posts on X as MP4. Paste the post link from x.com or twitter.com and download in one click.',
  },
  pinterest: {
    h1: 'Pinterest Video & Image Downloader',
    description:
      'Download public Pinterest video pins as MP4 or save high-resolution pin images. Paste a pinterest.com or pin.it link with ClipDrop.',
  },
}

/* ---------- Brand marks use currentColor so detection and hover share the platform accent. ---------- */

export function PlatformIcon({ id, className = 'size-4' }: { id: PlatformId; className?: string }) {
  if (id === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden>
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d={ICON_PATHS[id]} />
    </svg>
  )
}

const ICON_PATHS: Record<Exclude<PlatformId, 'instagram'>, string> = {
  youtube:
    'M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z',
  tiktok:
    'M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03a10.7 10.7 0 0 1-5.82-1.9c-.01 2.92.01 5.84-.02 8.75a7.64 7.64 0 0 1-1.35 3.94 7.46 7.46 0 0 1-5.91 3.21 7.3 7.3 0 0 1-4.08-1.03A7.55 7.55 0 0 1 1.6 17.25c-.02-.5-.03-1-.01-1.49a7.53 7.53 0 0 1 8.73-6.68c.02 1.48-.04 2.96-.04 4.44a3.43 3.43 0 0 0-4.38 2.12c-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87a3.28 3.28 0 0 0 2.77-1.61c.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07Z',
  facebook:
    'M9.1 23.69v-7.98H6.63v-3.67H9.1v-1.58c0-4.09 1.85-5.98 5.86-5.98.4 0 .96.04 1.47.1.38.04.76.11 1.14.2v3.32l-.65-.03h-.73c-.71 0-1.26.1-1.68.31a1.69 1.69 0 0 0-.68.62c-.26.42-.37 1-.37 1.75v1.3h3.92l-.67 3.67h-3.25v8.24C19.4 23.24 24 18.18 24 12.04 24 5.42 18.63.04 12 .04S0 5.42 0 12.04c0 5.63 3.87 10.35 9.1 11.65Z',
  twitter:
    'M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93Zm-1.29 19.5h2.04L6.49 3.24H4.3l13.31 17.41Z',
  pinterest:
    'M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.428 7.627 11.194-.105-.951-.2-2.411.042-3.446.219-.936 1.407-5.956 1.407-5.956s-.359-.72-.359-1.782c0-1.668.967-2.915 2.17-2.915 1.023 0 1.517.768 1.517 1.689 0 1.028-.655 2.566-.992 3.99-.282 1.192.599 2.164 1.774 2.164 2.13 0 3.766-2.245 3.766-5.484 0-2.867-2.06-4.87-5.004-4.87-3.41 0-5.413 2.558-5.413 5.2 0 1.03.397 2.135.893 2.737.098.119.112.223.083.344l-.33 1.33c-.052.215-.172.261-.397.157-1.48-.689-2.405-2.855-2.405-4.596 0-3.742 2.718-7.177 7.837-7.177 4.112 0 7.31 2.93 7.31 6.842 0 4.083-2.574 7.367-6.147 7.367-1.2 0-2.33-.624-2.716-1.361l-.738 2.81c-.267 1.024-.987 2.307-1.47 3.09 1.107.342 2.282.527 3.5.527 6.627 0 12-5.373 12-12S18.627 0 12 0Z',
}
