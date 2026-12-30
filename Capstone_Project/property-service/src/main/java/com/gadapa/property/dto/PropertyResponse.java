package com.gadapa.property.dto;

import com.gadapa.property.entity.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

public record PropertyResponse(
        Long id,
        String title,
        String description,
        ListingType listingType,
        PropertyType propertyType,
        PropertyStatus status,
        BigDecimal price,
        int bhk,
        int bathrooms,
        int areaSqft,
        String floorNumber,
        Integer totalFloors,
        String facing,
        FurnishingStatus furnishing,
        String city,
        String locality,
        String address,
        String pincode,
        Double latitude,
        Double longitude,
        boolean parking,
        boolean lift,
        List<String> amenities,
        List<String> imageUrls,
        Long agentId,
        String agentName,
        String agentEmail,
        long viewsCount,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static PropertyResponse from(Property p) {
        return new PropertyResponse(
                p.getId(),
                p.getTitle(),
                p.getDescription(),
                p.getListingType(),
                p.getPropertyType(),
                p.getStatus(),
                p.getPrice(),
                p.getBhk(),
                p.getBathrooms(),
                p.getAreaSqft(),
                p.getFloorNumber(),
                p.getTotalFloors(),
                p.getFacing(),
                p.getFurnishing(),
                p.getCity(),
                p.getLocality(),
                p.getAddress(),
                p.getPincode(),
                p.getLatitude(),
                p.getLongitude(),
                p.isParking(),
                p.isLift(),
                splitCsv(p.getAmenities()),
                splitCsv(p.getImageUrls()),
                p.getAgentId(),
                p.getAgentName(),
                p.getAgentEmail(),
                p.getViewsCount(),
                p.getCreatedAt(),
                p.getUpdatedAt()
        );
    }

    private static List<String> splitCsv(String raw) {
        if (raw == null || raw.isBlank()) {
            return List.of();
        }
        return Arrays.stream(raw.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }
}
