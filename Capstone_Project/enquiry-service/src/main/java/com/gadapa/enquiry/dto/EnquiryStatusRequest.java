package com.gadapa.enquiry.dto;

import com.gadapa.enquiry.entity.EnquiryStatus;
import jakarta.validation.constraints.NotNull;

public record EnquiryStatusRequest(@NotNull EnquiryStatus status) {}
