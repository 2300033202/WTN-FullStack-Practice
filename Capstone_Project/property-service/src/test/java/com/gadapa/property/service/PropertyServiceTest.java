package com.gadapa.property.service;

import com.gadapa.property.dto.PropertyRequest;
import com.gadapa.property.dto.PropertyResponse;
import com.gadapa.property.entity.*;
import com.gadapa.property.repository.PropertyReportRepository;
import com.gadapa.property.repository.PropertyRepository;
import com.gadapa.property.security.AuthenticatedUser;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PropertyServiceTest {

    @Mock private PropertyRepository repository;
    @Mock private PropertyReportRepository reportRepository;
    @Mock private FileStorageService fileStorageService;
    @InjectMocks private PropertyService propertyService;

    private PropertyRequest sampleRequest(ListingType type) {
        return new PropertyRequest(
                "Bright 2 BHK", "Nice home", type, PropertyType.APARTMENT,
                BigDecimal.valueOf(6500000), 2, 2, 1150, "3rd", 5, "East",
                FurnishingStatus.FURNISHED, "Vijayawada", "Benz Circle", "Main Rd", "520010",
                16.49, 80.65, true, true, "Parking,Lift"
        );
    }

    @Test
    void agentCreate_setsStatusPendingForAdminApproval() {
        AuthenticatedUser agent = new AuthenticatedUser(2L, "ravi@gadapa.local", "Ravi", "AGENT");
        when(repository.save(any(Property.class))).thenAnswer(inv -> inv.getArgument(0));

        PropertyResponse res = propertyService.create(sampleRequest(ListingType.SALE), agent);
        assertEquals(PropertyStatus.PENDING, res.status());
    }

    @Test
    void adminCreate_setsStatusAvailableImmediately() {
        AuthenticatedUser admin = new AuthenticatedUser(1L, "admin@gadapa.local", "Admin", "ADMIN");
        when(repository.save(any(Property.class))).thenAnswer(inv -> inv.getArgument(0));

        PropertyResponse res = propertyService.create(sampleRequest(ListingType.SALE), admin);
        assertEquals(PropertyStatus.AVAILABLE, res.status());
    }

    @Test
    void agentCannotSelfApprovePendingListing() {
        Property p = new Property();
        p.setId(5L);
        p.setAgentEmail("ravi@gadapa.local");
        p.setStatus(PropertyStatus.PENDING);
        p.setListingType(ListingType.SALE);
        when(repository.findById(5L)).thenReturn(Optional.of(p));

        AuthenticatedUser agent = new AuthenticatedUser(2L, "ravi@gadapa.local", "Ravi", "AGENT");
        assertThrows(AccessDeniedException.class,
                () -> propertyService.updateStatus(5L, PropertyStatus.AVAILABLE, agent));
    }

    @Test
    void rentListingCannotBeMarkedSold() {
        Property p = new Property();
        p.setId(6L);
        p.setAgentEmail("ravi@gadapa.local");
        p.setStatus(PropertyStatus.AVAILABLE);
        p.setListingType(ListingType.RENT);
        when(repository.findById(6L)).thenReturn(Optional.of(p));

        AuthenticatedUser admin = new AuthenticatedUser(1L, "admin@gadapa.local", "Admin", "ADMIN");
        assertThrows(IllegalArgumentException.class,
                () -> propertyService.updateStatus(6L, PropertyStatus.SOLD, admin));
    }

    @Test
    void nonOwnerAgentCannotDeleteAnotherAgentsProperty() {
        Property p = new Property();
        p.setId(7L);
        p.setAgentEmail("owner@gadapa.local");
        when(repository.findById(7L)).thenReturn(Optional.of(p));

        AuthenticatedUser other = new AuthenticatedUser(9L, "other@gadapa.local", "Other", "AGENT");
        assertThrows(AccessDeniedException.class, () -> propertyService.delete(7L, other));
    }
}
