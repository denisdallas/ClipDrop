/** Client adapter for the ClipDrop download API. */

import { detectPlatform, PLATFORMS, type PlatformId } from './platforms'

export type MediaFormat = {
  label: string
  quality: '1080p' | '720p' | 'audio' | 'original' | 'image' | 'file'
  url: string
  ext: string
  size: string
}

export type AlbumImage = { id: string; thumbnail: string; url: string; width: number; height: number }

export type MediaResult = {
  title: string
  author: string
  thumbnail: string
  platform: PlatformId
  mediaType: 'video' | 'image' | 'audio' | 'album'
  duration?: string
  formats: MediaFormat[]
  images?: AlbumImage[]
}

export type MediaError = {
  code: 'invalid_url' | 'unsupported' | 'private' | 'not_found' | 'provider_not_configured'
  message: string
}

export type DownloadResponse = { ok: true; data: MediaResult } | { ok: false; error: MediaError }

/** Validation the API route also runs server-side. */
export function validateUrl(url: string): MediaError | PlatformId {
  const trimmed = url.trim()
  if (!trimmed) return { code: 'invalid_url', message: 'Paste a link to get started.' }

  let parsedUrl: URL
  try {
    parsedUrl = new URL(trimmed)
  } catch {
    return { code: 'invalid_url', message: 'Enter a valid link from a supported platform.' }
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol) || parsedUrl.username || parsedUrl.password) {
    return { code: 'invalid_url', message: 'Enter a valid link from a supported platform.' }
  }

  const platform = detectPlatform(parsedUrl.href)
  if (!platform) {
    return {
      code: 'unsupported',
      message: "That link isn't from a platform we support yet. Try a YouTube, TikTok, Instagram, Facebook, X or Pinterest link.",
    }
  }

  if (/private|stories\/|\/login/i.test(`${parsedUrl.pathname}${parsedUrl.search}`)) {
    return {
      code: 'private',
      message: `This ${PLATFORMS[platform].short} post is private or requires a login, so we can't reach it. Only public posts can be downloaded.`,
    }
  }

  return platform
}

export async function fetchMedia(url: string, format?: string): Promise<DownloadResponse> {
  try {
    const response = await fetch('/api/download', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, ...(format ? { format } : {}) }),
    })
    return (await response.json()) as DownloadResponse
  } catch {
    return {
      ok: false,
      error: { code: 'not_found', message: 'The download service is temporarily unavailable. Please try again.' },
    }
  }
}
