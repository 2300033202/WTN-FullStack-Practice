# Gadapa — Real Estate Property Management System

**Gadapa** (Telugu for *doorstep*) is a Wipro TalentNext Java Full Stack Capstone built with Spring Boot microservices, Spring Cloud, Apache Kafka (KRaft), MySQL, Resilience4j, and React (Vite).

## Tech Stack
- **Java 21**, **Spring Boot 4.2.1**, **Spring Cloud 2026.0.1** (*Paddington*)
- **Service Discovery**: Netflix Eureka (`8761`)
- **API Gateway**: Spring Cloud Gateway (`8080` default; `8088` locally if Jenkins uses `8080`)
- **Inter-service & Fault Tolerance**: OpenFeign + Resilience4j Circuit Breaker
- **Security**: Spring Security, JWT (`jjwt 0.13.0`), BCrypt, role-based access (`CUSTOMER`, `AGENT`, `ADMIN`)
- **Database**: MySQL 8 (one schema per service — database-per-service pattern)
- **Messaging**: Apache Kafka `4.4.0` (single-node **KRaft** mode in `C:\kafka`, **2 topics only**: `enquiry-created`, `visit-booked`)
- **Docs & Testing**: Swagger (`springdoc-openapi 3.3.1`), JUnit 5, Mockito
- **Frontend**: React 18 + Vite + React Router + Axios (plain CSS with custom variables, zero Bootstrap/MUI)

## Microservices & Ports

| Service | Port | MySQL Schema | Swagger UI |
| :--- | :--- | :--- | :--- |
| `eureka-server` | `8761` | — | Dashboard: `http://localhost:8761` |
| `api-gateway` | `8080` (`.env`: `8088`) | — | Single entry point |
| `auth-service` | `8081` | `gadapa_auth` | `http://localhost:8081/swagger-ui/index.html` |
| `user-service` | `8082` | `gadapa_user` | `http://localhost:8082/swagger-ui/index.html` |
| `property-service` | `8083` | `gadapa_property` | `http://localhost:8083/swagger-ui/index.html` |
| `search-service` | `8084` | stateless | `http://localhost:8084/swagger-ui/index.html` |
| `enquiry-service` | `8085` | `gadapa_enquiry` | `http://localhost:8085/swagger-ui/index.html` |
| `visit-service` | `8086` | `gadapa_visit` | `http://localhost:8086/swagger-ui/index.html` |
| `notification-service` | `8087` | `gadapa_notification` | `http://localhost:8087/swagger-ui/index.html` |
| React (`Gadapa`) | `5173` | — | `http://localhost:5173` |

## Setup & Run (Windows, low RAM `-Xmx256m`)

1. **Copy environment template** (never commit `.env`!):
   ```powershell
   Copy-Item .env.example .env
   ```
   Fill in `DB_PASSWORD`, a 32+ char `JWT_SECRET`, and demo account passwords inside `.env`.
2. **Create MySQL schemas**:
   Run [sql/init-schemas.sql](sql/init-schemas.sql) in MySQL Workbench or CLI.
3. **Build & run unit tests**:
   ```powershell
   mvn clean package
   ```
4. **Start Kafka + all 9 microservices**:
   ```powershell
   .\scripts\start-phase3.ps1
   ```
   *(Stop everything cleanly with `.\scripts\stop-all.ps1` and `.\scripts\stop-kafka.ps1`.)*
5. **Start React frontend**:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

> **Port 8080 Tip**: If Jenkins or another Windows service uses port `8080`, set `GATEWAY_PORT=8088` in `.env`. Vite automatically reads `GATEWAY_PORT` from `../.env`.

## Demo Accounts
Emails are seeded automatically on startup (passwords are read from your local `.env`, never hardcoded):
- **Customer**: `sita.customer@gadapa.local` (`DEMO_CUSTOMER_PASSWORD`)
- **Agent / Owner**: `ravi.agent@gadapa.local` (`DEMO_AGENT_PASSWORD`)
- **Admin**: `admin@gadapa.local` (`DEMO_ADMIN_PASSWORD`)

20 sample properties are seeded across **Vijayawada (8)**, **Guntur (6)**, and **Hyderabad (6)** (18 `AVAILABLE` + 2 `PENDING` for Admin approval demo).

## Documentation & Testing Artifacts
- [Architecture Diagram](docs/ARCHITECTURE.md)
- [Postman Collection](docs/Gadapa-Postman-Collection.json)
- [SQL Init & Viva Queries](sql/sample-queries.sql)
- **Unit Tests**: `mvn test` (JUnit 5 + Mockito across `auth`, `property`, `enquiry`, `visit`, and `notification` services)

## Gadapa UI Design System
- Colors: Indigo `#1F2A5C`, Kumkum Red `#A81F3D`, Turmeric `#F2B21B`, Leaf Green `#22604A`, Background `#F2F6F3`, Text `#171A2B`
- Fonts: **Yatra One** (display headings) + **Anek Latin** (body text)
- Signature motifs: arch-shaped property doorways with turmeric + red-dot (*pasupu-kumkuma*) doorstep strip, sentence search, circular fact badges, trust-score ring, enquiry path banner, ticket-shaped visits, and arch-shaped dashboard bars.
