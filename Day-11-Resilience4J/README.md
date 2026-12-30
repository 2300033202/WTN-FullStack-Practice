# Day 11 — Circuit Breaker using Resilience4J

Demonstrates the 3 circuit breaker states (`CLOSED` → `OPEN` → `HALF_OPEN`) when `course-service` (`8082`) is stopped.
Check live state at `http://localhost:8097/actuator/circuitbreakers`.
