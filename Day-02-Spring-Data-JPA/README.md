# Day 02 — Spring Data JPA & MySQL (`studentdb`)

Connects Spring Boot to MySQL `studentdb` using `JpaRepository` (`save`, `findAll`, `findById`, `deleteById`) plus derived finder methods:
- `findByDepartment`
- `findByStudentName`
- `findByMarksGreaterThan`

Set `$env:DB_PASSWORD="your_mysql_password"` and run `mvn spring-boot:run`.
