package com.gadapa.user.dto;

import jakarta.validation.constraints.Size;

public record ProfileUpdateRequest(
        @Size(min = 2, max = 100) String name,
        @Size(max = 20) String phone,
        @Size(max = 80) String city,
        @Size(max = 120) String agencyName,
        @Size(max = 500) String bio
) {}
