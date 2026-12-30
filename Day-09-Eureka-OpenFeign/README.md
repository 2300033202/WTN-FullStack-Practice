# Day 09 — Netflix Eureka Discovery + OpenFeign

1. `eureka-server` runs on port `8761`.
2. `student-client` registers with Eureka and calls `COURSE-SERVICE` declaratively using `@FeignClient(name = "COURSE-SERVICE")` + Spring Cloud LoadBalancer.
