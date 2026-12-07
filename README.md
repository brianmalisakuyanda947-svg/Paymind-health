# PayMind Health

A finance-intelligence workspace for private hospitals to identify potential revenue leakage, reconcile payer payments and monitor outstanding insurance/NHIMA claims.

## Next.js starter

This repository now contains a focused Next.js App Router + TypeScript dashboard. The historical single-file MVP releases, SQL migrations, pilot documentation and existing Node safety tests remain in the repository.

### Included
- Financial overview: billed revenue, collections, outstanding claims and potential leakage.
- Payment register with payer, invoice, amount and matching status.
- Insurance/NHIMA claim ageing and follow-up view.
- Reconciliation workflow overview.
- Exception queue for underpayments, unmatched receipts and documentation issues.
- Revenue recovery progress and illustrative audit activity.
- Responsive navigation and demo dashboard.

The current dashboard uses fictional local data only. There is no authentication, backend, database or live AI service in this starter. Demo values and insight cards are illustrative and must not be used for accounting or operational decisions.

## Requirements
- Node.js 20.9+
- npm

## Local setup
```bash
git clone https://github.com/brianmalisakuyanda947-svg/Paymind-health.git
cd Paymind-health
npm install
cp .env.example .env.local
npm run dev
```
Open http://localhost:3000.

## Environment
See `.env.example`. The local demo does not require credentials. Optional public settings:
- `NEXT_PUBLIC_APP_NAME`
- `NEXT_PUBLIC_APP_ENV`

Never commit `.env.local`, API keys, Supabase service-role keys, database passwords or real hospital/patient financial data.

## Build
```bash
npm run build
npm start
```

## Vercel deployment
1. Import the repository into Vercel.
2. Select branch `nextjs-rebuild` for review, or the approved release branch.
3. Keep the Next.js framework preset and `npm run build` command.
4. Add only the environment variables needed by the deployment.
5. Deploy and verify the demo dashboard before connecting a backend.

## Structure
- `app/`: App Router page, layout and global styles.
- `lib/`: typed demo data and formatting.
- `PayMind_MVP_v2_1_58.html` and earlier versions: preserved historical MVP releases.
- `supabase/migrations/` and `supabase/verification/`: existing migration foundation; not applied by this app.
- `tests/`: existing legacy MVP safety tests.

## Safety and next steps
Keep demo data synthetic. Before any real hospital data is introduced, design and verify authentication, tenant isolation, role permissions, audit authenticity, evidence privacy and backup/restore controls. AI-generated explanations must remain traceable to source records and must not replace accounting decisions.
