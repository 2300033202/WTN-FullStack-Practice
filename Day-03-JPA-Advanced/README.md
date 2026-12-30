# Day 03 — Spring Data JPA Advanced Operations

Implements:
1. Pagination & Sorting (`PageRequest`, `Sort` by `studentName` / `marks`)
2. Entity relationships:
   - `Student` ↔ `Address` (`@OneToOne`)
   - `Department` ↔ `Students` (`@OneToMany` / `@ManyToOne`)
   - `Students` ↔ `Courses` (`@ManyToMany`)
3. Custom JPQL query (`@Query("SELECT s FROM Student s WHERE s.marks >= :minMarks ...")`)
