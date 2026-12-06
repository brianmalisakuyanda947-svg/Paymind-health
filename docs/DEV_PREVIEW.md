# PayMind development HTTPS preview

This preview serves the existing v2.1.58 single-file application from a Render Static Site. It is built from the private GitHub repository's `dev` branch only.

## What this does

- Builds `PayMind_MVP_v2_1_58.html` as `dist/index.html`.
- Replaces the old hard-coded Supabase project URL and publishable key at build time.
- Requires the new development project's HTTPS URL and `sb_publishable_` key as Render build environment variables.
- Refuses to build with a Supabase secret or service-role key.
- Adds no-index metadata/headers and basic browser security headers.
- Uses Render-managed HTTPS/TLS. Render redirects HTTP to HTTPS.

## What this does not do

- It does not create the Supabase schema, demo hospital, application users, or hospital memberships.
- It does not make the static HTML itself private. Anyone who has the preview URL can load the sign-in page and view browser-delivered code. Financial data is protected by Supabase Auth and properly configured RLS. Do not put real hospital or patient information in this development project.
- The `sb_publishable_` key is designed for browser use; it is not a secret. Never place a Supabase secret/service-role key in this build.
- `robots.txt` and no-index headers discourage search indexing; they are not access controls.

## Deploy with Render

1. Connect Render to GitHub and grant access only to `brianmalisakuyanda947-svg/Paymind-health`.
2. In Render, create a Blueprint instance for this repository and select branch `dev`. Render reads `render.yaml`.
3. Enter `PAYMIND_SUPABASE_URL` and `PAYMIND_SUPABASE_PUBLISHABLE_KEY` when prompted. Use values from the **PAYMIND DEV** project only.
4. Deploy the static site. Render should publish `dist/` to a unique `onrender.com` address and provide HTTPS.
5. In the PAYMIND DEV Supabase dashboard, set Authentication → URL Configuration → Site URL to the exact Render URL. Add the exact Render URL (and `/**` if supported for nested routes) to Redirect URLs.
6. In PAYMIND DEV → Authentication → Users, invite Brian and Kondwani separately so each has an individual login.
7. Create a fictional demo hospital and add both Auth user UUIDs to `public.hospital_members`. Give each an application role appropriate for development, such as `admin` in the demo-only tenant. The app will reject a signed-in user who has no hospital membership.
8. Verify each login and confirm that the app requests only the PAYMIND DEV Supabase hostname before sharing the URL.

## Required pre-deployment checks

- Apply and verify the timestamped migrations in `supabase/migrations/` against PAYMIND DEV only.
- Confirm RLS is enabled and tenant-isolation policies are active.
- Configure the demo hospital and memberships using synthetic data.
- Set the Supabase Auth Site URL and Redirect URLs to the deployed HTTPS origin.
- Test Brian and Kondwani logins independently.
