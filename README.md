# PropertySphere

PropertySphere is an assessment-oriented property, rental lifecycle, and facility management platform.

## Services

- `apps/web`: Next.js App Router frontend
- `apps/api`: Express REST API with JWT authentication and RBAC
- `services/analytics`: FastAPI analytics and geospatial search
- PostgreSQL: authoritative relational business data
- Redis: cache/job/dependency placeholder for local Compose

## Quick start

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Run individual services:

```powershell
npm run dev --workspace apps/api
npm run dev --workspace apps/web
cd services/analytics
python -m pip install -e ".[test]"
python -m uvicorn app:app --reload --port 8000
```

Full container stack:

```powershell
docker compose up --build
```

UI: http://localhost:3000  
API: http://localhost:4000  
Analytics/OpenAPI: http://localhost:8000/docs

## Tests

```powershell
npm run test --workspace apps/api
cd services/analytics
pytest
```

## Database

Apply `infra/postgres/001_initial.sql` to PostgreSQL with a migration tool or `psql`. The lease table uses a PostgreSQL exclusion constraint plus application-state checks to prevent overlapping active leases.

## API authentication

POST `/api/v1/auth/login` with an email and role. Use the returned bearer token for mutations. Demo roles are `owner`, `broker`, `prospective_tenant`, `active_tenant`, `facility_manager`, and `administrator`.

## Assessment evidence

Automated tests cover API validation, authorization, duplicate applications, lease prerequisites, analytics calculations, geospatial filtering, and invalid periods. Dockerfiles and Compose cover UI, API, analytics, PostgreSQL, Redis, and health checks. The GitHub Actions workflow runs tests and builds containers.

Known limitation: the Express API uses an explicit in-memory store for local demo reliability. PostgreSQL schema is provided as the production migration; connect a repository implementation and run migrations before real deployment. The integration section uses sandbox placeholders and must not create binding signatures or real payments.
