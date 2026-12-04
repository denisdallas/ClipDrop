import type { Metadata } from 'next'
import Downloader from '@/components/clipdrop/Downloader'

export const metadata: Metadata = {
  title: 'Facebook Video Downloader | ClipDrop',
  description: 'Check whether the configured provider can return media details and a downloadable file for a public Facebook link.',
}

export default function FacebookPage() {
  return <Downloader platform="facebook" />
}
