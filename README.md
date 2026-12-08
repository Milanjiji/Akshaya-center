This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Supabase setup

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Fill in your keys from the Supabase Dashboard (**Project Settings → API**):
   - `NEXT_PUBLIC_SUPABASE_URL` — Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Project API keys → `anon` / `public` (publishable) key
   - `SUPABASE_SERVICE_ROLE_KEY` — Project API keys → `service_role` / `secret` key
3. **Production / Hosting (e.g. Vercel):**
   - Add all three variables in your hosting provider's Environment Variables settings.
   - Mark `SUPABASE_SERVICE_ROLE_KEY` as server-only / sensitive and **never** prefix it with `NEXT_PUBLIC_`.
   - Never commit `.env.local` or any real secret keys to git.
4. **Verify connection (development only):**
   - Start `npm run dev` and open `http://localhost:3000/dev/supabase-check`.
   - Delete `app/dev/supabase-check/page.tsx` before launching to production.
