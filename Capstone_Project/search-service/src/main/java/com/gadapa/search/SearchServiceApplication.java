package com.gadapa.search;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

/**
 * Stateless Search Service.
 * Calls property-service via OpenFeign and protects the call with a Resilience4j circuit breaker.
 */
@SpringBootApplication
@EnableFeignClients
public class SearchServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(SearchServiceApplication.class, args);
    }
}
