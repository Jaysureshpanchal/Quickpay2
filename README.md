# QuickPay

QuickPay is a React demo for generating payment links and viewing simulated transactions.

## Run locally in Windows Command Prompt

Open CMD in the folder containing package.json. Use Node.js 24 and run:

```cmd
npm ci
copy .env.example .env.local
notepad .env.local
```

Enter your existing Supabase project URL and browser publishable key, save the file, then run `npm run dev`. Open the local URL printed by Vite.

## Backend and deployment

This frontend expects Supabase Auth, the profiles and payment_requests tables, and a deployed demo-checkout Edge Function that supports the get and complete actions. The archive contains frontend source only. Use the existing QuickPay backend for end-to-end testing.

On Vercel, set the same two environment variables, build with `npm run build`, publish the dist directory, and redeploy after configuration changes.
