This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Database**: PostgreSQL (via Supabase)
- **ORM**: Drizzle ORM
- **Styling**: Tailwind CSS
- **Container**: Docker & Docker Compose

## Getting Started

### Prerequisites

- Node.js 20+
- Docker & Docker Compose (for containerized development)

### Environment Setup

This project uses different environment files for different stages:

- **`.env`** or **`.env.development`** - Local development (Docker PostgreSQL)
- **`.env.production`** - Production deployment (Supabase)
- **`.env.test`** - Testing/CI (Docker PostgreSQL)

#### Setup for Local Development:

```bash
# Copy the development environment template
cp .env.example .env
```

The `.env` file will use Docker PostgreSQL by default:
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres
```

#### Setup for Production:

```bash
# Copy the production environment template
cp .env.production.example .env.production
```

Then update `.env.production` with your Supabase credentials:
```
NEXT_PUBLIC_SUPABASE_URL=https://[YOUR-PROJECT-ID].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[YOUR-ANON-KEY]
DATABASE_URL=postgresql://postgres.[PROJECT-ID]:[PASSWORD]@...
```

### Local Development (with Docker)

1. Clone the repository and install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
```

3. Start the development environment with Docker:
```bash
# Start PostgreSQL and development server
docker compose --profile dev up

# Or start in detached mode
docker compose --profile dev up -d
```

The app will be available at [http://localhost:3001](http://localhost:3001)

4. Run database migrations:
```bash
npm run db:push
```

### Local Development (without Docker / with Supabase)

1. Install dependencies:
```bash
npm install
```

2. Set up your `.env` with your Supabase database URL:
```bash
cp .env.production.example .env
```

Edit `.env` with your Supabase credentials.

3. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Production Build with Docker

Build and run the production container:

```bash
# Build and start all services (PostgreSQL + App)
docker compose up --build

# Or run in detached mode
docker compose up -d
```

The production app will be available at [http://localhost:3000](http://localhost:3000)

## Database Commands

```bash
# Generate migration files
npm run db:generate

# Push schema changes to database
npm run db:push

# Run migrations
npm run db:migrate

# Open Drizzle Studio (database GUI)
npm run db:studio
```

## Docker Services

The `docker-compose.yml` provides two app configurations:

- **app**: Production build (port 3000)
- **app-dev**: Development with hot reload (port 3001, requires `--profile dev`)

### Useful Docker Commands

```bash
# View logs
docker compose logs -f

# Stop all services
docker compose down

# Remove volumes (reset database)
docker compose down -v

# Rebuild containers
docker compose up --build
```

## CI/CD

GitHub Actions workflow runs on push/PR to main/develop branches:
- **Lint**: ESLint checks
- **Build**: Next.js build verification
- **Docker**: Docker image build test
- **Integration**: Full integration test with PostgreSQL

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
