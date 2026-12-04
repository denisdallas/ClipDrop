# Security policy

## Supported versions

Security fixes are made on the default branch.

## Reporting a vulnerability

Please do not post credentials or exploitable details in a public issue. If GitHub private vulnerability reporting is enabled for this repository, use it to send a report. Otherwise contact the repository owner privately through GitHub before sharing details publicly.

## Deployment notes

- Store `RAPIDAPI_KEY` as a server-side environment variable and rotate it if exposed.
- Do not expose provider credentials in client bundles or logs.
- The API currently has no application-level authentication or rate limiting. A public deployment should use appropriate provider spending controls and request protections.
- Only submit public links you are authorized to process.
