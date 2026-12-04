# Testing

Run npm run check, npm run lint, npx prettier --check ., npm run build and npm test. Playwright exercises the production preview. Install Chromium with npx playwright install chromium. The suite checks public routes, local links, drafts, metadata, empty RSS, missing PDF, custom 404, keyboard focus, themes, axe and seven viewport widths. Cloudflare routing can also be checked with Wrangler’s local preview.

Track Lighthouse scores and test conditions alongside the release. Field INP requires real-user measurements.

The local production suite passed all three Playwright tests using Chromium and Wrangler. The homepage had zero axe violations in both tested themes. The isolated fixture build verified article HTML, syntax highlighting, adjacent navigation, index filter data, feed and sitemap membership, and the PDF-present branch. The populated fixture also passed browser tests for publication-type and topic filters, contents navigation visibility and clipboard copy. GitHub and the public reference links were reviewed separately. The LinkedIn and Techover URLs could not be retrieved by the web tool.

Lighthouse 13.7.0 audited the homepage on the local Wrangler production preview in headless Chrome 153, using its simulated mobile profile. Performance, Accessibility, Best Practices and SEO each scored 100. LCP was 0.77 seconds and CLS was 0. Field INP is unavailable. Desktop and mobile homepage renders were inspected at 1440px and 390px.
