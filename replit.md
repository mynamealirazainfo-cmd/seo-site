# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + TypeScript + Tailwind CSS v4
- **Markdown**: react-markdown + remark-gfm + @tailwindcss/typography

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Portfolio Project

Ali Raza — SEO Expert & Content Writer portfolio at `artifacts/portfolio`.
Admin panel at `/admin` (requires ADMIN_PASSWORD env var).

### Database Tables

| Table | Purpose |
|-------|---------|
| `newsletter_subscribers` | Email newsletter opt-ins |
| `site_content` | CMS content for all portfolio sections (JSON blobs) |
| `blog_posts` | Blog articles with Markdown body, tags, SEO fields |
| `contact_submissions` | Contact form enquiries with read/starred status |

### API Routes

**Public**
- `GET /api/content` — all CMS sections (seeds defaults on first call)
- `GET /api/blog` — published blog posts (supports ?category=, ?q=)
- `GET /api/blog/:slug` — single published post
- `POST /api/newsletter/subscribe` — email opt-in
- `POST /api/contact` — contact form (Gmail SMTP)
- `GET /api/seo-audit` — SEO audit tool

**Admin** (session auth required — POST /api/admin/login)
- `GET /api/admin/content` — all CMS sections
- `PUT /api/admin/content/:section` — update a CMS section
- `GET /api/admin/blog` — all posts (including drafts)
- `POST /api/admin/blog` — create post
- `PUT /api/admin/blog/:id` — update post
- `DELETE /api/admin/blog/:id` — delete post
- `GET /api/admin/contacts` — list contact submissions (supports ?filter=all|unread|starred, ?q=, ?page=)
- `GET /api/admin/contacts/:id` — get single submission (auto-marks as read)
- `PATCH /api/admin/contacts/:id` — update isRead / isStarred
- `DELETE /api/admin/contacts/:id` — delete submission
- `POST /api/admin/upload` — image upload (multer, saved to `artifacts/api-server/uploads/`)
- `GET /api/uploads/:filename` — serve uploaded images
- `GET /api/admin/subscribers` — paginated subscriber list
- `GET /api/admin/subscribers/export` — CSV export
- `POST /api/admin/broadcast` — send newsletter to all active subscribers

### Admin Dashboard Tabs

1. **Overview** — subscriber stats + growth chart
2. **Subscribers** — paginated table + CSV export
3. **Broadcast** — compose & send newsletter emails
4. **Enquiries** — contact form inbox (unread badge, star, mark read/unread, delete, reply via mailto)
5. **Portfolio** — full CRUD for case studies (title, slug, client, metrics, strategies, testimonial, gradient, publish/feature toggles)
6. **Blog Posts** — full CRUD blog editor (Markdown, SEO, cover image, draft/publish)
7. **Edit Content** — live CMS for all 8 portfolio sections (hero, about, pricing, FAQ, etc.)

### CMS Sections

`global`, `hero`, `about`, `pricing`, `faq`, `contact`, `testimonials`, `ticker`

### Secrets Required

- `ADMIN_PASSWORD` — admin login
- `SESSION_SECRET` — express-session signing
- `GMAIL_USER` — Gmail address for sending emails
- `GMAIL_APP_PASSWORD` — Gmail App Password for nodemailer
