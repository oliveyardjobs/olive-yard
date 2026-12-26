# Olive Yard

A free page of recent remote jobs, by country: https://oliveyardjobs.com

- `site/` is the page. `engine/` reads the jobs once a day and checks the rules. `.github/workflows/daily.yml` runs it.
- The job lists are never saved here. The `history` branch holds only coded keys and dates, used to know when a job was first seen or reposted.
- The daily run sends the page to Cloudflare only when the repository variable `PUBLISH` is `yes`.
- Keys live in GitHub secrets: `HIMALAYAS_KEY`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`. Never write them in a file.

Jobs come from Himalayas, Jobicy and Remote OK. Fonts: Familjen Grotesk and Figtree (SIL Open Font License).
