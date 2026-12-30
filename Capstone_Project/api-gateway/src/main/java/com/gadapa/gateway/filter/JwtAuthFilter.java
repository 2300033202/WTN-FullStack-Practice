package com.gadapa.gateway.filter;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.regex.Pattern;

/**
 * Checks JWT tokens at the API Gateway before forwarding requests to downstream services.
 * Public browse routes (login, register, viewing properties) pass through cleanly.
 * Spoofed X-User-* headers from clients are always removed.
 */
@Component
public class JwtAuthFilter implements GlobalFilter, Ordered {

    private static final Logger log = LoggerFactory.getLogger(JwtAuthFilter.class);
    private static final Pattern PUBLIC_PROPERTY_DETAIL = Pattern.compile("^/api/properties/\\d+(/insights|/similar)?$");
    private static final Pattern PUBLIC_BOOKED_SLOTS = Pattern.compile("^/api/visits/property/\\d+/booked-slots$");

    private final SecretKey secretKey;

    public JwtAuthFilter(@Value("${jwt.secret}") String jwtSecret) {
        if (jwtSecret == null || jwtSecret.length() < 32) {
            throw new IllegalStateException("JWT_SECRET environment variable must be at least 32 characters long.");
        }
        this.secretKey = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest originalRequest = exchange.getRequest();

        // Always strip client-supplied identity headers to prevent spoofing
        ServerHttpRequest sanitized = originalRequest.mutate()
                .headers(headers -> {
                    headers.remove("X-User-Id");
                    headers.remove("X-User-Email");
                    headers.remove("X-User-Role");
                    headers.remove("X-User-Name");
                })
                .build();

        String path = sanitized.getURI().getPath();
        HttpMethod method = sanitized.getMethod();

        if (HttpMethod.OPTIONS.equals(method) || isPublicEndpoint(path, method)) {
            return chain.filter(exchange.mutate().request(sanitized).build());
        }

        String authHeader = sanitized.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            log.warn("Missing Bearer token for {} {}", method, path);
            return unauthorized(exchange.getResponse(), "Please log in to access this resource.");
        }

        String token = authHeader.substring(7).trim();
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(secretKey)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();

            String email = claims.getSubject();
            Object userId = claims.get("userId");
            Object role = claims.get("role");
            Object name = claims.get("name");

            ServerHttpRequest mutated = sanitized.mutate()
                    .header("X-User-Id", userId != null ? String.valueOf(userId) : "")
                    .header("X-User-Email", email != null ? email : "")
                    .header("X-User-Role", role != null ? String.valueOf(role) : "")
                    .header("X-User-Name", name != null ? String.valueOf(name) : "")
                    .build();

            return chain.filter(exchange.mutate().request(mutated).build());
        } catch (JwtException | IllegalArgumentException ex) {
            log.warn("Invalid JWT for {} {}: {}", method, path, ex.getMessage());
            return unauthorized(exchange.getResponse(), "Your session is invalid or expired. Please log in again.");
        }
    }

    private boolean isPublicEndpoint(String path, HttpMethod method) {
        if (path.startsWith("/api/auth/") || path.startsWith("/actuator/") || path.startsWith("/uploads/")) {
            return true;
        }
        if (HttpMethod.GET.equals(method)) {
            return "/api/properties".equals(path)
                    || PUBLIC_PROPERTY_DETAIL.matcher(path).matches()
                    || "/api/properties/meta/cities".equals(path)
                    || path.startsWith("/api/search")
                    || PUBLIC_BOOKED_SLOTS.matcher(path).matches()
                    || path.startsWith("/v3/api-docs")
                    || path.startsWith("/swagger-ui");
        }
        return false;
    }

    private Mono<Void> unauthorized(ServerHttpResponse response, String message) {
        response.setStatusCode(HttpStatus.UNAUTHORIZED);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
        String body = String.format("{\"status\":401,\"error\":\"Unauthorized\",\"message\":\"%s\"}", message);
        DataBuffer buffer = response.bufferFactory().wrap(body.getBytes(StandardCharsets.UTF_8));
        return response.writeWith(Mono.just(buffer));
    }

    @Override
    public int getOrder() {
        return -1;
    }
}
