package com.gadapa.user.security;

public record AuthenticatedUser(Long userId, String email, String name, String role) {}
