import { NextResponse } from 'next/server'
import { type MediaError, type MediaFormat, type MediaResult } from '@/components/clipdrop/api'
import { detectPlatform, PLATFORMS, type PlatformId } from '@/components/clipdrop/platforms'

const RAPIDAPI_DEFAULT_HOST = 'instagram-downloader-download-instagram-videos-stories1.p.rapidapi.com'
const RAPIDAPI_TIMEOUT_MS = 30_000
const MAX_TITLE_LENGTH = 120

function errorResponse(error: MediaError, status = 400) {
  return NextResponse.json({ ok: false, error }, { status })
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function validMediaUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null
  try {
    const url = new URL(value)
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null
    return url.href
  } catch {
    return null
  }
}

function titleFromCaption(caption: unknown, platform: PlatformId): string {
  const title = typeof caption === 'string' ? caption.replace(/\s+/g, ' ').trim() : ''
  if (!title) return `${PLATFORMS[platform].short} media`
  if (title.length <= MAX_TITLE_LENGTH) return title

  const shortened = title.slice(0, MAX_TITLE_LENGTH - 1).replace(/\s+\S*$/, '').trim()
  return `${shortened || title.slice(0, MAX_TITLE_LENGTH - 1).trimEnd()}…`
}

function platformFromSource(source: unknown, fallback: PlatformId): PlatformId {
  if (typeof source !== 'string') return fallback
  const normalized = source.trim().toLowerCase().replace(/[^a-z0-9.]/g, '')
  if (normalized === 'x' || normalized.includes('twitter') || normalized.includes('x.com')) return 'twitter'
  if (normalized.includes('youtube') || normalized === 'youtu.be') return 'youtube'
  if (normalized.includes('tiktok')) return 'tiktok'
  if (normalized.includes('instagram') || normalized.includes('instagr.am')) return 'instagram'
  if (normalized.includes('facebook') || normalized.includes('fb.watch')) return 'facebook'
  if (normalized.includes('pinterest') || normalized === 'pin.it') return 'pinterest'
  return fallback
}

function mediaTypeFromValue(value: unknown): MediaResult['mediaType'] {
  const type = typeof value === 'string' ? value.trim().toLowerCase() : ''
  if (type.includes('video') || type === 'reel' || type === 'short') return 'video'
  if (type.includes('audio')) return 'audio'
  if (type.includes('image') || type.includes('photo') || type === 'picture') return 'image'
  return 'album'
}

function extensionFromUrl(url: string): string {
  try {
    return new URL(url).pathname.split('.').pop()?.toLowerCase() ?? ''
  } catch {
    return ''
  }
}

function buildFormat(
  url: string,
  mediaType: MediaResult['mediaType'],
  preference?: string,
): MediaFormat {
  const selected = preference?.toLowerCase() || extensionFromUrl(url)
  const imageExtension = ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(selected)
  const videoExtension = ['mp4', 'm4v', 'mov', 'webm'].includes(selected)

  if (selected === 'mp3' || selected === 'audio' || mediaType === 'audio') {
    return { label: 'Download MP3 Audio', quality: 'audio', ext: 'mp3', size: 'Ready to download', url }
  }
  if (selected === '720p' || selected === '1080p') {
    return {
      label: `Download MP4 ${selected}`,
      quality: selected,
      ext: 'mp4',
      size: 'Ready to download',
      url,
    }
  }
  if (imageExtension || mediaType === 'image' || mediaType === 'album') {
    const ext = imageExtension ? selected : 'jpg'
    return { label: `Download original ${ext.toUpperCase()}`, quality: 'image', ext, size: 'Original quality', url }
  }
  if (mediaType === 'video' || videoExtension) {
    const ext = videoExtension ? (selected === 'm4v' ? 'mp4' : selected) : 'mp4'
    return { label: `Download ${ext.toUpperCase()}`, quality: 'file', ext, size: 'Ready to download', url }
  }
  return { label: 'Download file', quality: 'file', ext: selected || 'file', size: 'Ready to download', url }
}

function mapProviderResult(
  result: Record<string, unknown>,
  submittedPlatform: PlatformId,
  preferredFormat?: string,
): MediaResult | null {
  const downloadUrl = validMediaUrl(result.download_url)
  if (!downloadUrl) return null

  const platform = platformFromSource(result.source, submittedPlatform)
  const mediaType = mediaTypeFromValue(result.type)
  const thumbnail = validMediaUrl(result.thumbnail_url) ?? downloadUrl
  const author = typeof result.author === 'string' && result.author.trim() ? result.author.trim() : 'Original post'
  const duration =
    typeof result.duration === 'string'
      ? result.duration.trim() || undefined
      : typeof result.duration === 'number' && Number.isFinite(result.duration)
        ? String(result.duration)
        : undefined

  return {
    title: titleFromCaption(result.caption, platform),
    author,
    thumbnail,
    platform,
    mediaType,
    ...(duration ? { duration } : {}),
    formats: [buildFormat(downloadUrl, mediaType, preferredFormat)],
    ...(mediaType === 'image'
      ? { images: [{ id: 'provider-image', thumbnail, url: downloadUrl, width: 0, height: 0 }] }
      : {}),
  }
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return errorResponse({ code: 'invalid_url', message: 'Send a valid JSON body containing a URL.' })
  }

  const submittedUrl = isRecord(body) && typeof body.url === 'string' ? body.url.trim() : ''
  if (!submittedUrl) {
    return errorResponse({ code: 'invalid_url', message: 'Paste a link to get started.' })
  }

  const parsedUrl = validMediaUrl(submittedUrl)
  if (!parsedUrl) {
    return errorResponse({
      code: 'invalid_url',
      message: 'Enter a valid YouTube, TikTok, Instagram, Facebook, X, or Pinterest link.',
    })
  }

  const platform = detectPlatform(parsedUrl)
  if (!platform) {
    return errorResponse({
      code: 'unsupported',
      message: "That link isn't from a supported platform. Try YouTube, TikTok, Instagram, Facebook, X, or Pinterest.",
    })
  }

  const url = new URL(parsedUrl)
  if (/private|stories\/|\/login/i.test(`${url.pathname}${url.search}`)) {
    return errorResponse({
      code: 'private',
      message: `This ${PLATFORMS[platform].short} post is private or requires a login. Only public posts can be requested.`,
    })
  }

  let preferredFormat: string | undefined
  if (isRecord(body) && body.format !== undefined) {
    if (typeof body.format !== 'string' || body.format.trim().length > 32 || !/^[a-zA-Z0-9_-]*$/.test(body.format.trim())) {
      return errorResponse({ code: 'invalid_url', message: 'Choose a valid download format.' })
    }
    preferredFormat = body.format.trim() || undefined
  }

  const rapidApiKey = process.env.RAPIDAPI_KEY?.trim()
  if (!rapidApiKey) {
    return errorResponse(
      {
        code: 'provider_not_configured',
        message: 'The download provider is not configured. Set RAPIDAPI_KEY on the server to enable downloads.',
      },
      503,
    )
  }

  const rapidApiHost = (process.env.RAPIDAPI_HOST?.trim() || RAPIDAPI_DEFAULT_HOST).toLowerCase()
  if (!/^[a-z0-9.-]+$/.test(rapidApiHost) || rapidApiHost.startsWith('.') || rapidApiHost.endsWith('.') || rapidApiHost.includes('..')) {
    return errorResponse({ code: 'not_found', message: 'The download provider is not configured correctly.' }, 502)
  }

  const endpoint = new URL('/fetch', `https://${rapidApiHost}`)
  endpoint.searchParams.set('url', parsedUrl)
  if (preferredFormat) endpoint.searchParams.set('format', preferredFormat)

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), RAPIDAPI_TIMEOUT_MS)
  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'x-rapidapi-key': rapidApiKey,
        'x-rapidapi-host': rapidApiHost,
      },
      signal: controller.signal,
      cache: 'no-store',
    })

    if (!response.ok) {
      return errorResponse({ code: 'not_found', message: 'The download provider could not process that link. Try again later.' }, 502)
    }

    let providerPayload: unknown
    try {
      providerPayload = await response.json()
    } catch {
      return errorResponse({ code: 'not_found', message: 'The download provider returned an invalid response.' }, 502)
    }

    if (!isRecord(providerPayload)) {
      return errorResponse({ code: 'not_found', message: 'The download provider returned an invalid response.' }, 502)
    }
    if (providerPayload.ok === false) {
      return errorResponse({ code: 'not_found', message: 'The provider could not find downloadable media for that link.' }, 400)
    }

    const data = mapProviderResult(providerPayload, platform, preferredFormat)
    if (!data) {
      return errorResponse({ code: 'not_found', message: 'The provider response did not include a valid download link.' }, 502)
    }
    return NextResponse.json({ ok: true, data })
  } catch {
    if (controller.signal.aborted) {
      return errorResponse({ code: 'not_found', message: 'The download provider timed out. Please try again.' }, 504)
    }
    return errorResponse({ code: 'not_found', message: 'The download provider is temporarily unavailable.' }, 502)
  } finally {
    clearTimeout(timeoutId)
  }
}
