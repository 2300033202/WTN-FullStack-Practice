package com.gadapa.property.dto;

import com.gadapa.property.entity.FurnishingStatus;
import com.gadapa.property.entity.ListingType;
import com.gadapa.property.entity.PropertyType;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record PropertyRequest(
        @NotBlank(message = "Title is required")
        @Size(min = 4, max = 160, message = "Title must be between 4 and 160 characters")
        String title,

        @Size(max = 2000, message = "Description is too long")
        String description,

        @NotNull(message = "Listing type is required (SALE or RENT)")
        ListingType listingType,

        @NotNull(message = "Property type is required")
        PropertyType propertyType,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "1000.0", message = "Price must be at least 1000")
        BigDecimal price,

        @Min(value = 1, message = "BHK must be at least 1")
        @Max(value = 10, message = "BHK cannot exceed 10")
        int bhk,

        @Min(value = 1, message = "Bathrooms must be at least 1")
        @Max(value = 10, message = "Bathrooms cannot exceed 10")
        int bathrooms,

        @Min(value = 150, message = "Area must be at least 150 sq.ft")
        int areaSqft,

        @Size(max = 20)
        String floorNumber,

        Integer totalFloors,

        @Size(max = 20)
        String facing,

        @NotNull(message = "Furnishing status is required")
        FurnishingStatus furnishing,

        @NotBlank(message = "City is required")
        @Size(max = 80)
        String city,

        @NotBlank(message = "Locality is required")
        @Size(max = 100)
        String locality,

        @Size(max = 255)
        String address,

        @Size(max = 12)
        String pincode,

        Double latitude,
        Double longitude,
        boolean parking,
        boolean lift,

        @Size(max = 500)
        String amenities
) {}
