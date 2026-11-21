import type { Metadata } from 'next'
import Downloader from '@/components/clipdrop/Downloader'
import { SITE_URL } from '../site'

export const metadata: Metadata = {
  title: 'Instagram Reels & Posts Downloader | ClipDrop',
  description: 'Preview public Instagram Reels, posts, and carousel images with ClipDrop. Paste a link to see available formats.',
  alternates: { canonical: `${SITE_URL}/instagram` },
}

export default function InstagramPage() {
  return <Downloader platform="instagram" />
}
