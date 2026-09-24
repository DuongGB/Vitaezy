<p align="center">
  <h1 align="center">Vitaezy</h1>
  <p align="center">
    <strong>Build stunning CVs and portfolio websites — powered by AI</strong>
  </p>
  <p align="center">
    <a href="#features">Features</a> •
    <a href="#architecture">Architecture</a> •
    <a href="#quick-start">Quick Start</a> •
    <a href="#api-reference">API Reference</a> •
    <a href="#deployment">Deployment</a>
  </p>
</p>

---

Vitaezy is a full-stack CV and portfolio builder that lets professionals across any industry create, manage, and publish polished resumes and personal websites. It features a drag-and-drop editor, AI-assisted content writing, multi-format export, and public portfolio hosting — all from one platform.

## Features

### Core
- **Block-Based CV Editor** — Drag-and-drop sections (Experience, Education, Skills, Projects, Certifications, Custom) with real-time auto-save
- **Multi-Source Import** — Import data from PDF/DOCX uploads, GitHub repos, or enter manually
- **Template Gallery** — 6 professionally designed templates across Tech, Creative, and Business categories
- **Theme Customizer** — Full control over colors, fonts, and layout per portfolio
- **Public Portfolio** — Publish your CV as a shareable web page at `/p/your-slug`

### AI-Powered
- **CV Parser** — Upload an existing CV (PDF/DOCX) and let AI extract structured sections automatically
- **Content Rewriter** — Rewrite any text in 5 tones: Professional, Concise, Impactful, Friendly, Technical
- **JD Matcher** — Paste a job description, get a match score (0–100), missing skills, and actionable suggestions
- **Skill Suggester** — AI recommends technical, soft, and trending skills based on your role

### Data Management
- **Version History** — Snapshot your CV at any point and restore previous versions
- **Multi-Format Export** — Download as PDF, JSON (JSON Resume standard), or static HTML
- **OAuth Login** — Sign in with GitHub or Google

## Architecture

```
vitaezy/
├── vitaezy-backend/          # Spring Boot 3.3 API (Java 21)
│   └── src/main/java/com/vitaezy/
│       ├── common/           # Base entities, DTOs, exception handling
│       ├── auth/             # OAuth2, JWT, Spring Security
│       ├── importproviders/  # Adapter pattern: Manual, File, GitHub
│       ├── cvparser/         # Spring AI — CV text → structured data
│       ├── cvbuilder/        # CV + Section CRUD, reorder, clone
│       ├── portfolio/        # Templates, themes, public portfolios
│       ├── export/           # Versioning, JSON Resume, export engine
│       ├── ai/               # Content rewriter, JD matcher, skill suggester
│       └── storage/          # S3/R2 file storage
├── vitaezy-frontend/         # React 18 SPA (TypeScript + Vite)
│   └── src/
│       ├── features/         # auth, cv, portfolio, export, ai
│       ├── pages/            # Route-level page components
│       ├── shared/           # UI kit, API client, layouts, utilities
│       └── router/           # React Router v6 config
├── docker-compose.yml        # Full-stack production deployment
├── docker-compose.dev.yml    # Local DB + Redis for development
└── .github/workflows/ci.yml  # GitHub Actions CI pipeline
```

### Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | Spring Boot 3.3, Java 21, Gradle (Kotlin DSL) |
| **Frontend** | React 18, TypeScript 5, Vite 5, TailwindCSS 3 |
| **Database** | PostgreSQL 16 with JSONB |
| **Cache** | Redis 7 |
| **AI** | Spring AI + OpenAI (gpt-4o-mini) |
| **Auth** | Spring Security OAuth2 + JWT |
| **File Parsing** | Apache PDFBox 3, Apache POI 5 |
| **Drag & Drop** | @dnd-kit/sortable |
| **State Management** | TanStack Query (server), Zustand (client) |
| **Storage** | S3-compatible (Cloudflare R2, MinIO, AWS S3) |
| **CI/CD** | GitHub Actions |
| **Container** | Docker (multi-stage builds) + Nginx |

### Backend Modules

| Module | Responsibility | Files |
|---|---|---|
| `common` | Base entity, API response, global exception handler | 8 |
| `auth` | OAuth2 (GitHub, Google), JWT tokens, user management | 25 |
| `importproviders` | Adapter SPI, PDF/DOCX text extraction, GitHub API | 15 |
| `cvparser` | Spring AI integration, LLM prompt engineering | 11 |
| `cvbuilder` | CV and Section CRUD, drag-drop reorder, deep clone | 17 |
| `portfolio` | Template config, theme engine, public slug rendering | 16 |
| `export` | Version snapshots, JSON Resume mapping, export pipeline | 17 |
| `ai` | Content rewriter, JD matcher, skill suggester | 12 |
| `storage` | S3/R2 file upload, presigned URLs | 8 |

### Database Schema

```
users            ──< data_sources
  │
  ├──< cvs       ──< sections         (content: JSONB)
  │     │
  │     ├──< cv_versions              (snapshot: JSONB)
  │     └──< exports
  │
  └──< portfolios ──> templates       (layout_config: JSONB)
                       (theme_config: JSONB)
```

4 Flyway migrations manage schema evolution. Flexible data (CV section content, template layouts, theme settings) is stored as JSONB; structured data (users, relationships, metadata) uses standard relational columns.

## Quick Start

### Prerequisites

| Tool | Version | Required for |
|---|---|---|
| [Docker](https://docs.docker.com/get-docker/) | 24+ | All setups |
| [Java 21](https://adoptium.net/) | 21 LTS | Manual backend |
| [Node.js](https://nodejs.org/) | 20 LTS | Manual frontend |

### Option A: Docker Compose (recommended)

```bash
# 1. Clone and configure
git clone https://github.com/your-org/vitaezy.git
cd vitaezy
cp .env.example .env
# Edit .env with your OAuth and OpenAI keys

# 2. Start everything
docker compose up -d --build

# 3. Open in browser
# Frontend:  http://localhost
# API:       http://localhost:8080/actuator/health
```

### Option B: Local Development

```bash
# 1. Start PostgreSQL + Redis
docker compose -f docker-compose.dev.yml up -d

# 2. Backend
cd vitaezy-backend
cp ../.env.example .env                # Edit with your keys
./gradlew bootRun --args='--spring.profiles.active=dev'
# API running at http://localhost:8080

# 3. Frontend (new terminal)
cd vitaezy-frontend
npm install
npm run dev
# App running at http://localhost:5173
```

> [!TIP]
> The Vite dev server proxies `/api` requests to `localhost:8080` automatically — no CORS issues during development.

### Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `DB_HOST` | No | `localhost` | PostgreSQL host |
| `DB_PORT` | No | `5432` | PostgreSQL port |
| `DB_NAME` | No | `vitaezy` | Database name |
| `DB_USER` | No | `postgres` | Database user |
| `DB_PASS` | No | `postgres` | Database password |
| `REDIS_HOST` | No | `localhost` | Redis host |
| `JWT_SECRET` | **Yes** (prod) | dev default | HMAC-SHA256 signing key (≥32 chars) |
| `CORS_ORIGINS` | No | `http://localhost:5173` | Comma-separated allowed origins |
| `GITHUB_CLIENT_ID` | For OAuth | — | GitHub OAuth App client ID |
| `GITHUB_CLIENT_SECRET` | For OAuth | — | GitHub OAuth App client secret |
| `GOOGLE_CLIENT_ID` | For OAuth | — | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | For OAuth | — | Google OAuth client secret |
| `GEMINI_API_KEY` | For AI (Recommended) | — | Google Gemini API key from AI Studio (https://aistudio.google.com/apikey) |
| `AI_MODEL` | No | `gemini-1.5-flash` | AI model name (`gemini-1.5-flash`, `gemini-2.0-flash`, `gpt-4o-mini`) |
| `OPENAI_API_KEY` | For AI (Fallback) | — | OpenAI API key (alternative to Gemini) |
| `R2_ACCOUNT_ID` | For storage | — | Cloudflare R2 account ID |
| `R2_ACCESS_KEY_ID` | For storage | — | R2 access key |
| `R2_SECRET_ACCESS_KEY` | For storage | — | R2 secret key |
| `R2_BUCKET_NAME` | For storage | `vitaezy-bucket` | Storage bucket name |

> [!NOTE]
> OAuth and AI keys are optional for local development. The app functions without them — social login and AI features will simply run in demo/offline mode.

## API Reference

All endpoints return a standard response envelope:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... },
  "timestamp": "2026-09-16T10:30:00"
}
```

Errors follow [RFC 7807 Problem Details](https://www.rfc-editor.org/rfc/rfc7807).

### Authentication

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/oauth2/authorization/github` | — | Initiate GitHub OAuth flow |
| `GET` | `/oauth2/authorization/google` | — | Initiate Google OAuth flow |
| `GET` | `/api/v1/auth/me` | Bearer | Get current authenticated user |
| `POST` | `/api/v1/auth/logout` | Bearer | Logout (client-side token removal) |

### CVs

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/cvs` | Bearer | List user's CVs |
| `POST` | `/api/v1/cvs` | Bearer | Create a new CV |
| `GET` | `/api/v1/cvs/:id` | Bearer | Get CV with all sections |
| `PUT` | `/api/v1/cvs/:id` | Bearer | Update CV metadata |
| `DELETE` | `/api/v1/cvs/:id` | Bearer | Delete CV and all sections |
| `POST` | `/api/v1/cvs/:id/clone` | Bearer | Deep clone CV with sections |
| `POST` | `/api/v1/cvs/:id/import` | Bearer | Import sections from SectionDrafts |

### Sections

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/cvs/:cvId/sections` | Bearer | List sections ordered by index |
| `POST` | `/api/v1/cvs/:cvId/sections` | Bearer | Add section to CV |
| `PUT` | `/api/v1/cvs/:cvId/sections/:id` | Bearer | Update section content |
| `DELETE` | `/api/v1/cvs/:cvId/sections/:id` | Bearer | Delete section |
| `PATCH` | `/api/v1/cvs/:cvId/sections/reorder` | Bearer | Bulk reorder sections |

### Import

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/v1/import/file` | Bearer | Upload PDF/DOCX, extract text |
| `POST` | `/api/v1/import/github` | Bearer | Import repos from GitHub |
| `GET` | `/api/v1/import/providers` | Bearer | List available import providers |

### AI Assistant

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/v1/ai/rewrite` | Bearer | Rewrite text with selected tone |
| `POST` | `/api/v1/ai/bullet-points` | Bearer | Generate bullet points from JD |
| `POST` | `/api/v1/ai/jd-match` | Bearer | Match CV against job description |
| `POST` | `/api/v1/ai/suggest-skills` | Bearer | Suggest skills for a role |

### CV Parser

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/v1/cv-parser/parse-file` | Bearer | Upload file → AI-parsed sections |
| `POST` | `/api/v1/cv-parser/parse-text` | Bearer | Raw text → AI-parsed sections |

### Templates & Portfolios

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/templates` | — | List all active templates |
| `GET` | `/api/v1/templates/category/:cat` | — | Filter templates by category |
| `GET` | `/api/v1/portfolios` | Bearer | List user's portfolios |
| `POST` | `/api/v1/portfolios` | Bearer | Create portfolio from CV + template |
| `PUT` | `/api/v1/portfolios/:id` | Bearer | Update theme, template, visibility |
| `GET` | `/api/v1/p/:slug` | — | View public portfolio (no auth) |

### Versioning & Export

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/cvs/:cvId/versions` | Bearer | List version history |
| `POST` | `/api/v1/cvs/:cvId/versions` | Bearer | Create version snapshot |
| `POST` | `/api/v1/cvs/:cvId/versions/:num/restore` | Bearer | Restore to a previous version |
| `POST` | `/api/v1/exports` | Bearer | Request export (PDF/JSON/HTML) |
| `GET` | `/api/v1/exports` | Bearer | List user's exports |
| `GET` | `/api/v1/exports/:id/download` | Bearer | Download exported file |

## Development

### Backend

```bash
cd vitaezy-backend

# Build
./gradlew build

# Run tests
./gradlew test

# Run with dev profile
./gradlew bootRun --args='--spring.profiles.active=dev'

# Build Docker image
docker build -t vitaezy-backend .
```

### Frontend

```bash
cd vitaezy-frontend

# Install dependencies
npm install

# Development server (hot reload)
npm run dev

# Production build
npm run build

# Type check
npm run type-check

# Lint
npm run lint

# Build Docker image
docker build -t vitaezy-frontend .
```

### Code Conventions

| Area | Convention |
|---|---|
| **Java** | Java 21 features: Records (DTOs), sealed classes, pattern matching |
| **DI** | Constructor injection only (`@RequiredArgsConstructor`) |
| **Config** | `@ConfigurationProperties` — no hardcoded values |
| **API** | RESTful, `ApiResponse<T>` envelope, RFC 7807 errors |
| **Entities** | Extend `BaseAuditEntity` (UUID, created/updated timestamps) |
| **TypeScript** | Strict mode, no `any` type |
| **Styling** | TailwindCSS utility classes only — no inline styles |
| **State** | TanStack Query (server state), Zustand (client state) |
| **Comments** | English |
| **Git** | [Conventional Commits](https://www.conventionalcommits.org/) |

## Deployment

### Docker (Production)

```bash
# Build and start all services
docker compose up -d --build

# View logs
docker compose logs -f backend

# Stop
docker compose down
```

The production setup includes:
- **PostgreSQL 16** with persistent volume
- **Redis 7** for caching
- **Backend** — Java 21 JRE Alpine, non-root user, health check
- **Frontend** — Nginx Alpine with SPA routing, gzip, API proxy, static asset caching

### CI/CD

The GitHub Actions pipeline (`.github/workflows/ci.yml`) runs on every push and PR to `main`:

1. **Backend** — Setup Java 21 → `./gradlew build` → upload test reports
2. **Frontend** — Setup Node 20 → `npm ci` → `npm run build` → upload artifacts
3. **Docker** — Build both images → optionally push to GitHub Container Registry

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/amazing-feature`
3. Commit using [Conventional Commits](https://www.conventionalcommits.org/): `git commit -m 'feat(cv): add section templates'`
4. Push: `git push origin feat/amazing-feature`
5. Open a Pull Request

### Branch Naming

```
feat/short-description     # New feature
fix/issue-description       # Bug fix
refactor/component-name     # Refactoring
docs/what-changed           # Documentation
```

## License

Distributed under the MIT License. See [LICENSE](LICENSE) for details.

---

<p align="center">
  Built with ☕ Spring Boot + ⚛️ React + 🤖 AI
</p>
