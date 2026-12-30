package com.gadapa.auth.dto;

public record AuthResponse(
        String token,
        String tokenType,
        long expiresInMs,
        UserInfoResponse user
) {}
