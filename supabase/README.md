# accounts (supabase)

sign-in is optional. signed in, each keyboard can have **shortcut words**: typing a trigger on that
keyboard offers its replacement first in the suggestion bar (web demo, macOS, iOS, Android). the list
belongs to the account and is synced through Supabase; signing out empties it on that device.

the site talks to Supabase's REST endpoints with `fetch` (`src/lib/sv/account.svelte.ts`); there is no
client library. a build without the two variables below shows "sign-in is not set up in this build".

## setup

1. create a Supabase project. run [`schema.sql`](schema.sql) in its SQL editor.
2. **email codes**: Authentication → Providers → Email: on. Authentication → Email templates →
   "Magic link": put the code in the email, for example `your siêw việt code: {{ .Token }}`
   (the apps sign in with the six-digit code, since an emailed link would open a browser, not the app).
3. **Google**: create an OAuth client (Web application) in Google Cloud, with the redirect URI
   `https://<project>.supabase.co/auth/v1/callback`. paste its id and secret into
   Authentication → Providers → Google.
4. Authentication → URL configuration → redirect URLs: add
   - `https://legitminh.github.io/sieuviet.site/` (the website; plus `http://localhost:5173/` for `pnpm dev`)
   - `sieuviet-auth://callback` (the macOS, iOS and Android apps)
5. build with the project's URL and anon (public) key:
   ```sh
   VITE_SUPABASE_URL=https://<project>.supabase.co VITE_SUPABASE_ANON_KEY=<anon key> pnpm build
   ```
   for the deployed site, set the repository variables `SUPABASE_URL` and `SUPABASE_ANON_KEY`
   (Settings → Secrets and variables → Actions → Variables); `deploy.yml` passes them to the build.
   vietmoi's `scripts/build-web.py` copies the same build into the apps, so build it with the same variables.

the anon key is public by design; row level security in `schema.sql` keeps each user's rows to themselves.
