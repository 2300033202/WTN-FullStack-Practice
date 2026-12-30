package com.gadapa.search.dto;

import java.util.List;
import java.util.Map;

public record SearchResultResponse(
        List<Map<String, Object>> items,
        int total,
        boolean fallback,
        String message
) {}
