import Downloader from '@/components/clipdrop/Downloader'

export default function HomePage() {
  return <Downloader platform="all" adsterraPlacementKey={process.env.key_2} />
}
