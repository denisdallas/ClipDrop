import type { Metadata } from 'next'
import Downloader from '@/components/clipdrop/Downloader'
import { SITE_URL } from '../site'

export const metadata: Metadata = {
  title: 'Pinterest Video & Image Downloader | ClipDrop',
  description:
    'Download public Pinterest video pins as MP4 or save high-resolution pin images. Paste a pinterest.com or pin.it link with ClipDrop.',
  alternates: { canonical: `${SITE_URL}/pinterest` },
}

export default function PinterestPage() {
  return <Downloader platform="pinterest" />
}
