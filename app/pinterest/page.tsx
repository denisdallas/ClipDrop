import type { Metadata } from 'next'
import Downloader from '@/components/clipdrop/Downloader'

export const metadata: Metadata = {
  title: 'Pinterest Video & Image Downloader | ClipDrop',
  description:
    'Check whether the configured provider can return media details and a downloadable file for a public Pinterest link.',
}

export default function PinterestPage() {
  return <Downloader platform="pinterest" />
}
