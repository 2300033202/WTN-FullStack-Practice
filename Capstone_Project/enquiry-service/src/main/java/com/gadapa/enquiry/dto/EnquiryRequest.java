package com.gadapa.enquiry.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record EnquiryRequest(
        @NotNull(message = "Property ID is required") Long propertyId,
        @NotBlank(message = "Property title is required") String propertyTitle,
        String city,
        String locality,
        @NotBlank(message = "Agent email is required") String agentEmail,
        String agentName,
        @Size(max = 20) String customerPhone,
        @NotBlank(message = "Please write a short message")
        @Size(min = 5, max = 1000, message = "Message must be between 5 and 1000 characters")
        String message
) {}
