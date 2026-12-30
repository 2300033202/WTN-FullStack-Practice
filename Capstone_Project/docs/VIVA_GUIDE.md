# Gadapa — Complete Phase-by-Phase Viva Study Guide

## Quick Answer: Is Everything Done?
Yes — **all 5 phases + Final End-to-End Test** are built, verified, and committed inside `Capstone_Project/` (`028ead0` → `5083aea` → `9c0b830` → `452d2e1` → `655229e`).

- **Tech Stack**: Java 21, Spring Boot `4.2.1`, Spring Cloud `2026.0.1`, MySQL `8.0.33` (6 schemas), Apache Kafka `4.4.0` (KRaft mode, `C:\kafka`), Resilience4j, OpenFeign, Spring Security + JWT (`jjwt 0.13.0`) + BCrypt, Swagger (`springdoc-openapi 3.3.1`), JUnit 5 + Mockito, React 18 + Vite + React Router + Axios + Leaflet.
- **Note on port 8080**: Jenkins `2.516.1` occupies `8080` on this PC, so local `.env` sets `GATEWAY_PORT=8088` (default in `.env.example` stays `8080`).

---

## Phase 1 — Core Platform & Gadapa UI (`028ead0`)
**Services & Tech Used**: `eureka-server (8761)`, `api-gateway (8080/8088)`, `auth-service (8081, gadapa_auth)`, `property-service (8083, gadapa_property)`, React + Vite (`5173`), plain CSS (`Yatra One` + `Anek Latin`).

### Data Flow Box
```
React (5173)
  → Vite proxy sends /api/* to API Gateway (8088 local / 8080 default)
  → API Gateway checks JWT signature (for protected routes), strips fake X-User-* headers
  → API Gateway asks Eureka (8761) where AUTH-SERVICE or PROPERTY-SERVICE lives
  → auth-service (8081) checks BCrypt password in gadapa_auth & signs a JWT
  → property-service (8083) verifies the JWT AGAIN itself, checks role/owner, reads/writes gadapa_property
```

### How It Connects
- Gateway routes `/api/auth/**` → `lb://AUTH-SERVICE` and `/api/properties/**` → `lb://PROPERTY-SERVICE`.
- Shared `JWT_SECRET` (from `.env`, never hardcoded) lets every service validate JWTs independently (defense in depth).

### What Was Built & Verified
- Register, Login, BCrypt hashing, JWT signing, 3 demo accounts seeded from `.env` (`CUSTOMER`, `AGENT`, `ADMIN`).
- Property CRUD + 20 seeded homes across Vijayawada (8), Guntur (6), Hyderabad (6) — 18 `AVAILABLE`, 2 `PENDING`.
- Gadapa doorway UI (sentence search, staggered arch cards with turmeric + red-dot doorstep strips, detail page fact circles, ticket rows).
- **Verified**: Public search returned 18 homes (`200`), Vijayawada 2 BHK returned 2 homes, Agent `/my` returned 20, unauthenticated POST blocked (`401`), tampered JWT rejected directly by `property-service` (`403`), browser test passed (register + add `PENDING` listing + visual polish).

---

## Phase 2 — User, Search, Enquiries, Visits, Images & Admin (`5083aea`)
**Services & Tech Used**: Added `user-service (8082, gadapa_user)`, `search-service (8084, stateless OpenFeign + Resilience4j)`, `enquiry-service (8085, gadapa_enquiry)`, `visit-service (8086, gadapa_visit)`, local file storage (`uploads/properties/`).

### Data Flow Box
```
Search:
  React (5173) → Gateway (8088) → search-service (8084)
    → OpenFeign asks Eureka for PROPERTY-SERVICE → property-service (8083) → gadapa_property
    (If property-service is down, Resilience4j returns a friendly fallback message!)

Enquiry / Visit:
  React → Gateway → enquiry-service (8085) → gadapa_enquiry (NEW → CONTACTED → CLOSED)
  React → Gateway → visit-service (8086)   → checks slot conflict → gadapa_visit (REQUESTED → CONFIRMED → COMPLETED/CANCELLED)

Image Upload:
  React (FormData) → Gateway → property-service → saves file in uploads/properties/
    → saves URL path in gadapa_property → served back at /uploads/properties/<uuid>.png
```

### How It Connects
- Gateway routes `/api/users/**`, `/api/search/**`, `/api/enquiries/**`, `/api/visits/**` via Eureka `lb://` names.
- `search-service` calls `PROPERTY-SERVICE` via `@FeignClient(name = "PROPERTY-SERVICE")` wrapped in `CircuitBreakerFactory`.
- `visit-service` exposes `GET /api/visits/property/{id}/booked-slots` so React disables already-booked slots.

### What Was Built & Verified
- Auto-created user profiles (`user-service`), `NEW → CONTACTED → CLOSED` enquiries, `REQUESTED → CONFIRMED → COMPLETED/CANCELLED` visits with reschedule & **double-booking prevention (`HTTP 409`)**, Admin listing approval (`PENDING → AVAILABLE/REJECTED`), local photo upload & serving.
- Pages: `AgentDeskPage` (indigo enquiry path banner + visit tickets + arch views chart), `MyActivityPage`, `ProfilePage`, `AdminDashboardPage`.
- **Verified**: OpenFeign search (`total=2, fallback=False`), all 3 role logins, profile auto-create, enquiry lifecycle, visit `409` double-booking block, local PNG upload served with `HTTP 200`, live browser check passed with zero console errors.

---

## Phase 3 — Apache Kafka (KRaft), Notifications & Circuit Breaker (`9c0b830`)
**Services & Tech Used**: Apache Kafka `4.4.0` KRaft (`C:\kafka`, port `9092`, `-Xmx256m`), `notification-service (8087, gadapa_notification)`, React `NotificationBell.jsx`, Kafka producers in `enquiry-service` & `visit-service`.

### Data Flow Box
```
Customer clicks "Send enquiry" or "Request visit":
  enquiry-service (8085) ─┐   saves to MySQL + publishes JSON string
                          ├──► Apache Kafka (9092, KRaft)
  visit-service   (8086) ─┘     topics: "enquiry-created" | "visit-booked"
                                        │
                                        ▼ (async consumer, group: gadapa-notification-group)
                            notification-service (8087)
                                        │ saves into gadapa_notification
                                        ▼
                       React Bell Icon (polls unread count every 8s)
```

### How It Connects
- Gateway routes `/api/notifications/**` → `lb://NOTIFICATION-SERVICE`.
- Producers serialize clean JSON strings (`StringSerializer`), avoiding cross-service class mismatch errors; consumer parses with `ObjectMapper` (`StringDeserializer`).
- Only two Kafka topics exist: `enquiry-created` and `visit-booked` (no SMS/email/calls).

### What Was Built & Verified
- Installed & formatted Kafka `4.4.0` KRaft in `C:\kafka`; created `start-kafka.ps1`, `stop-kafka.ps1`, `start-phase3.ps1`.
- Live polling bell icon with kumkum unread count, topic badges, mark-read / mark-all-read dropdown.
- **Verified**: Customer enquiry + visit → Agent unread count jumped to **`2`** within 3s → both persisted in MySQL → mark-all-read reset unread to **`0`**.
- **Circuit Breaker Verified Live**: Stopped `property-service`, hit `/api/search` 4 times → all returned friendly fallback JSON, `/actuator/circuitbreakers` reported **`state: "OPEN"`**, `failureRate: "60.0%"`, `notPermittedCalls: 1`. Restarted `property-service` and confirmed recovery (`HTTP 200`).

---

## Phase 4 — Tests, Swagger, SQL, Postman & Docs (`452d2e1`)
**Tools Used**: JUnit 5, Mockito, `springdoc-openapi 3.3.1`, Postman v2.1, Mermaid, MySQL SQL scripts.

### Data Flow Box
```
Unit tests (Mockito) test business rules WITHOUT starting MySQL or Kafka (~2s per service).
Swagger inspects Spring controllers automatically to build interactive API docs at /swagger-ui.
Postman hits the live API Gateway (8088 locally / 8080 default) and auto-saves {{token}} on Login.
```

### What Was Built & Verified
- **JUnit 5 + Mockito (`18/18 PASSED`, 0 failures, 0 errors)**:
  - `AuthServiceTest` (`5/5`), `PropertyServiceTest` (`5/5`), `EnquiryControllerTest` (`3/3`), `VisitControllerTest` (`3/3`), `NotificationConsumerTest` (`2/2`).
- **Swagger / OpenAPI**: Verified **`HTTP 200`** on both `/v3/api-docs` and `/swagger-ui/index.html` across all 7 services (`8081`–`8087`).
- **Artifacts**: `sql/init-schemas.sql`, `sql/sample-queries.sql`, `docs/Gadapa-Postman-Collection.json`, `docs/ARCHITECTURE.md`, `README.md`.

---

## Phase 5 — All 11 Extra Features & Final E2E Test (`655229e`)
**Services & Tech Used**: Extended `property-service` (`PropertyReport`, `/insights`, `/similar`, `/report`, `/admin/reports`), `api-gateway` public routes, `leaflet` + OpenStreetMap, `localStorage` helpers (`storage.js`).

### Data Flow Box
```
React Property Detail
  ├─► GET /api/properties/{id}/insights  → price/sq.ft vs locality/city avg + rule-based Trust Score (0-100) + report count
  ├─► GET /api/properties/{id}/similar   → 3 closest AVAILABLE homes (same listingType, closest BHK/city/locality)
  ├─► POST /api/properties/{id}/report   → saves report in gadapa_property & drops Trust Score by 15 per report
  ├─► LeafletMap                         → renders OpenStreetMap tiles using lat/lng from MySQL
  └─► EmiCalculator / Wishlist / Compare → instant client-side math & localStorage (no extra backend load)
```

### All 11 Features Built & Verified
1. Advanced filters (city, locality, price, BHK, type, furnishing, amenities, sale/rent), sorting & pagination.
2. Wishlist (`♡`/`♥` + `/saved`).
3. Compare up to 3 properties (`/compare`).
4. Interactive EMI Calculator (`SALE` listings).
5. Price/sq.ft vs locality/city average from real MySQL data.
6. `✓ Verified` badge for Admin-approved (`AVAILABLE`) listings.
7. Rule-based Listing Trust Score ring (`0–100`, no AI) with bullet reasons.
8. Similar homes (3) & recently viewed homes.
9. Leaflet + OpenStreetMap interactive pin map.
10. Report a fake listing (drops Trust Score + shows in Admin `Reports` tab).
11. Enhanced Agent Dashboard (`Views`, `Open Enquiries`, `Upcoming Visits` summary circles + arch views chart + enquiry path banner + ticket rows).

### Final End-to-End Test (**PASSED**)
1. Customer searched `2 BHK` in `Vijayawada` via `search-service` → OpenFeign → Resilience4j (`total=2, fallback=False`).
2. Opened **Sunlit 2 BHK near Benz Circle** (`Verified=True`, `₹5,913/sq.ft`, Trust Score `85/100`, `3` similar homes).
3. Sent Enquiry `#4` & booked Visit `#4` (`2027-01-04 5:30 pm`).
4. Kafka delivered both `enquiry-created` & `visit-booked` → Agent bell count reached **`2`**.
5. Agent confirmed Visit `#4` (`REQUESTED → CONFIRMED`).
6. Report test lowered Trust Score **`85 → 70`** (temporary report row deleted afterward).

---

## Port & Schema Cheat Sheet
| Service | Port | MySQL Schema |
| :--- | :--- | :--- |
| `eureka-server` | `8761` | — |
| `api-gateway` | `8080` default (`8088` local) | — |
| `auth-service` | `8081` | `gadapa_auth` |
| `user-service` | `8082` | `gadapa_user` |
| `property-service` | `8083` | `gadapa_property` |
| `search-service` | `8084` | stateless |
| `enquiry-service` | `8085` | `gadapa_enquiry` |
| `visit-service` | `8086` | `gadapa_visit` |
| `notification-service` | `8087` | `gadapa_notification` |
| Apache Kafka (KRaft) | `9092` | `C:\kafka\kraft-logs` |
| React + Vite | `5173` | — |
