import Link from 'next/link'

import { PLATFORMS, PLATFORM_IDS, ROUTE_PATH } from './platforms'

export function SiteFooter() {
  return (
    <footer className="border-t border-hairline">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-5 text-[12px] text-muted sm:px-6 lg:flex-row lg:items-center lg:gap-6">
        <nav aria-label="Platform downloaders" className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-medium text-fg/80">© 2026 ClipDrop</span>
          {PLATFORM_IDS.map((id) => (
            <Link
              key={id}
              href={ROUTE_PATH[id]}
              className="transition-colors duration-150 hover:text-fg"
            >
              {PLATFORMS[id].short}
            </Link>
          ))}
        </nav>
        <p className="text-muted/80 lg:ml-auto">
          Not affiliated with any platform. Download only media you own or have permission to save, and follow source platform terms and applicable law.
        </p>
      </div>
    </footer>
  )
}
