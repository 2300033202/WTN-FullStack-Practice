package com.wipro.lab.day07.marks;

import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/marks")
public class MarksController {
    @GetMapping
    public List<Map<String, Object>> list() {
        return List.of(Map.of("studentId", 1, "courseCode", "CS101", "score", 91));
    }
}
