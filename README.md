# Sportric (local)

Quick guide to run and test the Sportric local project.

Requirements
- Node.js 18+ and npm

Dev

1. Install dependencies

```bash
npm install
```

2. Start dev server

```bash
npm run dev
```

3. Open the app

Visit http://localhost:3000

Authentication
- Default admin user is created on first run: `admin` / `password`.
- Alternatively register a new user: `POST /api/auth/register` with JSON `{ "username": "you", "password": "..." }`.

Login (UI)
- Use the login page `/login` to get a token saved in `localStorage`.

Settings
- Visit `/settings` to update server secret (requires current secret or existing token).

E2E tests

Start the dev server, then run:

```bash
npm run test:e2e
```

This will perform: login -> upload a tiny image -> POST athletes -> GET athletes.

Security notes
- This project includes a lightweight JWT implementation (HMAC). For production use a robust auth solution (JWT library, password policies, secure storage).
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
