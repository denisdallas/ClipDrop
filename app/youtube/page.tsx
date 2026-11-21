import type { Metadata } from 'next'
import Downloader from '@/components/clipdrop/Downloader'

export const metadata: Metadata = {
  title: 'YouTube Video Downloader | ClipDrop',
  description: 'Save public YouTube videos and Shorts as MP4 or MP3. Paste a link and preview available formats with ClipDrop.',
}

export default function YouTubePage() {
  return <Downloader platform="youtube" />
}
