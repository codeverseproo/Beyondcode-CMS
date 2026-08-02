# Payload CMS for Blog

Headless CMS backend for the blog platform.

## Features

- PostgreSQL database with full-text search
- Rich text editor (Lexical)
- Media uploads with image optimization
- Draft/published workflow
- Multi-language support (i18n)
- Role-based access control
- GraphQL & REST APIs
- Content versioning
- SEO metadata

## Prerequisites

- Node.js 20+
- PostgreSQL 15+
- Docker (optional)

## Quick Start

### Option 1: Using Docker

```bash
# Start PostgreSQL and Payload
docker-compose up -d

# CMS will be available at http://localhost:3001
```

### Option 2: Local Development

1. Install dependencies:
```bash
npm install
```

2. Set up PostgreSQL (or use Docker):
```bash
docker run -d \
  --name postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=payload \
  -p 5432:5432 \
  postgres:16-alpine
```

3. Configure environment:
```bash
cp .env.example .env
# Edit .env with your settings
```

4. Generate secret:
```bash
openssl rand -base64 32
# Copy this to PAYLOAD_SECRET in .env
```

5. Start development:
```bash
npm run dev
```

## API Endpoints

- REST API: `http://localhost:3001/api`
- GraphQL: `http://localhost:3001/api/graphql`
- Admin Panel: `http://localhost:3001/admin`

## Collections

- **Posts** - Blog posts with rich content
- **Authors** - Author profiles
- **Categories** - Taxonomy for posts
- **Media** - Images and files
- **Users** - Admin users with roles

## Default Login

After first setup, create a user via the admin panel at `/admin`.

## Deployment

### Scalingo

```bash
# Create app
scalingo create payload-cms

# Add PostgreSQL
scalingo addons-add postgresql:postgresql-starter-512

# Set environment variables
scalingo env-set PAYLOAD_SECRET=<generated-key>
scalingo env-set PAYLOAD_PUBLIC_SERVER_URL=https://your-app.osc-fr1.scalingo.io
scalingo env-set PAYLOAD_PUBLIC_FRONTEND_URL=https://your-frontend.vercel.app

# Deploy
git push scalingo main
```

## License

MIT
