package com.gadapa.visit.dto;

import com.gadapa.visit.entity.VisitStatus;
import jakarta.validation.constraints.NotNull;

public record VisitStatusRequest(@NotNull VisitStatus status) {}
