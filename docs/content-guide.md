# Content guide

- Update profile, experience, skills, education and Now in src/data/profile.ts. Change nowUpdated when editing the Now content.
- Add a Markdown file under src/content/work. The filename becomes the slug. Follow the existing entries and use Markdown headings for verified contributions, architecture, decisions and outcomes. Set featuredOrder to a positive integer to include the entry on the homepage. Set draft to false after approval.
- Put approved project screenshots alongside source content or in src/assets. Set image.source to the relative path, image.alt to meaningful alternative text and image.caption when context is needed.
- Add Notebook Markdown under src/content/notebook with title, description, type, tags and draft set to true. After review, supply a YYYY-MM-DD publishedAt and set draft to false. Use updatedAt for substantive revisions. Select featured entries with featured. Use level-two headings after the page title, fenced code blocks with language labels and descriptive image alt text. Use HTML figure and figcaption for captioned images where appropriate.
- Update the HTML résumé via shared data and approved projects. Add the finalized PDF at public/resume/fredie-nyandiek.pdf to enable the download.
- Use npm run dev while editing. Before release, run the checks in testing.md and review the production preview. Follow deployment.md after authorization.
