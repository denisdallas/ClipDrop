# Contributing to ClipDrop

Thanks for your interest in improving ClipDrop. The goal is to improve the existing application without replacing its current interface or working download flow.

## Before starting
- Open an issue describing the bug or proposed improvement.
- For download-provider changes, include the platform, a redacted example URL shape, approximate media duration, expected result and actual result. Never include private or copyrighted media.
- Check whether a provider limitation, hosting timeout, buffering behavior or platform restriction is responsible before changing the application architecture.
- Keep API keys and provider credentials out of issues, screenshots, commits and pull requests.

## Development
- Use Node.js 22+ and the pinned pnpm version.
- Install with `pnpm install --frozen-lockfile`.
- Run `pnpm lint`, `pnpm test` and `pnpm build`.
- Preserve server-side handling of `RAPIDAPI_KEY`; never expose it through a browser variable.
- Do not add fake download URLs or claim support for a platform/provider path that has not been tested.

## Pull requests
Keep changes focused. Explain the user-visible behavior, provider/platform tested, limits and any new configuration. Include tests where practical. Do not commit secrets, generated build output or private media.

## Responsible use
Only download content that you own or are authorised to save. Contributors must respect source-platform terms, copyright and applicable law.
