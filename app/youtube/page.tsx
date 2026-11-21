import type { Metadata } from 'next'
import Downloader from '@/components/clipdrop/Downloader'
import { SITE_URL } from '../site'

export const metadata: Metadata = {
  title: 'YouTube Video Downloader | ClipDrop',
  description: 'Save public YouTube videos and Shorts as MP4 or MP3. Paste a link and preview available formats with ClipDrop.',
  alternates: { canonical: `${SITE_URL}/youtube` },
}

export default function YouTubePage() {
  return <Downloader platform="youtube" />
}
