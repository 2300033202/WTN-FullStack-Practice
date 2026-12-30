package com.gadapa.property.controller;

import com.gadapa.property.dto.PropertyInsightsResponse;
import com.gadapa.property.dto.PropertyRequest;
import com.gadapa.property.dto.PropertyResponse;
import com.gadapa.property.dto.ReportRequest;
import com.gadapa.property.dto.StatusUpdateRequest;
import com.gadapa.property.entity.FurnishingStatus;
import com.gadapa.property.entity.ListingType;
import com.gadapa.property.entity.PropertyReport;
import com.gadapa.property.entity.PropertyType;
import com.gadapa.property.security.AuthenticatedUser;
import com.gadapa.property.service.PropertyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/properties")
@Tag(name = "Properties", description = "Browse, add, edit, and delete Gadapa property listings")
public class PropertyController {

    private final PropertyService propertyService;

    public PropertyController(PropertyService propertyService) {
        this.propertyService = propertyService;
    }

    @GetMapping
    @Operation(summary = "List properties with optional filters")
    public ResponseEntity<List<PropertyResponse>> list(
            @RequestParam(required = false) ListingType listingType,
            @RequestParam(required = false) PropertyType propertyType,
            @RequestParam(required = false) Integer bhk,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String locality,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) FurnishingStatus furnishing,
            @RequestParam(required = false) Boolean parking,
            @RequestParam(required = false) Boolean lift,
            @RequestParam(defaultValue = "false") boolean includeAll,
            Authentication authentication) {

        AuthenticatedUser currentUser = extractUser(authentication);
        return ResponseEntity.ok(propertyService.listProperties(
                listingType, propertyType, bhk, city, locality, minPrice, maxPrice,
                furnishing, parking, lift, includeAll, currentUser));
    }

    @GetMapping("/meta/cities")
    @Operation(summary = "List distinct cities and localities")
    public ResponseEntity<Map<String, List<String>>> cities() {
        return ResponseEntity.ok(propertyService.getCityLocalities());
    }

    @GetMapping("/my")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    @Operation(summary = "List the logged-in agent's properties (including pending approval)")
    public ResponseEntity<List<PropertyResponse>> myProperties(Authentication authentication) {
        return ResponseEntity.ok(propertyService.getMyProperties(extractUser(authentication)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get full property details by ID")
    public ResponseEntity<PropertyResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(propertyService.getById(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    @Operation(summary = "Add a new property listing (Agent or Admin)")
    public ResponseEntity<PropertyResponse> create(
            @Valid @RequestBody PropertyRequest request,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(propertyService.create(request, extractUser(authentication)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    @Operation(summary = "Edit an existing property listing (Owner Agent or Admin)")
    public ResponseEntity<PropertyResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody PropertyRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(propertyService.update(id, request, extractUser(authentication)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    @Operation(summary = "Delete a property listing (Owner Agent or Admin)")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication authentication) {
        propertyService.delete(id, extractUser(authentication));
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    @Operation(summary = "Update property status (Admin approves/rejects PENDING; Owner updates AVAILABLE/ON_HOLD/SOLD/RENTED)")
    public ResponseEntity<PropertyResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody StatusUpdateRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(propertyService.updateStatus(id, request.status(), extractUser(authentication)));
    }

    @PostMapping(value = "/{id}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    @Operation(summary = "Upload one or more photos for a property (saved to local uploads/ folder)")
    public ResponseEntity<PropertyResponse> uploadImages(
            @PathVariable Long id,
            @RequestPart("files") List<MultipartFile> files,
            Authentication authentication) {
        return ResponseEntity.ok(propertyService.addImages(id, files, extractUser(authentication)));
    }

    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all properties across all statuses (Admin only)")
    public ResponseEntity<List<PropertyResponse>> adminAll() {
        return ResponseEntity.ok(propertyService.getAllForAdmin());
    }

    @GetMapping("/{id}/insights")
    @Operation(summary = "Get rule-based Trust Score, verified flag, and price/sq.ft vs locality average")
    public ResponseEntity<PropertyInsightsResponse> insights(@PathVariable Long id) {
        return ResponseEntity.ok(propertyService.getInsights(id));
    }

    @GetMapping("/{id}/similar")
    @Operation(summary = "Get up to 3 similar available homes")
    public ResponseEntity<List<PropertyResponse>> similar(@PathVariable Long id) {
        return ResponseEntity.ok(propertyService.getSimilar(id));
    }

    @PostMapping("/{id}/report")
    @Operation(summary = "Report a suspicious or fake listing")
    public ResponseEntity<PropertyReport> report(@PathVariable Long id,
                                                 @Valid @RequestBody ReportRequest req,
                                                 Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(propertyService.submitReport(id, req.reason(), extractUser(authentication)));
    }

    @GetMapping("/admin/reports")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all user reports of fake listings (Admin only)")
    public ResponseEntity<List<PropertyReport>> allReports() {
        return ResponseEntity.ok(propertyService.getAllReports());
    }

    private AuthenticatedUser extractUser(Authentication authentication) {
        if (authentication != null && authentication.getPrincipal() instanceof AuthenticatedUser user) {
            return user;
        }
        return null;
    }
}
