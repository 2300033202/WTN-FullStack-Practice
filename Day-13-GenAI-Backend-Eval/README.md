# Day 13 — GenAI & Backend Evaluation + Backend Mini-Project

## Exercise 1: GenAI Sample REST API Test Cases
- `GET /students` → Expect `200 OK` and JSON array of students.
- `POST /students` (valid body) → Expect `201 Created` with generated `studentId`.
- `POST /students` (blank name or marks `120`) → Expect `400 Bad Request` from `@RestControllerAdvice`.
- `GET /students/999` → Expect `404 Not Found` (`StudentNotFoundException`).

## Exercise 2: Explaining a Spring Boot Exception
- **Error**: `NoSuchElementException` / `EntityNotFoundException` on `GET /students/{id}`.
- **Cause**: Calling `.get()` on an empty `Optional` from `JpaRepository.findById(id)`.
- **Fix**: Use `.orElseThrow(() -> new StudentNotFoundException("..."))` and handle it globally in `@RestControllerAdvice`.

## Exercise 3: Verified Sample SQL Queries
```sql
SELECT department, COUNT(*) AS students, ROUND(AVG(marks), 1) AS avg_marks
FROM studentdb.students
GROUP BY department
ORDER BY avg_marks DESC;
```

## Exercise 4: Service Code Review Improvements
1. Use constructor injection (`private final`) instead of field `@Autowired`.
2. Add `@Transactional(readOnly = true)` on read-only queries.
3. Map JPA entities to DTO records instead of exposing database entities directly.

## Exercise 5: Backend Mini-Project Summary
All Student Management microservices (Registration, Course, Marks), Eureka (`Day-09`), Gateway (`Day-10`), Resilience4j (`Day-11`), Kafka (`Day-12`), MySQL (`Day-02`/`03`), Swagger (`Day-06`), and JUnit+Mockito (`Day-05`) are built across Days 01–12 and demonstrated full-scale inside `Capstone_Project/`.
