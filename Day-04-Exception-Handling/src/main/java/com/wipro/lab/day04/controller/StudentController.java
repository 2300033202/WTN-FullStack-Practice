package com.wipro.lab.day04.controller;

import com.wipro.lab.day04.exception.DuplicateStudentException;
import com.wipro.lab.day04.exception.InvalidMarksException;
import com.wipro.lab.day04.exception.StudentNotFoundException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@RestController
@RequestMapping("/students")
public class StudentController {

    public record StudentDto(
            @NotBlank(message = "Student name cannot be empty") String studentName,
            @NotBlank @Email(message = "Email must be valid") String email,
            @Min(value = 0, message = "Marks must be between 0 and 100")
            @Max(value = 100, message = "Marks must be between 0 and 100") int marks
    ) {}

    private final Map<Long, StudentDto> store = new ConcurrentHashMap<>();
    private final AtomicLong seq = new AtomicLong(1);

    @PostMapping
    public Map<String, Object> create(@Valid @RequestBody StudentDto dto) {
        if (dto.marks() < 0 || dto.marks() > 100) {
            throw new InvalidMarksException("Marks must be between 0 and 100");
        }
        boolean exists = store.values().stream().anyMatch(s -> s.email().equalsIgnoreCase(dto.email()));
        if (exists) {
            throw new DuplicateStudentException("Student already exists with email: " + dto.email());
        }
        long id = seq.getAndIncrement();
        store.put(id, dto);
        return Map.of("studentId", id, "student", dto);
    }

    @GetMapping("/{id}")
    public StudentDto get(@PathVariable Long id) {
        StudentDto s = store.get(id);
        if (s == null) throw new StudentNotFoundException("Student not found with id: " + id);
        return s;
    }
}
