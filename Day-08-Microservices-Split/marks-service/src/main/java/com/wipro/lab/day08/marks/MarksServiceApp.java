package com.wipro.lab.day08.marks;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@SpringBootApplication
@RestController
@RequestMapping("/marks")
public class MarksServiceApp {
    public static void main(String[] args) { SpringApplication.run(MarksServiceApp.class, args); }

    @GetMapping
    public List<Map<String, Object>> marks() {
        return List.of(Map.of("studentId", 1, "courseId", 101, "score", 92));
    }
}
