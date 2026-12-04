import type { Metadata } from 'next'
import Downloader from '@/components/clipdrop/Downloader'

export const metadata: Metadata = {
  title: 'Instagram Reels & Posts Downloader | ClipDrop',
  description: 'Check whether the configured provider can return media details and a downloadable file for a public Instagram link.',
}

export default function InstagramPage() {
  return <Downloader platform="instagram" />
}
