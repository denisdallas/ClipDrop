import type { Metadata } from 'next'
import Downloader from '@/components/clipdrop/Downloader'

export const metadata: Metadata = {
  title: 'X (Twitter) Video Downloader | ClipDrop',
  description: 'Check whether the configured provider can return media details and a downloadable file for a public X or Twitter link.',
}

export default function TwitterPage() {
  return <Downloader platform="twitter" />
}
