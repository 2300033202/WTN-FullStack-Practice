package com.wipro.lab.day11;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@SpringBootApplication
@RestController
@RequestMapping("/students")
public class Day11ResilienceApp {
    public static void main(String[] args) { SpringApplication.run(Day11ResilienceApp.class, args); }

    private final CircuitBreakerFactory<?, ?> cbFactory;
    private final RestTemplate rest = new RestTemplate();

    public Day11ResilienceApp(CircuitBreakerFactory<?, ?> cbFactory) {
        this.cbFactory = cbFactory;
    }

    @GetMapping("/courses-with-fallback")
    public Map<String, Object> getCourses() {
        return cbFactory.create("courseService").run(
                () -> Map.of("status", "OK", "courses", rest.getForObject("http://localhost:8082/courses", Object.class)),
                ex -> Map.of("status", "FALLBACK", "message", "Course Service is temporarily unavailable. Circuit Breaker active!")
        );
    }
}
