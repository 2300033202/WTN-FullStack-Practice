package com.wipro.lab.day08.student;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@SpringBootApplication
@RestController
@RequestMapping("/students")
public class StudentServiceApp {
    public static void main(String[] args) { SpringApplication.run(StudentServiceApp.class, args); }

    @GetMapping
    public List<Map<String, Object>> students() {
        return List.of(Map.of("id", 1, "name", "Aarav", "dept", "CSE"));
    }
}
