# Day 10 — Spring Cloud API Gateway

Routes all Student Management traffic through one front door (`http://localhost:8080`):
- `/api/students/**` → `lb://STUDENT-SERVICE`
- `/api/courses/**` → `lb://COURSE-SERVICE`
- `/api/marks/**` → `lb://MARKS-SERVICE`
