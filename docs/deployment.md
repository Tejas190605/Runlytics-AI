# Deployment guide

Deploy the web application to Vercel and the API/worker to Render. Use managed PostgreSQL (Neon), Redis (Upstash), and S3-compatible object storage. Configure secrets only in deployment platforms, set exact CORS origins, run Alembic migration as a release step, and enable Sentry before accepting traffic. GitHub Actions must pass format, lint, types, tests, and build before deployment.
