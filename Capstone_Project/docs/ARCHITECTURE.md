# Gadapa Architecture Diagram

## 1. High-Level Microservices Architecture

```mermaid
flowchart TD
    UI["React + Vite Frontend (5173)\nGadapa Design System"] --> GW["API Gateway (8080 default / 8088 local)\nCORS + Routing + JWT Check"]
    GW -.-> EU["Eureka Server (8761)\nService Discovery"]

    GW --> AUTH["auth-service (8081)\nBCrypt + JWT Sign/Validate"]
    GW --> USER["user-service (8082)\nProfiles"]
    GW --> PROP["property-service (8083)\nCRUD + Status + Local Images"]
    GW --> SEARCH["search-service (8084)\nOpenFeign + Resilience4j"]
    GW --> ENQ["enquiry-service (8085)\nNEW -> CONTACTED -> CLOSED"]
    GW --> VISIT["visit-service (8086)\nNo Double Booking + Reschedule"]
    GW --> NOTIF["notification-service (8087)\nKafka Consumer"]

    SEARCH -->|"OpenFeign + Circuit Breaker"| PROP

    ENQ -->|"topic: enquiry-created"| K["Apache Kafka (9092)\nKRaft Single Broker"]
    VISIT -->|"topic: visit-booked"| K
    K --> NOTIF

    AUTH --> DB1[("MySQL: gadapa_auth")]
    USER --> DB2[("MySQL: gadapa_user")]
    PROP --> DB3[("MySQL: gadapa_property")]
    ENQ --> DB4[("MySQL: gadapa_enquiry")]
    VISIT --> DB5[("MySQL: gadapa_visit")]
    NOTIF --> DB6[("MySQL: gadapa_notification")]
    PROP --> FS[("Local Folder:\nuploads/properties/")]
```

## 2. Final End-to-End Flow (Viva Sequence Diagram)

```mermaid
sequenceDiagram
    actor C as Customer (React)
    participant GW as API Gateway
    participant S as search-service
    participant P as property-service
    participant E as enquiry-service
    participant V as visit-service
    participant K as Kafka (KRaft)
    participant N as notification-service
    actor A as Agent (React)

    C->>GW: Search 2 BHK in Vijayawada
    GW->>S: GET /api/search?city=Vijayawada&bhk=2
    S->>P: OpenFeign GET /api/properties (Resilience4j)
    P-->>C: Matching homes (arch doorways)

    C->>GW: Send Enquiry + Request Visit
    GW->>E: POST /api/enquiries (JWT checked twice)
    E-->>K: publish enquiry-created
    GW->>V: POST /api/visits (slot conflict check)
    V-->>K: publish visit-booked
    K-->>N: consume both events
    N->>N: Save to gadapa_notification

    A->>GW: Bell polls /api/notifications/my/unread-count
    GW->>N: Returns count 2
    A->>GW: Confirm visit (PATCH /api/visits/{id}/status)
    GW->>V: Status REQUESTED -> CONFIRMED
```

## 3. Security (Defense in Depth)
1. **API Gateway** strips spoofed `X-User-*` headers and verifies JWT signature & expiry on protected routes.
2. **Every microservice** also has its own `JwtAuthenticationFilter` validating the `Authorization: Bearer <token>` signature directly using `JWT_SECRET` from environment variables.
3. **Passwords** are hashed with `BCryptPasswordEncoder` inside `auth-service`.
4. **Role-based access (`@PreAuthorize`)**: `CUSTOMER`, `AGENT`, `ADMIN`.
