# CargoFlow Backend

Spring Boot 4.2, Java 17, Maven, PostgreSQL and Flyway foundation. This is a
single-module modular monolith; domain code should be grouped by feature and
separated into API, service, and persistence layers.

## Run locally

1. Copy `.env.example` to `.env` and replace the example `DB_PASSWORD` with a
   strong local-only value. Never commit `.env`.
2. From this directory, start PostgreSQL and the backend in the background:

   ```powershell
   docker compose up -d --build
   ```

3. Confirm both services are healthy/running:

   ```powershell
   docker compose ps
   curl.exe --fail http://localhost:3000/actuator/health
   ```

4. Stop services with `docker compose down`. To remove the local database too,
   use `docker compose down -v`.
5. Run tests with `.\mvnw.cmd test`. Tests use the H2 `test` profile.

Database credentials are required environment variables: there is no empty or
hard-coded password fallback. The database is published on localhost port 5432
for local development.

## Render Deployment

Deploy `backend/` as a single Docker Web Service. Render builds the image from
the Dockerfile in this directory; to build it locally:

```powershell
docker build -t cargo-flow-backend .
```

### Render Environment Variables

Configure these environment variables in Render:

| Variable | Açıklama | Örnek |
| --- | --- | --- |
| `DATABASE_URL` | Render PostgreSQL internal URL | `postgres://user:pass@host:5432/db` |
| `DB_HOST` | Veritabanı hostname (Render'dan) | `dpg-xxxx-a.oregon-postgres.render.com` |
| `DB_PORT` | Veritabanı portu | `5432` |
| `DB_NAME` | Veritabanı adı | `cargo_flow` |
| `DB_USERNAME` | Veritabanı kullanıcı adı | `cargo_flow_user` |
| `DB_PASSWORD` | Veritabanı şifresi | `gizli_sifre` |
| `SPRING_PROFILES_ACTIVE` | Spring profili | `prod` |
| `PORT` | Server portu (Render otomatik atar) | `8080` |

The container converts Render's PostgreSQL URL to JDBC format when needed;
the username and password are read separately from `DB_USERNAME` and
`DB_PASSWORD`. When `DATABASE_URL` is not set, the production profile builds
the JDBC URL from `DB_HOST`, `DB_PORT`, and `DB_NAME`.
`PORT` controls the Spring Boot listener; it defaults to 3000 for local Compose.
Configure the Render health check path as `/actuator/health`. Verify it with:

```powershell
curl.exe --fail http://localhost:8080/actuator/health
```

## Frontend operation contract

The frontend currently targets `http://localhost:3000/api` and expects
successful responses in the shape `{ "success": true, "data": ... }`.

| Method | Path | Frontend shape |
| --- | --- | --- |
| GET | `/api/operations` | `ApiOperation[]` |
| GET | `/api/operations/{id}` | `ApiOperationDetail` |
| POST | `/api/operations` | Create from `UpdateOperationPayload` |
| PUT | `/api/operations/{id}` | Update from `UpdateOperationPayload` |
| DELETE | `/api/operations/{id}` | Success response |
| GET | `/api/customers` | Customer lookup list |
| GET | `/api/vehicles` | Vehicle lookup list |
| GET | `/api/drivers` | Driver lookup list |
| GET | `/api/subcontractors` | Subcontractor lookup list |
| GET | `/api/locations` | Location lookup list |

Operation detail responses must include the IDs needed to edit an operation,
plus `passengers` and `extraServicesDetails`. List responses use the
`ApiOperation` fields. The frontend payload and response types in
`src/features/operations/api/operationQueries.ts` are the source contract.

The error envelope is `{ "success": false, "error": { "code": "...", "message": "...", "details": {} } }`.
The foundation currently applies it to validation and explicit bad-request
errors. Customer not-found and data-conflict errors use the same envelope.

## V1 master data and customer API

V1 creates `customers`, `subcontractors`, `drivers`, `vehicles`, and
`locations`, with UUID primary keys and application-managed `created_at` and
`updated_at` timestamps. Each table supports soft archival through
`archived_at`; active customer codes, vehicle plates, and normalized location
codes have unique indexes. V1 creates no foreign keys.

Only customers have an API in this stage. The other four tables currently have
JPA entities and repositories only. Customer success responses use the
existing `{ "success": true, "data": ... }` envelope:

```powershell
curl.exe --fail http://localhost:3000/api/customers
curl.exe --fail "http://localhost:3000/api/customers/<customer-uuid>"
curl.exe --fail -X POST http://localhost:3000/api/customers `
  -H "Content-Type: application/json" `
  -d '{"name":"Example Customer","code":"CUST-001","phone":"+90 212 555 0100"}'
curl.exe --fail -X PUT "http://localhost:3000/api/customers/<customer-uuid>" `
  -H "Content-Type: application/json" `
  -d '{"name":"Updated Customer","code":"CUST-001"}'
curl.exe --fail -X DELETE "http://localhost:3000/api/customers/<customer-uuid>"
```

DELETE sets `archived_at`; archived customers are omitted from list and
get-by-ID queries. Customer `code` is optional and unique among active,
non-null codes. `tax_number` is not unique. Location code uniqueness is based
on `lower(btrim(code))`; vehicle plate uniqueness is exact-value among active
rows.

## Demo-mode compatibility

The frontend was not changed. Its existing persisted demo store and fallback
remain available until the API endpoints are implemented and return valid data.
The backend exposes Actuator health and the V1 customer API. The remaining
operation and lookup routes are not implemented, so the frontend's existing
demo fallback remains available.
