/**
 * Client adapter for `POST /api/download`. The route returns this response shape in mock mode
 * and can be connected to a provider-specific API later.
 */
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

export type MediaError = { code: 'invalid_url' | 'unsupported' | 'private' | 'not_found'; message: string }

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
  if (/private|stories\/|\/login/i.test(trimmed)) {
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
    const payload = (await response.json()) as DownloadResponse
    return payload
  } catch {
    return {
      ok: false,
      error: { code: 'not_found', message: 'The download service is temporarily unavailable. Please try again.' },
    }
  }
}

export function mockFor(platform: PlatformId, url: string): MediaResult {
  if (platform === 'pinterest' && /[?&]media=image(?:&|$)/i.test(url)) {
    return { ...PINTEREST_IMAGE, platform }
  }
  const isAlbum = (platform === 'instagram' && /\/p\//.test(url)) || (platform === 'tiktok' && /\/photo\//.test(url))
  if (isAlbum) return { ...ALBUM, platform, author: platform === 'tiktok' ? '@wanderwithjun' : '@jun.wanders' }
  return { ...VIDEOS[platform], platform }
}

const IMG = {
  road: 'https://cdn.magicpatterns.com/patterns/generated-images/e0174f91-fb29-4900-8a26-931341926fca.jpg',
  noodles: 'https://cdn.magicpatterns.com/patterns/generated-images/388b24f4-ac71-498e-90a3-bd6618a511f7.jpg',
  street: 'https://cdn.magicpatterns.com/patterns/generated-images/e114cb85-5ea8-47e9-9b7b-73ad3bb7566b.jpg',
  ramen: 'https://cdn.magicpatterns.com/patterns/generated-images/53c1fee0-ccb1-43fa-89a4-006a1f16e9e2.jpg',
  torii: 'https://cdn.magicpatterns.com/patterns/generated-images/585941d4-d70d-4c33-8cdc-c86fa0490193.jpg',
}

function videoFormats(hd: string, sd: string, mp3: string): MediaFormat[] {
  return [
    { label: 'Download HD MP4', quality: '1080p', ext: 'mp4', size: hd, url: '#mock-1080p' },
    { label: 'Download SD MP4', quality: '720p', ext: 'mp4', size: sd, url: '#mock-720p' },
    { label: 'Download MP3 Audio', quality: 'audio', ext: 'mp3', size: mp3, url: '#mock-mp3' },
  ]
}

const VIDEOS: Record<PlatformId, Omit<MediaResult, 'platform'>> = {
  youtube: {
    title: 'Driving the Sea-to-Sky Highway at Sunrise — 4K Drone Cut',
    author: 'Northbound Films',
    thumbnail: IMG.road,
    mediaType: 'video',
    duration: '12:48',
    formats: videoFormats('214 MB', '96 MB', '11.7 MB'),
  },
  tiktok: {
    title: '10-minute garlic chili noodles that taste like takeout 🔥 #weeknightdinner',
    author: '@kaelacooks',
    thumbnail: IMG.noodles,
    mediaType: 'video',
    duration: '0:47',
    formats: videoFormats('18.4 MB', '8.1 MB', '0.8 MB'),
  },
  instagram: {
    title: 'Wok hei at home. Full recipe in bio.',
    author: '@kaelacooks',
    thumbnail: IMG.noodles,
    mediaType: 'video',
    duration: '0:32',
    formats: videoFormats('12.9 MB', '5.6 MB', '0.5 MB'),
  },
  facebook: {
    title: 'The most scenic road trip in British Columbia (and where to stop)',
    author: 'Wild Roads Collective',
    thumbnail: IMG.road,
    mediaType: 'video',
    duration: '3:21',
    formats: videoFormats('61 MB', '27 MB', '3.1 MB'),
  },
  twitter: {
    title: 'Fog rolling over the pass this morning. Worth the 5am alarm.',
    author: '@trailhead_tom',
    thumbnail: IMG.road,
    mediaType: 'video',
    duration: '0:58',
    formats: videoFormats('22 MB', '9.8 MB', '0.9 MB'),
  },
  pinterest: {
    title: 'A quiet morning in a sunlit Kyoto kitchen',
    author: 'Mika’s Home Journal',
    thumbnail: IMG.ramen,
    mediaType: 'video',
    duration: '0:18',
    formats: [
      { label: 'Download MP4 1080p', quality: '1080p', ext: 'mp4', size: '28.6 MB', url: '#mock-pinterest-1080p' },
      { label: 'Download MP4 720p', quality: '720p', ext: 'mp4', size: '14.2 MB', url: '#mock-pinterest-720p' },
    ],
  },
}

const PINTEREST_IMAGE: Omit<MediaResult, 'platform'> = {
  title: 'Warm, minimal Kyoto tea room inspiration',
  author: 'Mika’s Home Journal',
  thumbnail: IMG.torii,
  mediaType: 'album',
  formats: [
    { label: 'Download original JPG', quality: 'image', ext: 'jpg', size: '4.8 MB', url: '#mock-pinterest-original' },
  ],
  images: [{ id: 'pinterest-image', thumbnail: IMG.torii, url: '#mock-pinterest-original', width: 2400, height: 3600 }],
}

const ALBUM: Omit<MediaResult, 'platform'> = {
  title: 'Three days in Kyoto, mostly eating. 1/3',
  author: '@jun.wanders',
  thumbnail: IMG.street,
  mediaType: 'album',
  formats: [{ label: 'Download all as ZIP', quality: 'original', ext: 'jpg', size: '7.2 MB', url: '#mock-zip' }],
  images: [
    { id: 'img-1', thumbnail: IMG.street, url: '#mock-img-1', width: 1080, height: 1350 },
    { id: 'img-2', thumbnail: IMG.ramen, url: '#mock-img-2', width: 1080, height: 1350 },
    { id: 'img-3', thumbnail: IMG.torii, url: '#mock-img-3', width: 1080, height: 1350 },
  ],
}
