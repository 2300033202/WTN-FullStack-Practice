package com.gadapa.auth.dto;

import com.gadapa.auth.entity.Role;

public record UserInfoResponse(
        Long id,
        String name,
        String email,
        String phone,
        Role role,
        boolean active
) {}
