# Deployment

Run npm ci, npm run build and npm run preview. The preview script runs Wrangler locally to check Cloudflare routing. Verify nested URLs and that a missing path returns HTTP 404.

After explicit authorization, create or connect an independent GitHub repository and push the reviewed source. In Cloudflare Workers and Pages, create or select the independent fredie-portfolio Worker. A manual deployment uses npx wrangler login if needed, npx wrangler whoami, then npx wrangler deploy after building. For Workers Builds, connect the GitHub repository and set the build command to npm run build and the deploy command to npx wrangler deploy. Enable Git deployment only after owner approval.

In the Worker’s Domains and Routes settings add fredie.techover.pro as a Custom Domain. Verify the hostname resolves and curl -I https://fredie.techover.pro shows a valid HTTPS response. Verify the root, a project page, RSS, sitemap and an unknown route. Scope all changes to this hostname and Worker.

Redeploy approved content with the same build and deploy commands. Record the working Cloudflare version and Git commit. To recover, select a previous deployment in the Workers dashboard or use npx wrangler rollback VERSION_ID, then repeat the smoke checks.
