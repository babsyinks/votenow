# VoteNow Voting App

VoteNow Voting App is a React and Express voting application for managing organizations, elections, contestants, votes, timers, authentication, and results. The client runs in a browser, the server exposes API routes under `/api/v1`, and PostgreSQL stores application data.

## Tech stack

| Layer | Technology | Evidence |
|---|---|---|
| Frontend | React 18, TypeScript, Redux Toolkit, React Router | `source/client/package.json`, `source/client/src/` |
| API | Express, TypeScript, Passport, JWT | `source/server/package.json`, `source/server/server.ts` |
| Database | PostgreSQL with Sequelize; SQLite is used for tests | `source/server/config/config.ts`, `source/server/models/index.ts` |
| Authentication | Email/password flows, OAuth, access/refresh tokens | `source/server/routes/authRoutes.ts`, `source/server/routes/oauthRoutes.ts` |
| Media and email | Cloudinary and Brevo | `source/server/middleware/uploadMedia.ts`, `source/server/config/brevo.ts` |
| Tests | Jest and React Testing Library | `source/server/package.json`, `source/client/package.json` |
| Containers | Docker Compose, Dockerfiles, Caddy | `source/docker-compose.yml`, `source/client/Dockerfile`, `source/server/Dockerfile` |

## Architecture / folder overview

```text
source/
├── docker-compose.yml       # Client, PostgreSQL, and server services
├── package.json             # Root development command
├── client/
│   ├── src/
│   │   ├── pages/           # Route-level screens
│   │   ├── routes/          # React Router configuration
│   │   ├── features/        # Auth, election, timer, and result features
│   │   ├── components/      # Shared UI components
│   │   └── hooks/           # Axios and application hooks
│   └── Caddyfile            # Serves the client and proxies /api in production
└── server/
    ├── server.ts            # Express startup and /api/v1 mounting
    ├── routes/              # Auth, OAuth, election, timer, and token routes
    ├── controllers/         # Request handlers
    ├── middleware/          # Authentication and media upload
    ├── models/              # Sequelize models and associations
    ├── migrations/          # PostgreSQL/Sequelize migrations
    ├── strategies/social/   # Google, Facebook, and GitHub strategies
    └── __tests__/           # Server tests
```

The client proxies API requests to `http://localhost:3001`, or to the server container under Docker Compose. Docker exposes the client on port 3000 and the server on port 3001.

## Prerequisites

| Tool | Version | Source |
|---|---|---|
| Node.js | 26 | `source/server/Dockerfile`, `source/client/Dockerfile.dev` |
| PostgreSQL | 19 | `source/docker-compose.yml` |
| npm | UNVERIFIED | `npm ci` is used in the Dockerfiles |
| Docker | UNVERIFIED | `source/docker-compose.yml` |
| Docker Compose | UNVERIFIED | `source/docker-compose.yml` |

No project-wide Node.js version pin or `engines` field is present, so the Docker image versions are the most specific verified requirements.

## Environment variables

Create `source/server/.env` before starting the server or Docker Compose. The values below are names or safe placeholders, not secret values.

| Variable | Purpose | Required? | Placeholder |
|---|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string in production | Yes in production | `<postgresql-connection-url>` |
| `CLOUDINARY_API_KEY` | Cloudinary upload authentication | Required for uploads | `<cloudinary-api-key>` |
| `CLOUDINARY_API_SECRET` | Cloudinary upload authentication | Required for uploads | `<cloudinary-api-secret>` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary account name | Required for uploads | `<cloudinary-cloud-name>` |
| `ACCESS_TOKEN_SECRET` | Signs access tokens | Yes | `<access-token-secret>` |
| `REFRESH_TOKEN_SECRET` | Signs refresh tokens | Yes | `<refresh-token-secret>` |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | For Google OAuth | `<google-client-id>` |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | For Google OAuth | `<google-client-secret>` |
| `FACEBOOK_APP_ID` | Facebook OAuth application ID | For Facebook OAuth | `<facebook-app-id>` |
| `FACEBOOK_APP_SECRET` | Facebook OAuth application secret | For Facebook OAuth | `<facebook-app-secret>` |
| `GITHUB_CLIENT_ID` | GitHub OAuth client ID | For GitHub OAuth | `<github-client-id>` |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth client secret | For GitHub OAuth | `<github-client-secret>` |
| `BREVO_API_KEY` | Brevo transactional email authentication | For email delivery | `<brevo-api-key>` |
| `BREVO_VERIFIED_SENDER_EMAIL` | Verified sender used for application email | For email delivery | `<verified-sender-email>` |
| `CLIENT_URL` | Browser base URL used in redirects and links | Yes | `http://localhost:3000` |
| `PORT` | Server listening port; defaults to 3001 | No | `3001` |
| `NODE_ENV` | Selects development, test, or production configuration | No; defaults to development | `development` |
| `POSTGRES_USER` | Local Compose PostgreSQL username | Compose-managed | `<compose-postgres-user>` |
| `POSTGRES_PASSWORD` | Local Compose PostgreSQL password | Compose-managed | `<compose-postgres-password>` |
| `POSTGRES_DB` | Local Compose PostgreSQL database name | Compose-managed | `<compose-postgres-database>` |
| `DB_HOST` | Development PostgreSQL host; defaults to `127.0.0.1` | Compose-managed | `postgres` |
| `API_PROXY_TARGET` | Server address the client dev server proxies to; defaults to `http://localhost:3001` | Compose-managed | `http://myserver:3001` |
| `DOCKER_ID` | Docker Hub username used by CI | For Docker image pushes | `<docker-hub-username>` |
| `DOCKER_PASSWORD` | Docker Hub credential used by CI | For Docker image pushes | `<docker-hub-credential>` |
| `NPM_CONFIG_PRODUCTION` | Disables production dependency omission during the Render-style postbuild | Set by `render-postbuild` | `false` |

## Local setup

### Docker Compose

Create `source/server/.env`, stop anything else using ports 3000 and 3001, and run:

```bash
cd source
docker compose up --build
```

The server container waits for PostgreSQL, applies Sequelize migrations, and starts the server. Open `http://localhost:3000`. The API is available at `http://localhost:3001/api/v1`.

Changes in `client/src` show up while the containers run. After changing the server or a `package.json`, run `docker compose up --build` again.

The Compose database is separate from a PostgreSQL installed on your computer. Reach it at `127.0.0.1:5433`. `docker compose down` keeps its data; `docker compose down -v` deletes it.

#### Moving data from PostgreSQL 14

The Compose database used PostgreSQL 14 before. PostgreSQL 19 cannot open its files, so it starts empty in a new volume, `postgres-19-data`. The old `postgres-data` volume is left alone. If you have data in it, copy it over in Bash (Git Bash on Windows), before starting the server for the first time:

```bash
cd source
docker compose up -d --wait postgres
docker run -d --name votingapp-pg14 -v votingapp_postgres-data:/var/lib/postgresql/data postgres:14-alpine
until docker exec votingapp-pg14 pg_isready -h 127.0.0.1 -U postgres; do sleep 1; done
docker exec votingapp-pg14 pg_dump -U postgres votingAppDB | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U postgres votingAppDB
docker rm -f votingapp-pg14
```

`votingapp` is the Compose project name, taken from the folder name; `docker volume ls` shows yours. Keep the old volume until you have checked the copy.

### Manual setup

1. Install and start PostgreSQL 19.
2. Create the development database `votingAppDB` and use the configured development credentials in `source/server/config/config.ts`.
3. Create `source/server/.env` with the required variables above.
4. Install and run the application from the repository root:

```bash
cd source
npm install
npm run dev
```

The root `dev` script starts `source/server` with nodemon, waits until it accepts connections on port 3001, then starts `source/client` with Vite on port 3000.

To apply migrations separately, use the server startup command sequence:

```bash
cd source/server
npm run migrate
npm start
```

## Running tests

Run the server suite:

```bash
cd source/server
npm test
```

Run the client suite once:

```bash
cd source/client
npm test -- --run
```

Check the client's types. `npm run build` does this first and stops if there are errors:

```bash
cd source/client
npm run typecheck
```

The server test environment uses in-memory SQLite; the client suite uses React Testing Library and Vitest. There is no working root test command: the root `test` script exits with an error.

## Deployment notes

### Production with Docker

You need a computer with Docker that is reachable on ports 80 and 443, a domain name pointing to it, and a hosted PostgreSQL database that accepts SSL connections.

1. Copy `source/server/.env.production.example` to `source/server/.env.production` and fill it in.
2. Start the site:

```bash
cd source
docker compose -f docker-compose.prod.yml --env-file server/.env.production up -d --build
```

Caddy serves the client, passes `/api` on to the server, and gets the HTTPS certificate for `CLIENT_URL`. The server is not reachable from outside. It applies the migrations to `DATABASE_URL` each time it starts.

To try it on your own computer, set `CLIENT_URL=https://localhost` and accept the browser's certificate warning. If port 80 is taken, add `HTTP_PORT=8080` to the same file.

### Other notes

`source/.travis.yml` defines a CI pipeline that builds a server image, runs server tests in Docker, builds the client image, logs in to Docker Hub, and pushes both images. It requires `DOCKER_ID` and `DOCKER_PASSWORD`.

The server package also contains `render-postbuild`, which installs and builds the client before a Render-style deployment. Production hosting details and the final live hosting provider are UNVERIFIED.

## Known limitations

- The root `npm test` script is a failing placeholder; use the server and client package scripts separately.
- PostgreSQL development configuration uses fixed local credentials and must be replaced for any non-local environment.
- The Docker Compose `.env` file is required but is not included in the repository.
- OAuth, Cloudinary, and Brevo integrations require external accounts and credentials.
- The project is described in repository context as work in progress and not yet complete; feature completeness beyond the implemented routes and screens is UNVERIFIED.
