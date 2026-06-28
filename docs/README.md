# Public Asset Passport

Public Asset Passport is an enterprise government asset management platform with Spring Boot APIs, PostgreSQL/PostGIS persistence, MinIO document storage, Redis infrastructure, FastAPI AI services, and a React 19 operational frontend.

## Run

```bash
docker compose up --build
```

Frontend: http://localhost:3000  
Backend OpenAPI: http://localhost:8080/swagger-ui.html  
AI OpenAPI: http://localhost:8000/docs  
MinIO Console: http://localhost:9001

Default seeded users use password `Password123!`.

## Modules

- Authentication with JWT, refresh tokens, Spring Security, and RBAC.
- Asset registration, QR generation, asset passport records, GIS map, and PostGIS proximity query.
- Inspection, complaint, maintenance scheduling, budget tracking, contractor performance, documents, notifications-ready audit events, and citizen portal.
- Executive and analytics dashboards using live PostgreSQL aggregation queries.
- AI service endpoints for computer vision, health score, predictive maintenance, complaint priority, budget forecasting, fraud detection, contractor risk, recommendations, voice intent, digital twin, climate risk, utility coordination, drone processing, and satellite monitoring.

## API Versioning

All backend endpoints are exposed under `/api/v1`. The AI service exposes `/v1` endpoints.

## Security

The backend uses stateless JWT authentication, BCrypt password hashing, method-level RBAC, input validation, secure upload type and size checks, JPA parameterized queries, CORS policy, audit logging, and secure response headers at the frontend gateway.
