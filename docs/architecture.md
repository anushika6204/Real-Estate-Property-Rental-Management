# PropertySphere architecture

## Service boundaries

- Express owns properties, units, listings, inquiries, visits, applications, leases, rent, deposits, payments, and maintenance records.
- PostgreSQL is the system of record for all business entities.
- FastAPI owns derived analytics and geospatial calculations. It does not become an authoritative copy of listing data.
- Next.js owns presentation and browser-side UX; every mutation is enforced again by the API.
- Redis is available for caching, idempotency locks, and BullMQ jobs. The local demo does not persist Redis state.

## Request flow

Browser -> Next.js -> Express REST API -> PostgreSQL  
Browser/Express -> FastAPI -> computed response

## Concurrency

Duplicate applications are prevented by a PostgreSQL partial unique index. Lease activation is guarded by an exclusion constraint on active unit date ranges. Mutations use server-side validation and transactions should wrap application approval plus lease creation in production.

## Security

JWT access tokens expire in 15 minutes. Roles and resource ownership are checked in API middleware. CORS is allowlisted, Helmet is enabled, request bodies are size-limited, and errors avoid internal stack traces.
