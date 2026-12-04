import type { Metadata } from 'next'
import Downloader from '@/components/clipdrop/Downloader'

export const metadata: Metadata = {
  title: 'YouTube Video Downloader | ClipDrop',
  description: 'Check whether the configured provider can return media details and a downloadable file for a public YouTube link.',
}

export default function YouTubePage() {
  return <Downloader platform="youtube" />
}
