import type { Metadata } from 'next'
import Downloader from '@/components/clipdrop/Downloader'

export const metadata: Metadata = {
  title: 'Instagram Reels & Posts Downloader | ClipDrop',
  description: 'Preview public Instagram Reels, posts, and carousel images with ClipDrop. Paste a link to see available formats.',
}

export default function InstagramPage() {
  return <Downloader platform="instagram" />
}
