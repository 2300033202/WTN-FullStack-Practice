package com.wipro.lab.day07.course;

import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/courses")
public class CourseController {
    @GetMapping
    public List<Map<String, String>> list() {
        return List.of(Map.of("code", "CS101", "title", "Java Full Stack"), Map.of("code", "CS102", "title", "Spring Microservices"));
    }
}
