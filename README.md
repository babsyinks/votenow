# VoteNow Voting App

VoteNow Voting App is a React and Express voting application for managing organizations, elections, contestants, votes, timers, authentication, and results. The client runs in a browser, the server exposes API routes under `/api/v1`, and PostgreSQL stores application data.

## Tech stack

| Layer | Technology | Evidence |
|---|---|---|
| Frontend | React 19, TypeScript, Redux Toolkit, React Router | `source/client/package.json`, `source/client/src/` |
| API | Express, TypeScript, Passport, JWT | `source/server/package.json`, `source/server/server.ts` |
| Database | PostgreSQL with Sequelize; SQLite is used for tests | `source/server/config/config.ts`, `source/server/models/index.ts` |
| Authentication | Email/password flows, OAuth, access/refresh tokens | `source/server/routes/authRoutes.ts`, `source/server/routes/oauthRoutes.ts` |
| Media and email | Cloudinary and Brevo | `source/server/middleware/uploadMedia.ts`, `source/server/config/brevo.ts` |
| Tests | Jest and React Testing Library | `source/server/package.json`, `source/client/package.json` |
| Containers | Docker Compose, Dockerfiles, Caddy | `source/docker-compose.yml`, `source/client/Dockerfile`, `source/server/Dockerfile` |
| Website hosting | Cloudflare Worker, or Caddy | `source/client/wrangler.jsonc`, `source/client/worker/index.ts`, `source/client/Caddyfile` |

## Architecture / folder overview

```text
source/
├── docker-compose.yml       # Client, PostgreSQL, and server services
├── package.json             # Root development command
├── client/
│   ├── src/
│   │   ├── root.tsx         # The HTML document around every page
│   │   ├── routes.ts        # Which address shows which page
│   │   ├── pages/           # Route-level screens
│   │   ├── routes/          # sitemap.xml and robots.txt
│   │   ├── features/        # Auth, election, timer, and result features
│   │   ├── components/      # Shared UI components
│   │   └── hooks/           # Axios and application hooks
│   ├── react-router.config.ts # Which pages are built as HTML
│   ├── worker/              # Serves the client and proxies /api on Cloudflare
│   └── Caddyfile            # Does the same on your own server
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

### Public pages and search engines

The homepage and Help are built as HTML files, so search engines and link previews can read them without running JavaScript. All other pages run in the browser and start from one shared file, `__spa-fallback.html`. They have a `noindex` tag, which keeps them out of search results.

To add a public page, such as pricing:

1. Create the page in `source/client/src/pages`. Export a `meta` that calls `getPageMeta` with its title, description and path, as `Help.tsx` does.
2. Add its route to the public pages at the top of `source/client/src/routes.ts`.
3. Add its path to `source/client/src/util/publicPages.ts`. This builds it as HTML and lists it in the sitemap.
4. Add it to `source/client/src/__tests__/prerender.test.tsx`, which checks that it renders without a browser.

Public pages can't read `window` or `localStorage` while they render, because there is no browser during the build. Read them in an effect, and use CSS media queries for different screen sizes. Font Awesome icons don't work on them either; use Lucide icons.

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
| `VOTER_KEY_SECRET` | Protects the Voter Keys in the database. Changing it makes every key that was sent stop working | For elections with Voter IDs and Keys | `<long-random-value>` |
| `MESSAGE_REPORT_SECRET` | Proves that delivery reports come from the email or SMS provider | For delivery reports | `<long-random-value>` |
| `BULKSMSNIGERIA_API_TOKEN` | BulkSMSNigeria authentication | For SMS | `<bulksmsnigeria-api-token>` |
| `BULKSMSNIGERIA_SENDER_ID` | Approved sender name, at most 11 letters or numbers | For SMS | `<sender-name>` |
| `BULKSMSNIGERIA_BASE_URL` | BulkSMSNigeria address. The sandbox sends nothing and is free | No; defaults to the live address | `https://www.bulksmsnigeria.com/api/sandbox/v2` |
| `CLIENT_URL` | Browser base URL used in redirects and links | Yes | `http://localhost:3000` |
| `VITE_SITE_URL` | The site's address in search and preview tags and the sitemap. Read when the client is built | For production builds; `docker-compose.prod.yml` sets it from `CLIENT_URL` | `https://vote.example.com` |
| `API_ORIGIN` | Server address that the Cloudflare Worker passes `/api` on to. Set in Cloudflare | With Cloudflare | `https://<server-address>` |
| `PROXY_SECRET` | Proves to the server that a request came through the Worker. Same value in Cloudflare and on the server | With Cloudflare | `<long-random-value>` |
| `PORT` | Server listening port; defaults to 3001 | No | `3001` |
| `NODE_ENV` | Selects development, test, or production configuration | No; defaults to development | `development` |
| `POSTGRES_USER` | Local Compose PostgreSQL username | Compose-managed | `<compose-postgres-user>` |
| `POSTGRES_PASSWORD` | Local Compose PostgreSQL password | Compose-managed | `<compose-postgres-password>` |
| `POSTGRES_DB` | Local Compose PostgreSQL database name | Compose-managed | `<compose-postgres-database>` |
| `DB_HOST` | Development PostgreSQL host; defaults to `127.0.0.1` | Compose-managed | `postgres` |
| `DB_PORT` | Development PostgreSQL port; defaults to 5432 | Only to reach the Compose database from outside Docker | `5433` |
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

This runs the client and server on your computer and only the database in Docker.

1. Create `source/server/.env` with the required variables above and `DB_PORT=5433`.
2. Start Docker. On Windows with WSL, wait until Docker Desktop has connected to your Linux distribution. Until then, `docker` "could not be found".
3. Install the packages and create the tables. Run the migrations again whenever new ones are added:

```bash
cd source
npm install
npm install --prefix client
npm install --prefix server
docker compose up -d --wait postgres
cd server && npm run migrate
```

4. Run the application from the repository root:

```bash
cd source
npm run dev
```

The root `dev` script starts the Compose database, then `source/server` with nodemon, waits until it accepts connections on port 3001, then starts `source/client` with Vite on port 3000.

Ctrl+C stops the client and server. The database keeps running until `docker compose stop`. If the Compose client and server are running, stop them first, because they use the same ports: `docker compose stop client myserver`.

To use a PostgreSQL 19 installed on your computer instead, create the database `votingAppDB` with the development credentials in `source/server/config/config.ts`, leave out `DB_PORT`, and run `npm run dev --ignore-scripts`, which skips starting the Compose database.

To try the production build of the client, stop the dev client and run it in Cloudflare's local runtime. It uses the server on port 3001:

```bash
cd source/client
npm run build
npm run preview
```

To apply migrations separately, use the server startup command sequence:

```bash
cd source/server
npm run migrate
npm start
```

## Voting setup options

Each election uses one of two ways for voters to sign in. Its manager picks one in the election's **Voters** step, under "How voters sign in". New elections start with email accounts.

| | Email-based | Voter IDs and Keys |
|---|---|---|
| Name in the app | Email account | Voter ID and Key |
| What voters need | An account with their email address | The two codes they are sent. No account |
| Best for | Voters who all have a working email address | Voters without email, or who won't create an account |
| Voter list | Email addresses | Names with a phone number, an email address or both |
| If the list is empty | Anyone with an account can vote | Nobody can vote |
| How voters hear about it | The manager shares the election's voting link | The app sends each voter a personal link and their codes |
| When voters come back | They see whom they voted for | They see that they voted, but not for whom |
| Settings needed | `BREVO_*` for sign-up codes, or a social sign-in provider | `VOTER_KEY_SECRET`, and `BREVO_*` or `BULKSMSNIGERIA_*` to send keys |

Both options allow one vote per position, and use the same ballot and results page. The results are for the same people as the ballot: those on the voter list, the election's managers and admins. Managers and admins need no Voter ID and Key to see them. The choice is locked once voting opens or anyone has voted. Each option keeps its own voter list, so switching doesn't copy voters over.

### Email-based

**Manager**

1. In the Voters step, keep "Email account".
2. Add voters by email address, or import an Excel (.xlsx) or CSV file with a column titled "Email". The responses to a Google Form work too, downloaded as CSV.
3. Copy or share the election's voting link. The app doesn't email the people on the list.

**Voter**

1. Opens the voting link and signs in. New voters sign up with a code sent to their email address, which works for 10 minutes, or use Google, Facebook or GitHub.
2. Votes. The account's email address must be on the voter list, if there is one. Anyone else is sent to a page that says they are not authorized, without seeing the contestants or, later, the results. The election's managers and admins can open the voting page to check it, but not vote unless they are on the list.

An election without a voter list is open to everyone with an account. Removing the last person from a list opens it to everyone again, so the app refuses that while voting is open.

### Voter IDs and Keys

**Manager**

1. In the Voters step, choose "Voter ID and Key".
2. Add voters by hand, or import an Excel (.xlsx) or CSV file with columns titled "Name", "Phone" and "Email". Numbers outside Nigeria need a country code, such as +44. The app lists every row it skips, and why.
3. Select **Send keys**, then email, SMS or both. The list shows which messages were sent, delivered or failed.
4. If a voter loses their key, send a new one. The old key stops working.

**Voter**

1. Opens their personal link, which fills in both codes, or opens the election's voting link and types them.
2. Votes, then selects **Finish** so that the next person can use the same device.

**Who sees the codes**

- **Managers don't.** The app makes each key when it sends it and stores only a hash. A lost key can't be looked up, only replaced.
- **WhatsApp and the Excel download are exceptions.** They show the codes to the manager, so they are off until a VoteNow admin turns them on for an election, in its settings on the admin Elections page. Email and SMS are on by default.

**SMS credits:** each text takes one credit from the organization. An admin adds credits on the admin Organizations page.

#### Server setup

Set `VOTER_KEY_SECRET` to a long random value first, for example from `openssl rand -hex 32`. Managers can't choose this option without it.

Keys are sent one voter at a time by the server process itself, so run only one server. If it restarts, it carries on with the voters who were still waiting.

#### Texts

Texts go through BulkSMSNigeria's corporate route, which also reaches numbers on Do Not Disturb. Open an account, register a sender name and request that route before the first election, because approval can take days. `server/config/smsProvider.ts` is the only file that knows about the provider.

#### Delivery reports

Reports show managers which messages arrived. The provider must be able to reach `CLIENT_URL`, so they don't work on `localhost`. Set `MESSAGE_REPORT_SECRET`, then:

- **Brevo:** add a webhook for transactional email with the address `<CLIENT_URL>/api/v1/message-reports/email`. Choose token authentication with `MESSAGE_REPORT_SECRET` as the token, and the events delivered, soft bounce, hard bounce, blocked, invalid email and error.
- **BulkSMSNigeria:** nothing to set up. The app gives it the address with every text.

## Contestants' profiles and manifestos

Besides a manifesto, a contestant can have a profile, for example with their education and work. Both are optional. Managers and admins write both where they add contestants, with headings, lists, bold, italic, underlined and colored text.

People read them before, during and after voting:

| Who | Where |
|---|---|
| Everyone with an account | **View Contestants Profiles** and **View Contestants Manifestos** on the dashboard, once they have an election. They list their elections, with a search by name. |
| Voters, with an account or a Voter ID and Key | The same two buttons on the countdown page before voting opens, and **Read Manifesto** and **View Profile** next to each contestant on the voting page. All of them open a new tab, so the countdown or the ballot stays open. |

An election's contestants are at `/<short link>/contestants` with their profiles, and at `/<short link>/manifestos` with their manifestos. The same people can open them as the ballot.

The text is stored as HTML. The server only keeps the formatting that the editor offers, whatever is sent to it.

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

### Free prototype hosting

The website runs on a Cloudflare Worker, the server on Northflank and the database on Neon. All three have free plans. Visitors only see the website's address, and the Worker passes `/api` on to the server.

**Before you start**

- Northflank asks for a payment card. Turn on international online payments with your bank, and add the card first to see if it is accepted.
- Use your own domain from the start if you have one. Elections store their full voting link, so links made on a `workers.dev` address keep pointing there.
- In Cloudflare, open **Workers & Pages** and note your `workers.dev` subdomain. Without your own domain, the site's address is `https://votenow.<subdomain>.workers.dev`.
- Make one long random value for `PROXY_SECRET`, for example with `openssl rand -hex 32`.

**1. Database, on Neon**

Create a PostgreSQL project in Frankfurt. Copy the direct connection string, not the pooled one.

**2. Server, on Northflank**

1. Create a project in Frankfurt, close to the database, because most requests query it.
2. Add a service that builds from this repository, with the Dockerfile `/server/Dockerfile` and the build context `/server`.
3. Use one instance. Voter keys are sent by the server process itself, and two would send some twice.
4. Make port 3001 public over HTTP.
5. Add the variables from `source/server/.env.production.example`, plus `NODE_ENV=production` and `PORT=3001`. `CLIENT_URL` is the site's address and `DATABASE_URL` is Neon's connection string.
6. Note the address that Northflank gives the service. The server applies the migrations each time it starts.

**3. Website, on Cloudflare**

1. Create a Worker from this repository and name it `votenow`, as in `source/client/wrangler.jsonc`.
2. Set the root directory to `client`, the build command to `npm run build` and the deploy command to `npx wrangler deploy`.
3. Add the build variable `VITE_SITE_URL` with the site's address.
4. After the first deployment, add two variables to the Worker itself: `API_ORIGIN` with Northflank's address, and `PROXY_SECRET` as a secret.
5. If you have a domain, add it to the Worker as a custom domain.

**4. Other services**

- At Google, Facebook and GitHub, allow the callback address `<CLIENT_URL>/api/v1/oauth/<google, facebook or github>/callback`.
- In Brevo, change the webhook to the new address. See "Delivery reports".

**5. Check it**

- Sign in with a password, and note how long it takes. Northflank's free plan has little processing power.
- Sign in with a social account, send a voter key by email and look for its delivery report.
- Submit `<CLIENT_URL>/sitemap.xml` in Google Search Console, and send yourself the homepage's link on WhatsApp to see the preview.

**Limits**

- Northflank's free plan isn't meant for production. Move to a paid plan or a VPS before a customer's real election.
- Neon's free database sleeps after five minutes without use, so the next request is slower.
- Don't deploy the server while voter keys are being sent. The old and new server can run at the same time for a moment, and send some keys twice.

To move the server later, run the same Docker image elsewhere and change `API_ORIGIN`. To move everything to one VPS, follow the next section.

### Production with Docker

You need a computer with Docker that is reachable on ports 80 and 443, a domain name pointing to it, and a hosted PostgreSQL database that accepts SSL connections.

1. Copy `source/server/.env.production.example` to `source/server/.env.production` and fill it in.
2. Start the site:

```bash
cd source
docker compose -f docker-compose.prod.yml --env-file server/.env.production up -d --build
```

Caddy serves the client, passes `/api` on to the server, and gets the HTTPS certificate for `CLIENT_URL`. The server is not reachable from outside. It applies the migrations to `DATABASE_URL` each time it starts. The client is built with `CLIENT_URL` in its search and preview tags, so run the same command again after changing it.

To try it on your own computer, set `CLIENT_URL=https://localhost` and accept the browser's certificate warning. If port 80 is taken, add `HTTP_PORT=8080` to the same file.

### Other notes

`source/.travis.yml` defines a CI pipeline that builds a server image, runs server tests in Docker, builds the client image, logs in to Docker Hub, and pushes both images. It requires `DOCKER_ID` and `DOCKER_PASSWORD`.

The server package also contains `render-postbuild`, which installs and builds the client before a Render-style deployment. The steps under "Free prototype hosting" have not been tried on live accounts yet.

## Known limitations

- The root `npm test` script is a failing placeholder; use the server and client package scripts separately.
- PostgreSQL development configuration uses fixed local credentials and must be replaced for any non-local environment.
- The Docker Compose `.env` file is required but is not included in the repository.
- OAuth, Cloudinary, and Brevo integrations require external accounts and credentials.
- The project is described in repository context as work in progress and not yet complete; feature completeness beyond the implemented routes and screens is UNVERIFIED.
