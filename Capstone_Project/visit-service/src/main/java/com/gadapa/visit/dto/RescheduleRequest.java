package com.gadapa.visit.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record RescheduleRequest(
        @NotNull @FutureOrPresent(message = "New date cannot be in the past") LocalDate visitDate,
        @NotBlank(message = "New time slot is required") String timeSlot,
        String notes
) {}
