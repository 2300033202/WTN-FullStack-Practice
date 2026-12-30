package com.wipro.lab.day06.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@RestController
@RequestMapping("/students")
@Tag(name = "Student API", description = "CRUD APIs documented with OpenAPI 3 / Swagger UI")
public class StudentSwaggerController {

    public record StudentItem(Long id, String name, String department, int marks) {}

    private final Map<Long, StudentItem> store = new ConcurrentHashMap<>();
    private final AtomicLong seq = new AtomicLong(1);

    @GetMapping
    @Operation(summary = "List all students")
    public Collection<StudentItem> list() { return store.values(); }

    @GetMapping("/{id}")
    @Operation(summary = "Get a student by ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Student found"),
        @ApiResponse(responseCode = "404", description = "Student not found")
    })
    public ResponseEntity<StudentItem> get(@Parameter(description = "Student ID") @PathVariable Long id) {
        StudentItem s = store.get(id);
        return s != null ? ResponseEntity.ok(s) : ResponseEntity.notFound().build();
    }

    @PostMapping
    @Operation(summary = "Register a new student")
    public StudentItem create(@RequestBody StudentItem req) {
        long id = seq.getAndIncrement();
        StudentItem item = new StudentItem(id, req.name(), req.department(), req.marks());
        store.put(id, item);
        return item;
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update student details")
    public ResponseEntity<StudentItem> update(@PathVariable Long id, @RequestBody StudentItem req) {
        if (!store.containsKey(id)) return ResponseEntity.notFound().build();
        StudentItem updated = new StudentItem(id, req.name(), req.department(), req.marks());
        store.put(id, updated);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a student")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return store.remove(id) != null ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
