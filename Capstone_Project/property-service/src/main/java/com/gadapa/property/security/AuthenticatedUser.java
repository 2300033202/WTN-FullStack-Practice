package com.gadapa.property.security;

/**
 * Represents the authenticated user extracted from a verified JWT token.
 */
public record AuthenticatedUser(
        Long userId,
        String email,
        String name,
        String role
) {
    public boolean isAdmin() {
        return "ADMIN".equalsIgnoreCase(role);
    }
}
