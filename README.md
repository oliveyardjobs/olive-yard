# Olive Yard

A free page of recent remote jobs, by country: https://oliveyardjobs.com

- `site/` is the page. `engine/` reads the jobs once a day and checks the rules. `.github/workflows/daily.yml` runs it.
- The job lists are never saved here. The `history` branch holds only coded keys and dates, used to know when a job was first seen or reposted.
- Every run first checks that the Cloudflare sign-in protects the private address. If not, it stops. The public address is added at launch.
- `worker/script.js` writes a video script from a resume with Cloudflare's own AI, only when the person asks. Nothing is saved.
- `worker/` receives reports about a listing: the job, the reason and the day. They can be read only on the private address.
- Keys live in GitHub secrets: `HIMALAYAS_KEY`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`. Never write them in a file.

`engine/company_jobs.json` holds jobs that companies asked us to show, added by hand after we checked who sent them.

Jobs come from Himalayas, Jobicy, Remote OK and companies. Fonts: Familjen Grotesk and Figtree (SIL Open Font License).
