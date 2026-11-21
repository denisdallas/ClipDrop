import type { Metadata } from 'next'
import Downloader from '@/components/clipdrop/Downloader'

export const metadata: Metadata = {
  title: 'X (Twitter) Video Downloader | ClipDrop',
  description: 'Preview videos and GIFs from public X and Twitter posts with ClipDrop. Paste a post link to see available formats.',
}

export default function TwitterPage() {
  return <Downloader platform="twitter" />
}
