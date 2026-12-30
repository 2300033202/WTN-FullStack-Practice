package com.wipro.lab.day08.course;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@SpringBootApplication
@RestController
@RequestMapping("/courses")
public class CourseServiceApp {
    public static void main(String[] args) { SpringApplication.run(CourseServiceApp.class, args); }

    @GetMapping
    public List<Map<String, Object>> courses() {
        return List.of(Map.of("id", 101, "title", "Spring Boot Microservices"));
    }
}
