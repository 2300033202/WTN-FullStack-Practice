package com.gadapa.property.dto;

import java.util.List;

public record PropertyInsightsResponse(
        Long propertyId,
        boolean verified,
        long pricePerSqft,
        long localityAvgPricePerSqft,
        long cityAvgPricePerSqft,
        String comparisonScope,
        int trustScore,
        List<String> trustReasons,
        boolean possibleDuplicate,
        long reportCount
) {}
