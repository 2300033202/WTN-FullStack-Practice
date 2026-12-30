package com.wipro.lab.day09.client;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@SpringBootApplication
@EnableFeignClients
@RestController
@RequestMapping("/students")
public class StudentFeignApp {
    public static void main(String[] args) { SpringApplication.run(StudentFeignApp.class, args); }

    @FeignClient(name = "COURSE-SERVICE")
    interface CourseClient {
        @GetMapping("/courses")
        List<Map<String, Object>> getCourses();
    }

    private final CourseClient courseClient;
    public StudentFeignApp(CourseClient courseClient) { this.courseClient = courseClient; }

    @GetMapping("/courses")
    public List<Map<String, Object>> studentCourses() {
        return courseClient.getCourses();
    }
}
