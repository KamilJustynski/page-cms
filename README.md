# Page CMS

A simple CMS for local businesses such as clinics, florists and salons.

The goal is to let a company owner keep their own site up to date without a developer. The design is ready-made, so the owner only looks after the content: texts, photos, opening hours and contact details. One panel manages many companies, and each company gets its own public site.

> **Work in progress.** The project runs locally and has not been deployed yet. Next up: ready-made block layouts with a live preview, a menu editor, more section types (offer, gallery, reviews, news) and client accounts.

## What it does

**Panel** (`/admin`)

- Companies with their own details, opening hours, logo, colour and photo shape
- Site sections made of blocks: a photo with text, or formatted text
- Drafts, publishing and archiving, plus drag-and-drop ordering of sections and blocks
- Light and dark theme, tinted with the company colour
- Two roles: an administrator sees every company, a client only the assigned ones (client accounts cannot be created in the panel yet)

**Public site** (`/{company-address}`)

- One long home page built from the published sections, with a menu and a contact footer
- Optional subpages for longer sections, at `/{company-address}/{section-address}`

The interface is in Polish.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui, PostgreSQL 16 with Prisma 7, Auth.js, Zod, Tiptap and dnd-kit.

## Getting started

You need Docker and Node.js 20.19+, 22.12+ or 24+.

1. Install the packages and start the database:

   ```bash
   npm install
   docker compose up -d
   ```

2. Create the environment file and fill it in (see [Environment variables](#environment-variables)):

   ```bash
   cp .env.example .env
   ```

3. Generate the Prisma client, create the tables and add the administrator account:

   ```bash
   npx prisma generate
   npx prisma migrate deploy
   npx prisma db seed
   ```

4. Start the app:

   ```bash
   npm run dev
   ```

Open [http://localhost:4000/admin](http://localhost:4000/admin) and sign in with the administrator account. Create a company, add a section with at least one block and publish it. The site is then available at `http://localhost:4000/{company-address}`.

After pulling changes that touch `prisma/`, run `npx prisma generate` and `npx prisma migrate deploy` again, then restart the dev server.

## Environment variables

| Name             | Required | Description                                                                          |
| ---------------- | -------- | ------------------------------------------------------------------------------------ |
| `DATABASE_URL`   | yes      | PostgreSQL connection string, with the user and database set in `docker-compose.yml` |
| `AUTH_SECRET`    | yes      | Random string that protects sessions, e.g. from `openssl rand -base64 32`            |
| `ADMIN_EMAIL`    | for seed | E-mail of the administrator account                                                  |
| `ADMIN_PASSWORD` | for seed | Password of the administrator account                                                |
| `UPLOADS_DIR`    | no       | Folder for uploaded files, `./uploads` by default                                    |

## Commands

| Command             | What it does                                   |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Starts the development server on port 4000     |
| `npm run typecheck` | Checks types                                   |
| `npm run lint`      | Runs ESLint                                    |
| `npm test`          | Runs the tests; the database has to be running |

The tests create and use a separate database, named like the one in `DATABASE_URL` with a `_test` suffix.

## Project structure

```
src/app/(panel)/        sign-in and admin panel
src/app/(public)/       public company sites
src/app/api/v1/         REST API, documented at /api/docs after signing in
src/lib/repositories/   all database access, including permission checks
src/lib/validation/     Zod schemas shared by the API, forms and docs
```

In the code a section is a `Page` and a company is a `Site`.
