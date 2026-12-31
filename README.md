# Thiha Swan Htet · Portfolio

A personal portfolio that opens like an old travel journal, mixing Myanmar
culture with brush-stroke art. A butterfly trails along to guide the way
between sections.

<p>
  <img src=".github/images/field-notes.webp" alt="Loading page with a field note about U Bein Bridge" width="49%">
  <img src=".github/images/landing.webp" alt="Landing page with a butterfly beside the name" width="49%">
</p>

An animated loading page shares a fun fact about Southeast Asia, then a butterfly flies into the landing page.

## Stack

| Part   | Tools |
|--------|-------|
| Client | React, TypeScript, Vite, TanStack Router, Tailwind CSS |
| Server | Express, Prisma, PostgreSQL, Resend |
| Checks | oxlint, Node test runner |

## Run it

```bash
cd client
pnpm install
pnpm dev        # http://localhost:3000
```

The site runs without the server. To start the server as well:

```bash
cd server
cp .env.example .env
pnpm install
pnpm devdb:up   # local PostgreSQL in Docker
pnpm prisma migrate deploy
pnpm prisma generate
pnpm dev
```

## Credits

Fonts: Yuji Boku and Shippori Mincho, under the SIL Open Font License.
