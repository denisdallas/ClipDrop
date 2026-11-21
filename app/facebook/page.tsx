import type { Metadata } from 'next'
import Downloader from '@/components/clipdrop/Downloader'
import { SITE_URL } from '../site'

export const metadata: Metadata = {
  title: 'Facebook Video Downloader | ClipDrop',
  description: 'Preview public Facebook videos and Reels with ClipDrop. Paste a Facebook or fb.watch link to see available formats.',
  alternates: { canonical: `${SITE_URL}/facebook` },
}

export default function FacebookPage() {
  return <Downloader platform="facebook" />
}
