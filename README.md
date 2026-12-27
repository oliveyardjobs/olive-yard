# Olive Yard

A free page of recent remote jobs, by country: https://oliveyardjobs.com

- `site/` is the page. `engine/` reads the jobs once a day and checks the rules. `.github/workflows/daily.yml` runs it.
- The job lists are never saved here. The `history` branch holds only coded keys and dates, used to know when a job was first seen or reposted.
- Before launch, the daily run sends the page to a private test address, and only if the Cloudflare sign-in protects it. At launch, the repository variable `PUBLISH` is set to `yes`.
- Keys live in GitHub secrets: `HIMALAYAS_KEY`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`. Never write them in a file.

Jobs come from Himalayas, Jobicy and Remote OK. Fonts: Familjen Grotesk and Figtree (SIL Open Font License).
