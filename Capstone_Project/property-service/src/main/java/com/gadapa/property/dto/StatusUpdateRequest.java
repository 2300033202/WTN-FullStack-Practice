package com.gadapa.property.dto;

import com.gadapa.property.entity.PropertyStatus;
import jakarta.validation.constraints.NotNull;

public record StatusUpdateRequest(
        @NotNull(message = "Status is required")
        PropertyStatus status
) {}
