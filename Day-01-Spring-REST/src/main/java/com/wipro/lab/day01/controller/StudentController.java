package com.wipro.lab.day01.controller;

import com.wipro.lab.day01.model.Student;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@RestController
@RequestMapping("/students")
@CrossOrigin(origins = "*")
public class StudentController {

    private final Map<Long, Student> store = new ConcurrentHashMap<>();
    private final AtomicLong seq = new AtomicLong(1);

    public StudentController() {
        save(new Student(null, "Aarav Reddy", "CSE", "aarav@klu.edu", 88));
        save(new Student(null, "Divya Sharma", "ECE", "divya@klu.edu", 92));
    }

    @GetMapping
    public List<Student> getAll() {
        return new ArrayList<>(store.values());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Student> getById(@PathVariable Long id) {
        Student s = store.get(id);
        return s != null ? ResponseEntity.ok(s) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Student> create(@RequestBody Student student) {
        return ResponseEntity.status(HttpStatus.CREATED).body(save(student));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Student> update(@PathVariable Long id, @RequestBody Student updated) {
        if (!store.containsKey(id)) return ResponseEntity.notFound().build();
        updated.setStudentId(id);
        store.put(id, updated);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return store.remove(id) != null ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    private Student save(Student s) {
        long id = seq.getAndIncrement();
        s.setStudentId(id);
        store.put(id, s);
        return s;
    }
}
