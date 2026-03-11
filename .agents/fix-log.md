## Phase 2: Security Fixes

- **[SEC-001] JWT storage & logout**
  - Added `cookie-parser` to Node.js backend.
  - Rewrote `/api/auth/login` to set an `httpOnly`, `secure`, `sameSite=strict` cookie.
  - Created `/api/auth/logout` to clear the active cookie.
  - Updated React's `AdminPage.tsx` to stop using `localStorage` for tokens and instead send requests using `credentials: 'include'`.
- **[SEC-002] CORS wildcard**
  - Removed wildcard `*` from Express CORS configuration default.
  - Tied it strictly to the environment variable or `http://localhost` fallback.
- **[SEC-003] JWT Expiry**
  - Lowered backend JWT issuance expiry time from 24 hours to 8 hours.
- **[SEC-004] Token Versioning**
  - Embedded `tokenVersion` inside the JWT payload.
  - `requireAuth` now verifies that the emitted token version matches `TOKEN_VERSION` from backend config, allowing global invalidation of active sessions if needed.

## Phase 3: Infrastructure Fixes
- **[I-001] Docker Restart Policies**
  - Verified: `restart: unless-stopped` was already applied to all services.
- **[I-002] Container Healthchecks**
  - Added native Docker healthchecks for `api`, `web`, `redis`, and `proxy` services inside `docker-compose.yml`.
  - Upgraded dependencies chain via `depends_on: { service: { condition: service_healthy } }`.
- **[I-003] Nginx Security Headers**
  - Injected strictly required security headers into `nginx/proxy.conf` (HSTS, X-Frame-Options, X-Content-Type-Options, X-XSS-Protection, Referrer-Policy).
- **[I-004] HTTP/2 & Redis Exposure Check**
  - Enabled HTTP/2 protocol on Nginx port 443 SSL block.
  - Verified Redis uses `expose` (internal network only) rather than `ports`, preventing direct external access.

## Phase 4: Performance Fixes
- **[P-001] Cache Stampede Protection**
  - Verified: `api/src/utils/redis.ts` already implements `setCacheWithJitter` with randomized TTL dispersion to prevent dog-piling effects on cache expiration.
- **[P-002] Database Indexing**
  - Created new migration file `002_indexes.sql` to add high-value performance indexes.
  - Added `idx_posts_type_visibility` onto the `posts` table to speed up blog/runbook queries.
  - Added `idx_experience_sort_order` onto the `experience` table.
  - Modified the DB connection client to iterate through and execute multiple sequential migration files on startup.
- **[P-004] Experience Cache Strategy**
  - Verified: Redis caching is correctly applied globally to `GET /api/experience` with a 10-minute TTL.

## Phase 5: Update Configuration Files
- **[Config] `.env.example` Sanitization**
  - Removed plaintext `changeme_strong_password` examples for database and admin panel.
  - Replaced JWT Secret example with an instruction to use a secure random string.
  - Updated `CORS_ORIGIN` default to `http://localhost` instead of wildcard `*`.
  - Added the `TOKEN_VERSION` variable to environment file.

## Phase 6: Feature Implementation & Enhancements
- **[PREVIEW-01] Markdown Preview in Admin**
  - Replaced basic textarea preview with `ReactMarkdown` + `rehype-highlight` + `remark-gfm`.
  - Implemented `/api/posts/preview` server-side endpoint for real-time rendering.
- **[THEME-01] Dark Mode Toggle**
  - Implemented `ThemeContext` for global dark/light mode management with local storage persistence.
  - Added interactive toggle to main navigation.
- **[ADMIN-LINK-01] Direct Public Links**
  - Added "Link" and "Copy URL" shortcuts to all post items in the Admin panel.
- **[EXP-IDEM-01/CRUD-01] Experience Management**
  - Implemented database-level unique constraint on `(company, role, period)`.
  - Added Add/Delete CRUD operations to Adminpanel Experience tab.
- **[PROJ-01] Projects Section**
  - Created new `projects` database table and API router.
  - Developed full CRUD interface for projects with image upload support.
- **[LASTUPDATED-01] Last Updated Timestamps**
  - Updated API to return `updated_at` timestamps for all posts.
  - Displayed "Last Updated" metadata in both Admin panel and public views.
- **[CODE-01] Enhanced Code Blocks**
  - Created reusable `CodeBlock` component with syntax highlighting and Copy to Clipboard functionality.
  - Applied to all Markdown renderers across the application.
- **[IMG-01] Automatic Image Optimization**
  - Integrated `sharp` library into backend upload pipelines.
  - All uploaded images are now automatically resized to 1200px (max) and converted to WebP.

