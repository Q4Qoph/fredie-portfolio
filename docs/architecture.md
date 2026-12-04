# Architecture

Astro renders file-format static HTML and XML into dist. The base layout handles landmarks, SEO and theme initialization. Profile, experience, education and skills share a typed data module. Project and Notebook Markdown run through validated Astro Content Collections and common public-entry selectors. Future publication dates are withheld until a subsequent build.

The browser handles theme choice, notebook filters and code copy. Cloudflare serves the output directly through an assets-only Worker. The application needs no server database or credentials.
