package com.wipro.lab.day03.controller;

import com.wipro.lab.day03.entity.Student;
import com.wipro.lab.day03.repository.StudentRepository;
import org.springframework.data.domain.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/students")
public class StudentController {
    private final StudentRepository repo;
    public StudentController(StudentRepository repo) { this.repo = repo; }

    @GetMapping
    public Page<Student> page(@RequestParam(defaultValue = "0") int page,
                              @RequestParam(defaultValue = "5") int size,
                              @RequestParam(defaultValue = "studentName") String sortBy) {
        return repo.findAll(PageRequest.of(page, size, Sort.by(sortBy)));
    }

    @GetMapping("/department/{name}")
    public Page<Student> byDept(@PathVariable String name, Pageable pageable) {
        return repo.findByDepartment_Name(name, pageable);
    }

    @GetMapping("/top/{minMarks}")
    public List<Student> top(@PathVariable int minMarks) {
        return repo.findTopPerformers(minMarks);
    }
}
