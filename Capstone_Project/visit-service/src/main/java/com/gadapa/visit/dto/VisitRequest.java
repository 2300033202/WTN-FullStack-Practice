package com.gadapa.visit.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record VisitRequest(
        @NotNull(message = "Property ID is required") Long propertyId,
        @NotBlank(message = "Property title is required") String propertyTitle,
        String city,
        String locality,
        @NotBlank(message = "Agent email is required") String agentEmail,
        String agentName,
        @NotNull(message = "Visit date is required")
        @FutureOrPresent(message = "Visit date cannot be in the past")
        LocalDate visitDate,
        @NotBlank(message = "Time slot is required") String timeSlot,
        String notes
) {}
