# ClipDrop

**ClipDrop** helps you download videos from different social media platforms and websites.

Paste a public link from supported platforms (YouTube, TikTok, Instagram, Facebook, X, Pinterest, and more) and ClipDrop checks whether a media file is available, then provides a clean download option.

Built with Next.js and powered by a third-party media provider via RapidAPI.

## Requirements

- Node.js 22 or newer
- pnpm 12.3.4
- A RapidAPI subscription and server-side API key for live download requests

## Run locally

```sh
pnpm install --frozen-lockfile
cp .env.example .env.local
```

Add your RapidAPI key to `.env.local`, then start the app. Set `key_2` only if you want the optional Adsterra leaderboard placement; it is sent to the browser and is not a secret:

```sh
pnpm dev
```

The API route reads `RAPIDAPI_KEY` on the server. `RAPIDAPI_HOST` is optional and defaults to the host shown in `.env.example`. Never expose the key through a `NEXT_PUBLIC_*` variable or commit a real key.

If no key is configured, `POST /api/download` returns HTTP 503 with `provider_not_configured`. ClipDrop does not return example media or fake download links.

## Checks

```sh
pnpm lint
pnpm build
pnpm test
```

The API smoke test builds on the app server and checks both the main page and the missing-provider response. It does not call RapidAPI or verify a real provider subscription.

## Service and content limits

ClipDrop depends on a third-party RapidAPI provider. The provider may impose costs, quotas, content restrictions, or availability limits; supported formats and public links may vary. No authentication or application-level rate limiting is currently implemented, so configure provider spending limits and suitable Vercel protection before operating a public instance.

Only submit media you own or have permission to save. Follow the source platform's terms and applicable law. ClipDrop is not affiliated with YouTube, TikTok, Instagram, Facebook, X, Pinterest, or their owners. Their names and marks belong to their respective owners.

The interface includes optional advertising scripts and VAST content served by third parties. Those services operate under their own terms and privacy practices.

## Licensing

Application source code is licensed under the MIT License in [LICENSE](LICENSE). Reports and sample data, if added, are covered by the terms in [DATA-LICENSE.md](DATA-LICENSE.md). External services, platform marks, and third-party content are not included in the code license.
