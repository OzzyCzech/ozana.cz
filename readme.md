# Personal homepage

Personal website https://ozana.cz

# Technologies 

- [Astro](https://astro.build/)
- [Tailwindcss](https://tailwindcss.com/)
- [Vercel](https://vercel.com/)

## Install & run

```bash
pnpm install && pnpm dev      # local dev server
pnpm build && pnpm preview    # production build + preview
```


## Languages

Czech lives at the root, English under `/en/` (Astro i18n). Each page is one component in
`src/components/pages/` holding the texts of both languages; the routes in `src/pages/` only render it.
`src/lib/i18n.ts` pairs the addresses. Work experience is in `src/content/jobs/<lang>/`.

On Vercel, `/` redirects to `/en/` for browsers that list neither Czech nor Slovak, unless the visitor
picked a language with the switch in the footer (cookie `lang`). See `vercel.json`.

## Resources

- [Astro](https://astro.build/)
- [Lucide Icons](https://lucide.dev/)

# Deployment

Production is deployed by GitHub Actions (`.github/workflows/deploy.yml`), not by Vercel's Git
integration: on every push to `main`, every Monday at 05:00 UTC (to refresh GitHub stars, Zdroják
articles and years of experience) and by hand via *Run workflow*. Pull requests and other branches
get a preview deployment.

The workflow runs `vercel build`, prints `/en/resume/` to `cv.pdf` and `/zivotopis/` to `zivotopis.pdf` from that build with Playwright
(`bin/cv.mjs`, driving the Google Chrome preinstalled on the runner) and ships it with `vercel deploy --prebuilt`. The PDFs are not in the repository;
`make resume` generates them locally.

Repository secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.

# Environment variables

- `GITHUB_TOKEN` - GitHub [personal access token](https://github.com/settings/personal-access-tokens),
  used locally for the repository cards; in CI the workflow's own token is used