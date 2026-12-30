package com.wipro.lab.day05.controller;

import com.wipro.lab.day05.service.StudentRepo.StudentRecord;
import com.wipro.lab.day05.service.StudentService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/students")
public class StudentController {
    private final StudentService service;
    public StudentController(StudentService service) { this.service = service; }

    @GetMapping("/{id}")
    public StudentRecord get(@PathVariable Long id) { return service.getById(id); }

    @PostMapping
    public StudentRecord create(@RequestBody StudentRecord s) { return service.create(s); }
}
