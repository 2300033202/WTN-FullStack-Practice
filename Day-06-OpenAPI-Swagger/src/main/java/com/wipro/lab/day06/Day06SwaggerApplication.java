package com.wipro.lab.day06;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@OpenAPIDefinition(info = @Info(title = "Student Management OpenAPI", version = "1.0", description = "Day 06 Springdoc Swagger Lab"))
public class Day06SwaggerApplication {
    public static void main(String[] args) {
        SpringApplication.run(Day06SwaggerApplication.class, args);
    }
}
