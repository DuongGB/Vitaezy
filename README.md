# Vitaezy

Vitaezy is a modern CV and Portfolio builder designed to help professionals create outstanding resumes and personal websites.

## Features

- **User Authentication:** Secure login, registration, and social login via Google/GitHub.
- **CV Builder:** Interactive resume builder with customizable templates.
- **Portfolio Generation:** Instantly convert CV data into a stunning personal website.
- **AI Integration:** AI-powered content suggestions and improvements.
- **Responsive Design:** Beautiful on any device.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, TailwindCSS
- **Backend:** Spring Boot 3.3, Java 21, Gradle
- **Database:** PostgreSQL (with JSONB support)
- **Cache:** Redis
- **Containerization:** Docker, Docker Compose
- **CI/CD:** GitHub Actions

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) & [Docker Compose](https://docs.docker.com/compose/install/)
- [Java 21](https://adoptium.net/) (for manual setup)
- [Node.js 20](https://nodejs.org/) (for manual setup)

## Quick Start (Docker)

1. Clone the repository
2. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```
3. Start the application using Docker Compose:
   ```bash
   docker-compose up -d --build
   ```
4. Access the application:
   - Frontend: http://localhost
   - Backend API: http://localhost:8080/api/

## Manual Setup (Development)

### 1. Services
Start PostgreSQL and Redis:
```bash
docker-compose -f docker-compose.dev.yml up -d
```

### 2. Backend
```bash
cd vitaezy-backend
cp ../.env.example .env  # Make sure environment variables are set
./gradlew bootRun
```

### 3. Frontend
```bash
cd vitaezy-frontend
npm install
npm run dev
```

## API Endpoints Overview

- `POST /api/v1/auth/register` - Register a new user
- `POST /api/v1/auth/login` - Login and receive JWT
- `GET /api/v1/users/me` - Get current user profile
- `GET /api/v1/cvs` - List user's CVs
- `POST /api/v1/cvs` - Create a new CV
- `GET /api/v1/portfolios` - List user's portfolios
- *(See Swagger UI at `/swagger-ui.html` when running backend in dev mode for full details)*

## Project Structure

```
.
├── vitaezy-backend/       # Spring Boot API
│   ├── src/main/java/     # Java Source code
│   └── build.gradle.kts   # Gradle config
├── vitaezy-frontend/      # React SPA
│   ├── src/               # React components and views
│   └── package.json       # NPM dependencies
├── docker-compose.yml     # Production-like full stack setup
├── docker-compose.dev.yml # Local services (DB, Redis) only
└── .github/workflows/     # CI/CD pipelines
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

Distributed under the MIT License. See `LICENSE` for more information.
