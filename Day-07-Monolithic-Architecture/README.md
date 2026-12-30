# Day 07 — Monolithic Architecture vs Microservices

All 4 modules (`student`, `course`, `marks`, `department`) run inside one single Spring Boot JAR and share one database.

```mermaid
flowchart TD
    Client --> Mono["Single Monolith JAR\n(Student + Course + Marks + Department)"]
    Mono --> DB[("Single Shared DB")]
```

| Aspect | Monolith | Microservices |
| :--- | :--- | :--- |
| Deployment | 1 JAR for everything | Separate JAR per service |
| Database | 1 shared database | 1 schema per service |
| Fault isolation | 1 crash stops all modules | Failure stays isolated |
| Scaling | Must scale entire app | Scale only busy services |
