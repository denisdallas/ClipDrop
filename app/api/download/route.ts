import { NextResponse } from 'next/server'
import { mockFor, type MediaError } from '@/components/clipdrop/api'
import { detectPlatform, PLATFORMS } from '@/components/clipdrop/platforms'

function errorResponse(error: MediaError) {
  return NextResponse.json({ ok: false, error }, { status: 400 })
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return errorResponse({ code: 'invalid_url', message: 'Send a valid JSON body containing a URL.' })
  }

  const submittedUrl =
    typeof body === 'object' && body !== null && 'url' in body && typeof body.url === 'string'
      ? body.url.trim()
      : ''

  if (!submittedUrl) {
    return errorResponse({ code: 'invalid_url', message: 'Paste a link to get started.' })
  }

  let parsedUrl: URL
  try {
    parsedUrl = new URL(submittedUrl)
  } catch {
    return errorResponse({ code: 'invalid_url', message: 'Enter a valid YouTube, TikTok, Instagram, Facebook, X, or Pinterest link.' })
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol) || parsedUrl.username || parsedUrl.password) {
    return errorResponse({ code: 'invalid_url', message: 'Enter a valid YouTube, TikTok, Instagram, Facebook, X, or Pinterest link.' })
  }

  const platform = detectPlatform(parsedUrl.href)
  if (!platform) {
    return errorResponse({
      code: 'unsupported',
      message: "That link isn't from a supported platform. Try YouTube, TikTok, Instagram, Facebook, X, or Pinterest.",
    })
  }

  if (/private|stories\/|\/login/i.test(`${parsedUrl.pathname}${parsedUrl.search}`)) {
    return errorResponse({
      code: 'private',
      message: `This ${PLATFORMS[platform].short} post is private or requires a login. Only public posts can be previewed.`,
    })
  }

  /*
   * To enable live downloads, add RAPIDAPI_KEY and RAPIDAPI_HOST to the Vercel project,
   * then uncomment this provider-specific block and adjust its endpoint/response mapping.
   * The mock response below remains the safe preview fallback while this is commented out.
   *
   * if (process.env.RAPIDAPI_KEY && process.env.RAPIDAPI_HOST) {
   *   const controller = new AbortController()
   *   const timeoutId = setTimeout(() => controller.abort(), 30_000)
   *   try {
   *     const response = await fetch(
   *       `https://${process.env.RAPIDAPI_HOST}/download?url=${encodeURIComponent(parsedUrl.href)}`,
   *       {
   *         headers: {
   *           'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
   *           'X-RapidAPI-Host': process.env.RAPIDAPI_HOST,
   *         },
   *         signal: controller.signal,
   *         cache: 'no-store',
   *       },
   *     )
   *     if (!response.ok) throw new Error('RapidAPI request failed')
   *     return NextResponse.json(await response.json())
   *   } finally {
   *     clearTimeout(timeoutId)
   *   }
   * }
   */

  return NextResponse.json({ ok: true, data: mockFor(platform, parsedUrl.href) })
}
