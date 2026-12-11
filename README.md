# Skills for Hope — Full-stack starter project

A responsive React website for a family initiative that shares carpentry, phone/computer repair, and sandal-making skills with refugees and host communities. Includes a rotating hero carousel, content pages, a blog, contact form, signup/login/logout, admin-only blog CRUD, Express API, and PostgreSQL.

> Replace the sample organization name, contact information, and stock images with your real details before launch. Publish only verified impact figures and photographs shared with informed consent.

## Tech stack
- Frontend: React, Vite, React Bootstrap, React Router
- Backend: Node.js, Express
- Database: PostgreSQL
- Authentication: bcrypt password hashing and JWT in an HTTP-only cookie
- Security basics: Helmet, CORS allowlist, rate limits on authentication/contact endpoints, parameterized SQL

## Project structure

```text
skills-for-hope/
├── src/                       # React frontend
│   ├── data/pageContent.js     # Editable content and sample galleries for menu pages
│   ├── components/             # Navigation and login/signup panel
│   ├── context/                # Authentication state
│   └── services/               # API and content service wrappers
├── public/images/              # Replaceable site logo image
├── server/
│   ├── src/
│   │   ├── db.js               # PostgreSQL connection pool
│   │   ├── db/init.js          # Creates database tables
│   │   ├── middleware/auth.js  # Cookie authentication and admin checks
│   │   ├── routes/             # Auth, blog posts, contact endpoints
│   │   └── server.js            # Express app
│   ├── sql/schema.sql          # Database schema
│   └── .env.example
└── README.md
```

## 1. Requirements
Install a current Node.js LTS release and PostgreSQL. Create a database named `skills_for_hope` using pgAdmin or `createdb skills_for_hope`.

## 2. Configure and run the backend

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` and set `DATABASE_URL`, `JWT_SECRET` (a long random secret of at least 32 characters), `CLIENT_URL=http://localhost:5173`, and `COOKIE_SECURE=false` for local development.

Initialize the tables and start the API:

```bash
npm run db:init
npm run dev
```

Health check: http://localhost:5000/api/health

## 3. Configure and run the frontend
Open a second terminal from the project root:

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://127.0.0.1:5173. Vite binds to the IPv4 loopback address so it matches this URL.
During local development, Vite proxies `/api` requests to the Express server at `http://localhost:5000`. Leave `VITE_API_URL` unset locally unless you intentionally want to call another API host. Keep both the backend and frontend running in separate terminals. The default local `CLIENT_URL` is `http://localhost:5173`; development accepts loopback aliases and Vite's fallback ports 5174–5192. Production continues to require the exact configured origin.

## Customize menu pages and images

- Edit the page titles, descriptions, and example copy in `src/data/pageContent.js`.
- The homepage carousel, information-page illustrations, and galleries use local images in `public/images/`, so they do not depend on an internet connection. Each non-program page has its own simple illustration in `public/images/pages/`. Program galleries are kept separate by program: carpentry uses `public/images/capentry/`, phone and computer repair uses `public/images/electronics/`, and sandal making uses `public/images/sandals/`. Update the matching paths and captions in `src/data/pageContent.js` when replacing or adding images.
- To add another information page, add an entry to the `contentPages` array in `src/data/pageContent.js`. Include a unique `path`, `title`, `description`, `paragraphs`, and an `images` array with at least three `{ src, alt, caption }` items. Then add its link to the appropriate dropdown in `src/components/navmenu.jsx`.
- Replace `public/images/logo-example.svg` with your own logo image, keeping that filename, or update the image `src` in `src/components/navmenu.jsx`. The logo is sized to fit the navigation bar.

## 4. Make your account an administrator
1. Sign up through the website.
2. In pgAdmin or `psql`, run the following SQL with your account's email:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
```

3. Log out and log in again. Open `/admin/posts` or select **Manage Posts** to create, edit, and delete blog posts. If the signed-in account does not have the administrator role, the page identifies the account; an administrator must grant it the `admin` role in the database, then you must log out and back in. Public visitors can read posts; only an authenticated admin can write or delete them. Do not expose database credentials or make yourself admin through a public signup form.

Administrators can optionally attach a PNG, JPEG, WebP, or GIF picture of up to 2 MB to a post. The image is stored in the existing post content field; no database migration or changes to existing records are required.

## Skills & Opportunities Hub

Visitors can browse opportunities at `/opportunities`, read the details of an open listing, and submit an application. Administrators can manage listings and review/update application statuses at `/admin/opportunities`. Only an administrator can access applicant contact details. Listings may be open or closed and can include a closing date; expired and closed listings are not publicly shown and cannot receive applications. Listings with applications cannot be deleted, which preserves their application history; close them instead.

The database schema adds `opportunities`, `applications`, and `training_signups` tables without altering or deleting existing users, posts, or contact records. To add these tables to an existing database, verify `server/.env` points to the intended local database and run `npm run db:init` from `server/`; the schema uses additive `CREATE TABLE IF NOT EXISTS` statements. Back up the database first and do not drop or recreate it. The application stores applicant name, email, optional phone number, and their written response; do not request sensitive documents through this form.

## Training sign-ups and counts

Visitors can explore the three programmes, open individual programme details, and register interest from `/programs` or any individual training page. The pages state that training is for men and women aged 18–50. Age is not collected or automatically checked in the form; the team confirms eligibility and availability after receiving a signup. Each signup is saved for Carpentry & Woodworking, Phone & Computer Repair, or Sandals & Leather Crafts. The same email can sign up once per programme; duplicate submissions for that programme receive a clear message. A signup records interest, not a confirmed training place.

Administrators can see the count for each programme and review the signup details at `/admin/training-signups`. Names, email addresses, and phone numbers are only returned by the admin-protected endpoint. The additive `training_signups` table has a unique index on programme and case-insensitive email to keep per-program counts from including duplicate registrations. Counts here are new website sign-ups, not historical trainee totals described elsewhere on the site.

## React state overview

- `AuthProvider` in `src/context/AuthContext.jsx` owns shared authentication state (`user` and `initializing`) and exposes signup, login, and logout actions. On startup it calls `/api/auth/me`; the browser holds only the server's HTTP-only session cookie, not a token in JavaScript storage.
- `src/services/api.js` is the fetch boundary. It sends cookies, marks browser write requests for the server's same-origin check, and converts API errors (including field validation errors) into `ApiError`.
- Blog listing state is local to each `usePosts` hook instance in `src/App.jsx`; the individual post page loads its own selected post. The admin posts component owns its loaded list, edit form, errors, and busy/notice state. Successful writes update the local list only after the API confirms the change.
- The opportunities listing/detail and administrator dashboard similarly own their loading, form, error, and result state in their respective components. The API/database remain the source of truth; these component states are UI snapshots, not a shared client-side cache.
- Training sign-up forms own their submitted fields and status locally; the administrator training dashboard loads per-program counts and signup records from the protected API.
- State is intentionally separated by responsibility: authentication is shared through Context, while page-specific server data and transient forms stay local. Navigating to a page loads its data again, so separate mounted pages do not automatically synchronize their lists. A shared query/cache library would be a later option if cross-page live synchronization becomes necessary.

For code walkthroughs: trace a component event handler to its service function, then to the matching Express route and parameterized PostgreSQL query. React functional state updates (for example `setPosts(current => ...)`) apply list changes against the latest state.

## API overview
- `POST /api/auth/signup` — create member account
- `POST /api/auth/login` — log in and set secure session cookie
- `POST /api/auth/logout` — clear session cookie
- `GET /api/auth/me` — current user
- `GET /api/posts` and `GET /api/posts/:id` — public read
- `POST /api/posts`, `PUT /api/posts/:id`, `DELETE /api/posts/:id` — admin-only CRUD
- `GET /api/opportunities` and `GET /api/opportunities/:id` — open listings and details
- `POST /api/opportunities/:id/applications` — submit an application
- `GET /api/opportunities/admin` and `POST /api/opportunities/admin` — admin listing and creation
- `PUT /api/opportunities/admin/:id` and `DELETE /api/opportunities/admin/:id` — admin update and deletion (deletion is refused if applications exist)
- `GET /api/opportunities/admin/applications` and `PATCH /api/opportunities/admin/applications/:id` — admin application review/status
- `POST /api/training-signups` — visitor training sign-up
- `GET /api/training-signups/admin` — admin-only programme counts and signup records
- `POST /api/contact` — save a contact message to PostgreSQL
- `GET /api/health` — server/database status

## Secure HTTPS deployment preparation

This repository does not provision TLS certificates or change a hosting account. Enable HTTPS at the chosen hosting provider or reverse proxy for both the public site and API, and configure HTTP-to-HTTPS redirection there. Do not deploy to or modify the live VPS as part of local development.
The Express application does not itself redirect incoming HTTP requests; the hosting edge must enforce HTTPS for the site and API. See [DEPLOYMENT_HANDOFF.md](./DEPLOYMENT_HANDOFF.md) for a project-specific deployment brief.

Set deployment variables through the hosting provider's secret/environment settings, never in source control:

- `NODE_ENV=production`
- `COOKIE_SECURE=true`
- `JWT_SECRET` to a random secret of at least 32 characters
- `CLIENT_URL` to the exact HTTPS origin of the frontend (scheme and hostname, without a path or trailing slash)
- `DATABASE_URL` to the production database connection string with TLS enabled and certificate verification supported by the database provider
- `VITE_API_URL` at frontend build time to the API base URL ending in `/api`

In production the server refuses to start if HTTPS cookie settings, an HTTPS frontend origin, or a sufficiently long JWT secret are missing. Session cookies are HTTP-only, Secure, and SameSite=None in production to support cross-origin frontend/API deployments. Prefer deploying the frontend and API on the same site where practical, because some browsers restrict third-party cookies.

All browser write requests must include the expected custom request header and an `Origin` matching `CLIENT_URL`; production requires an exact match. This is the application's CSRF defense. Keep CORS restricted to the configured frontend origin. API integrations that write data must use the trusted frontend flow or implement an explicitly reviewed server-to-server authentication method; do not weaken the origin check to make public cross-origin requests work.

Use the hosting provider's TLS, DNS, and certificate-renewal controls, then verify HTTPS on the frontend and API health endpoint, authentication cookies, browser console, and cross-origin API calls before accepting real applications. `server/src/db.js` also verifies the database TLS certificate in production; configure the provider's trusted CA as required rather than disabling verification.

## Important production notes

- Deploy frontend and API separately if desired (for example Vercel/Netlify and Render), and provision a managed PostgreSQL database.
- This starter stores contact messages in the database; it does not email notifications yet. Add a trusted email provider before relying on it for operational communications.
- Use real, licensed/consented photographs. The included sample illustrations are local placeholders and require no internet access.
- Do not accept donations until you have selected a legitimate payment provider and a transparent process for handling funds.
- Before public launch, add tests, privacy/terms pages, backups, monitoring, and a review of security settings.

## Code Blossom submission checklist
- [ ] Push source code to GitHub; never commit `.env` files.
- [ ] Deploy frontend, backend, and PostgreSQL; set environment variables in hosting dashboards.
- [ ] Test signup, login, logout, public blog, admin post/opportunity management, training enrollment and dashboard counts, contact form, mobile navigation, and carousel.
- [ ] Add the live demo URL to this README.
- [ ] Record a 5–10 minute walkthrough showing the user journey and explaining the frontend, API, database schema, and CRUD.
- [ ] Ask your mentor about the payment amount as directed by the curriculum.
