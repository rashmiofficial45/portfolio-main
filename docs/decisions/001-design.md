# Count a returning browser once

[Project overview](../../README.md)

## Decision

A request counter would count a reload as another person. I use a browser identifier and let the [views route](../../src/app/api/views/route.ts) hash it before writing or forwarding it. A unique key makes repeated submissions safe even when a retry reaches the server twice.

## What this costs

The count estimates browser profiles. Two devices can count twice and clearing storage resets the identity. Hashes remain stable identifiers. The service token stays on the server. Cross-site requests and upstream redirects are rejected.

## Verification

Run `node --experimental-strip-types --test tests/views.test.mjs`. The [route tests](../../tests/views.test.mjs) exercise repeat submissions, rejected requests, redirect handling and invalid totals with a temporary database or stub. The [homepage measurements](../local-lighthouse.json) cover a separate local rendering test.

## Deployment

The [hosted service](../../deploy/portfolio-views/README.md) can be unavailable independently of the site. Keep the portfolio navigable if fetching a count fails. Check the service configuration before switching back to a compatible build.

## Build size

After a clean production build, run `node scripts/check-bundle.mjs`. The local baseline was 311,761 gzip bytes across emitted browser JavaScript and CSS. The [check](../../scripts/check-bundle.mjs) allows 370 KiB, roughly 20% headroom rounded up to 10 KiB. This includes lazy chunks. A larger build warrants a review of the biggest files and a separate measurement of what users actually load.
