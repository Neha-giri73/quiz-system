# QuizAI — AI-Powered Adaptive Quiz Platform

> Spring Boot 3.2 · React 18 · PostgreSQL 15 · Docker Compose

A full-stack online quiz application where question difficulty adjusts **in real time** based on each student's performance history and answer speed. Teachers build and publish quizzes; the AI engine ensures every student is challenged at the right level.

---

## How the Adaptive AI Engine Works

Each student has a **difficulty score** per subject/topic (range 0–100, default 50).

| Score range | Difficulty level | Question pool mix        |
|-------------|-----------------|--------------------------|
| 0 – 40      | EASY            | 60% easy · 30% med · 10% hard |
| 41 – 75     | MEDIUM          | 20% easy · 60% med · 20% hard |
| 76 – 100    | HARD            | 10% easy · 30% med · 60% hard |

After every answer the score is recalculated:

```
Correct answer   → +8 pts  (+3 bonus if answered in < 15 s, +1.5 if < 30 s)
Wrong answer     → −8 pts  (−2 extra penalty if time > 60 s)
Score is clamped to [0, 100] — it never wraps or goes negative.
```

The updated score determines the next question's difficulty, creating a feedback loop that keeps students working at their optimal challenge point. The `GET /api/results/insights` endpoint exposes AI-generated weak topics, strong topics, and improvement tips.

---

## Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| Java 17 + Spring Boot 3.2.2 | REST API, dependency injection |
| Spring Data JPA + Hibernate | ORM, database migrations (`ddl-auto=update`) |
| PostgreSQL 15 | Primary database |
| JWT (JJWT 0.11.5, HS256) | Stateless authentication |
| BCrypt | Password hashing |
| SpringDoc OpenAPI 2.3 | Swagger UI documentation |
| Lombok | Boilerplate reduction |
| Maven | Build tool |

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 + Vite 5 | UI framework and bundler |
| React Router v6 | Client-side routing |
| Axios | HTTP client with JWT interceptor |
| Bootstrap 5 + React-Bootstrap | UI components and layout |
| Chart.js + React-ChartJS2 | Performance analytics charts |
| React Toastify | Notifications |
| React Confetti | Quiz completion celebration |
| React Countdown | Quiz timer |

### Infrastructure
| Technology | Purpose |
|------------|---------|
| Docker + Docker Compose | Container orchestration |
| nginx (alpine) | Static file serving + API reverse proxy |
| GitHub Actions (optional) | CI/CD pipeline |

---

## Quick Start — Docker

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) 24+ (includes Compose v2)

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/Neha-giri73/AI-Quiz-App.git
cd AI-Quiz-App

# 2. (Optional) Edit credentials in .env
#    The defaults work out of the box for local development.
cat .env

# 3. Build images and start all services
docker compose up --build

# 4. Open the app
#    Frontend  →  http://localhost:3000
#    Backend   →  http://localhost:8080
#    Swagger   →  http://localhost:8080/swagger-ui.html
```

> First build downloads Maven/npm dependencies and may take 3–5 minutes.  
> Subsequent `docker compose up` reuses cached layers and starts in seconds.

### Useful Docker commands

```bash
# Run in background
docker compose up -d --build

# View logs for a specific service
docker compose logs -f backend

# Stop and remove containers (keep database volume)
docker compose down

# Stop and wipe everything including the database
docker compose down -v

# Rebuild a single service after code changes
docker compose up --build backend
```

---

## Manual Setup (without Docker)

### Prerequisites
- Java 17 JDK
- Maven 3.6+
- Node.js 20+ and npm
- PostgreSQL 15+

### 1 — Database

```sql
CREATE DATABASE quizdb;
```

### 2 — Backend

```bash
cd backend

# Copy and edit environment variables
cp .env.example .env
# Set DB_PASSWORD, JWT_SECRET, etc.

# Run (Spring Boot reads .env automatically via application.properties defaults)
mvn spring-boot:run
# API starts at http://localhost:8080
```

### 3 — Frontend

```bash
cd frontend
npm install
npm run dev
# Dev server starts at http://localhost:5173
# Vite proxies /api → http://localhost:8080 automatically
```

---

## Default Credentials

> These are the defaults from `.env` for local development only.  
> **Change all passwords and the JWT secret before any public deployment.**

| Role    | Username  | Password  | How to create                             |
|---------|-----------|-----------|-------------------------------------------|
| Student | —         | —         | Self-register at `/register` (role: STUDENT) |
| Teacher | —         | —         | Self-register at `/register` (role: TEACHER) |
| Admin   | —         | —         | Manually set `role = 'ADMIN'` in the database, or use `PUT /api/admin/user/{id}/role` |

---

## API Documentation

With the backend running, open Swagger UI in your browser:

| Resource | URL |
|----------|-----|
| **Swagger UI** | `http://localhost:8080/swagger-ui.html` |
| OpenAPI JSON | `http://localhost:8080/api-docs` |

Click **Authorize**, paste the JWT token from `POST /api/auth/login`, and every protected endpoint will include the token automatically.

### Endpoint groups

| Tag | Base path | Access |
|-----|-----------|--------|
| Authentication | `/api/auth` | Public (login/register) |
| Quizzes | `/api/quizzes` | Public (GET list) · Teacher (write) |
| Questions | `/api/questions` | Student (read) · Teacher (write) |
| Attempts | `/api/attempts` | Student · Teacher |
| Results & Analytics | `/api/results` | Student · Teacher |
| Teacher | `/api/teacher` | Teacher only |
| Admin | `/api/admin` | Admin only |
| Notifications | `/api/notifications` | All authenticated users |

---

## Environment Variables

All variables are read from the `.env` file at the project root (loaded by Docker Compose automatically).

| Variable | Default | Required | Description |
|----------|---------|----------|-------------|
| `DB_USERNAME` | `postgres` | Yes | PostgreSQL username |
| `DB_PASSWORD` | `postgres` | Yes | PostgreSQL password |
| `JWT_SECRET` | *(see .env)* | Yes | HMAC-SHA256 signing key — must be ≥ 32 characters |
| `MAIL_USERNAME` | `quiz@example.com` | No | Gmail address for notifications |
| `MAIL_PASSWORD` | *(empty)* | No | Gmail app password |

> `JWT_SECRET` defaults are safe for local dev. Generate a strong secret for production:
> ```bash
> openssl rand -base64 48
> ```

---

## Project Structure

```
AI-Quiz-App/
├── .env                          # Local secrets (not committed)
├── docker-compose.yml            # Full-stack orchestration
├── README.md
│
├── backend/                      # Spring Boot 3.2 application
│   ├── Dockerfile                # Multi-stage Maven → JRE build
│   ├── pom.xml
│   └── src/main/java/com/quizapp/aiquiz/
│       ├── ai/                   # Adaptive engine (PerformanceAnalyzer, QuestionSelector)
│       ├── auth/                 # JWT + AuthInterceptor
│       ├── config/               # SwaggerConfig, WebMvcConfig
│       ├── controller/           # REST controllers
│       ├── dto/                  # Request / response DTOs
│       ├── entity/               # JPA entities
│       ├── repository/           # Spring Data repositories
│       └── service/              # Business logic
│
└── frontend/                     # React 18 + Vite application
    ├── Dockerfile                # Multi-stage Node → nginx build
    ├── nginx.conf                # SPA routing + /api reverse proxy
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api/index.js          # Axios client + all API calls
        ├── pages/                # Route-level page components
        ├── App.jsx               # Router and route guards
        └── main.jsx              # React entry point
```

---

## License

Apache 2.0 — see [LICENSE](https://www.apache.org/licenses/LICENSE-2.0.html).
