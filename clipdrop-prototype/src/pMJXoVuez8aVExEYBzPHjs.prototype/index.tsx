import React, { useEffect, useState } from 'react'

import Downloader from '../p3CmKZPBFb7VuT2hJou5BZ.frame'

/** The size every frame draws at, unless one exports its own. */
export const viewport = 'web'

/** Which route the prototype opens on: "/" or one of the platform SEO pages. */
export const args = {
  route: 'all',
  theme: 'dark',
  adZones: true,
}

export const argTypes = {
  route: { control: 'select', options: ['all', 'youtube', 'tiktok', 'instagram', 'facebook', 'twitter'] },
  theme: { control: 'radio', options: ['dark', 'light'] },
  adZones: { control: 'boolean' },
}

type Route = 'all' | 'youtube' | 'tiktok' | 'instagram' | 'facebook' | 'twitter'
type Props = Partial<typeof args> & { start?: string }

export default function ClipDrop(props: Props) {
  const { route: initialRoute, theme, adZones } = { ...args, ...props }
  const [route, setRoute] = useState<Route>(initialRoute as Route)

  useEffect(() => setRoute(initialRoute as Route), [initialRoute])

  return (
    <Downloader
      platform={route}
      state="idle"
      theme={theme}
      adZones={adZones}
      onNavigate={setRoute}
    />
  )
}
