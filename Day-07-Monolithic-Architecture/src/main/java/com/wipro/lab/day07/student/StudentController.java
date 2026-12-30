package com.wipro.lab.day07.student;

import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/students")
public class StudentController {
    @GetMapping
    public List<Map<String, Object>> list() {
        return List.of(Map.of("id", 1, "name", "Aarav", "department", "CSE"));
    }
}
