package com.gadapa.search.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * Declarative HTTP client calling PROPERTY-SERVICE discovered through Eureka.
 */
@FeignClient(name = "PROPERTY-SERVICE")
public interface PropertyClient {

    @GetMapping("/api/properties")
    List<Map<String, Object>> searchProperties(
            @RequestParam(required = false) String listingType,
            @RequestParam(required = false) String propertyType,
            @RequestParam(required = false) Integer bhk,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String locality,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String furnishing,
            @RequestParam(required = false) Boolean parking,
            @RequestParam(required = false) Boolean lift
    );

    @GetMapping("/api/properties/meta/cities")
    Map<String, List<String>> getCities();
}
