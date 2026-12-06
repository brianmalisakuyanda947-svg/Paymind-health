# PayMind no-login interface preview

The Render static site serves a visual/interface-only variant of the v2.1.58 MVP from the private GitHub repository's `dev` branch.

## What the preview contains

- Existing PayMind v2.1.58 interface and management screens.
- Fictional sample invoices, payments, claims, exceptions, recovery activity and audit events.
- Local filters, navigation, detail views, scenario calculations and sample CSV exports.
- A clear demo banner and no-index directives.

## What it does not contain

- No login page or authentication.
- No Supabase browser SDK, project URL, publishable key, service-role key, database connection or storage connection.
- No real hospital, payer, patient or user records.
- No persistence. Write actions, recovery updates, evidence uploads and data imports are disabled.
- The link itself is publicly viewable by anyone who receives it. Do not treat no-index headers as access control. Share only the demo URL, not sensitive information.

## Deploy on Render

1. Connect Render to GitHub and grant access only to `brianmalisakuyanda947-svg/Paymind-health`.
2. Create a Blueprint using this repository and select branch `dev`.
3. Render reads `render.yaml` and builds `dist/index.html` from `PayMind_MVP_v2_1_58.html`.
4. Deploy the static site. Render supplies a unique `onrender.com` HTTPS URL.
5. Open the generated HTTPS URL and check the demo banner, sample data, navigation and key screens before sharing it with Kondwani.

## Data and security notes

All sample data is fictional and generated in the browser. This preview does not connect to either the production or PAYMIND DEV Supabase project. It is suitable for showing the current interface, not for testing authentication, live data workflows, uploads, or database permissions.
