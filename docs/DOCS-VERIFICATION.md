# Documentation validation

This report covers the 2026-12-27 development candidate for [#389–396](https://github.com/xingjianxu/mtone/issues/389).
The comparison starts at `9ba477c273062ebd231f09d2ed06b079f8a6d744`. The checkout
identifies the packages as mtone 6.0.2 and BlockEditor 3.0.0. These versions alone
do not identify the tested changes. The website follows master and can be ahead of npm.
Check the installed packages' declarations and bundled references before upgrading.

## Coverage

| Scope | Local result |
| --- | --- |
| Catalog | 131 entries across 102 main pages, with 29 companion API sections |
| Production preview | 102 pages at both 390 and 1440 CSS pixels, 403 demo panels at each width, no page-level horizontal overflow or missing child API links |
| Gallery | All entries have previews. Checked 320, 390, 421, 480, 768, 1024, 1201 and 1440 CSS pixels for unreachable or missing previews |
| Copyable TSX | 131 catalog and 403 default panel examples compiled against both packages' built declarations |
| Rendering | 484 distinct default examples rendered on the server and mounted in jsdom |
| Dynamic examples | Changed a non-default setting and restored the initial code in 80 panels. The resulting 80 snippets compiled, rendered and mounted |
| References | Regenerated the index and full reference, checked component links, and compared the built site and installed package files |
| Components | Form field binding, validation, reset and labels, Tree virtualization, theme fallbacks, reduced motion and AI status changes have focused regressions |

The rendering and dynamic configuration counts are measurements of this checkout.
The regular candidate job checks default examples for type safety and a usable component export.
A successful mount does not cover every interaction, parameter combination, persistence service or screen reader.

## Loading cost

The following local production measurements used Chromium 158 at 1440 × 900, a gzip
HTTP server, 40 ms latency, 8 Mbps download and 2× CPU throttling. Each value is
the median of five trials per revision, alternating the order. Cold trials used
new browser contexts. Readiness required the page heading and the first preview,
code block or demo. JS totals include shared chunks and use decimal kB.

| Cold entry | Baseline JS gzip | Candidate JS gzip | Baseline ready | Candidate ready |
| --- | ---: | ---: | ---: | ---: |
| Gallery | 755.0 kB | 473.9 kB | 2143 ms | 1469 ms |
| Getting started | 755.0 kB | 320.9 kB | 1257 ms | 767 ms |
| Button | 755.0 kB | 671.3 kB | 1322 ms | 1294 ms |
| DataTable | 755.0 kB | 683.1 kB | 1729 ms | 1722 ms |

Loading the gallery and detail examples separately reduced initial JS by 37.2%
for the gallery and 57.5% for getting started. This moves work to the first visit
to each family. In the same tab, getting started to gallery took 814 ms compared
with 1000 ms at baseline. Gallery to Button took 413 ms compared with 165 ms
and downloaded another 204.7 kB of compressed JS. Button to DataTable took
645 ms compared with 445 ms and downloaded 15.1 kB. These timings depend on
the environment and do not establish an interaction latency guarantee.

## Rechecking a candidate

1. Run `npm run typecheck` and `npm run build:docs`. The build verifies both reference files.
2. Run `MTONE_DOCS_PREBUILT=1 npm exec -- vitest run tests/docs-snippets.test.tsx tests/docs-navigation.test.tsx tests/gallery-preview.test.tsx tests/llms.test.ts`.
3. Use `MTONE_DOCS_PREBUILT=1` with `node tests/gallery-preview.browser.mjs`, `node tests/docs-search.browser.mjs` and `node tests/component-layout.browser.mjs` against the built site.
4. Run `npm run test:package -- --with-editor` to install the actual tarballs and check package exports, CSS and references.

For a specific commit, use the [targeted CI guide](CONTRIBUTING-CI.md) and the linked
issues for the exact baseline, candidate and validation result. Deployment and npm
publication are separate operations.
