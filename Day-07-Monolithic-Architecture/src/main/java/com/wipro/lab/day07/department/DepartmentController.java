package com.wipro.lab.day07.department;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/departments")
public class DepartmentController {
    @GetMapping
    public List<String> list() { return List.of("CSE", "ECE", "IT", "MECH"); }
}
