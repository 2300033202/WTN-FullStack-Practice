package com.gadapa.search.controller;

import com.gadapa.search.client.PropertyClient;
import com.gadapa.search.dto.SearchResultResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/search")
@Tag(name = "Search", description = "Search properties via OpenFeign with Resilience4j circuit breaker fallback")
public class SearchController {

    private static final Logger log = LoggerFactory.getLogger(SearchController.class);

    private final PropertyClient propertyClient;
    private final CircuitBreakerFactory<?, ?> circuitBreakerFactory;

    public SearchController(PropertyClient propertyClient, CircuitBreakerFactory<?, ?> circuitBreakerFactory) {
        this.propertyClient = propertyClient;
        this.circuitBreakerFactory = circuitBreakerFactory;
    }

    @GetMapping
    @Operation(summary = "Search and filter available homes using OpenFeign + Resilience4j")
    public ResponseEntity<SearchResultResponse> search(
            @RequestParam(required = false) String listingType,
            @RequestParam(required = false) String propertyType,
            @RequestParam(required = false) Integer bhk,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String locality,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String furnishing,
            @RequestParam(required = false) Boolean parking,
            @RequestParam(required = false) Boolean lift) {

        SearchResultResponse result = circuitBreakerFactory.create("propertySearch").run(
                () -> {
                    List<Map<String, Object>> items = propertyClient.searchProperties(
                            listingType, propertyType, bhk, city, locality, minPrice, maxPrice, furnishing, parking, lift);
                    return new SearchResultResponse(items, items.size(), false, null);
                },
                throwable -> {
                    log.warn("Circuit breaker fallback triggered for propertySearch: {}", throwable.getMessage());
                    return new SearchResultResponse(
                            List.of(),
                            0,
                            true,
                            "Property search is temporarily unavailable. Please try again in a moment."
                    );
                }
        );

        return ResponseEntity.ok(result);
    }

    @GetMapping("/cities")
    @Operation(summary = "Get available cities and localities via OpenFeign + Resilience4j")
    public ResponseEntity<Map<String, List<String>>> cities() {
        Map<String, List<String>> result = circuitBreakerFactory.create("propertySearch").run(
                propertyClient::getCities,
                throwable -> {
                    log.warn("Fallback for /api/search/cities: {}", throwable.getMessage());
                    return Map.of(
                            "Vijayawada", List.of("Benz Circle", "Patamata", "Moghalrajpuram"),
                            "Guntur", List.of("Brodipet", "Lakshmipuram"),
                            "Hyderabad", List.of("Kondapur", "Gachibowli", "Madhapur")
                    );
                }
        );
        return ResponseEntity.ok(result);
    }
}
