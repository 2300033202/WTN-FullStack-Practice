package com.gadapa.visit.controller;

import com.gadapa.visit.dto.VisitRequest;
import com.gadapa.visit.dto.VisitStatusRequest;
import com.gadapa.visit.entity.SiteVisit;
import com.gadapa.visit.entity.VisitStatus;
import com.gadapa.visit.repository.SiteVisitRepository;
import com.gadapa.visit.security.AuthenticatedUser;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import tools.jackson.databind.ObjectMapper;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VisitControllerTest {

    @Mock private SiteVisitRepository repository;
    @Mock private KafkaTemplate<String, String> kafkaTemplate;
    @Mock private ObjectMapper objectMapper;
    @InjectMocks private VisitController controller;

    @Test
    void bookVisit_preventsDoubleBooking() {
        LocalDate date = LocalDate.now().plusDays(2);
        when(repository.existsByPropertyIdAndVisitDateAndTimeSlotAndStatusIn(eq(1L), eq(date), eq("10:30 am"), any()))
                .thenReturn(true);

        AuthenticatedUser customer = new AuthenticatedUser(3L, "sita@gadapa.local", "Sita", "CUSTOMER");
        var auth = new UsernamePasswordAuthenticationToken(customer, null, List.of());
        VisitRequest req = new VisitRequest(1L, "Sunlit 2 BHK", "Vijayawada", "Benz Circle",
                "ravi@gadapa.local", "Ravi", date, "10:30 am", null);

        assertThrows(IllegalStateException.class, () -> controller.book(req, auth));
        verify(repository, never()).save(any());
    }

    @Test
    void bookVisit_savesAsRequestedAndPublishesKafkaEvent() throws Exception {
        LocalDate date = LocalDate.now().plusDays(2);
        when(repository.existsByPropertyIdAndVisitDateAndTimeSlotAndStatusIn(eq(1L), eq(date), eq("4:00 pm"), any()))
                .thenReturn(false);
        when(repository.save(any(SiteVisit.class))).thenAnswer(inv -> inv.getArgument(0));
        when(objectMapper.writeValueAsString(any())).thenReturn("{\"visitId\":1}");

        AuthenticatedUser customer = new AuthenticatedUser(3L, "sita@gadapa.local", "Sita", "CUSTOMER");
        var auth = new UsernamePasswordAuthenticationToken(customer, null, List.of());
        VisitRequest req = new VisitRequest(1L, "Sunlit 2 BHK", "Vijayawada", "Benz Circle",
                "ravi@gadapa.local", "Ravi", date, "4:00 pm", "Bring floor plan");

        var res = controller.book(req, auth);
        assertEquals(VisitStatus.REQUESTED, res.getBody().getStatus());
        verify(kafkaTemplate).send(eq("visit-booked"), any(), eq("{\"visitId\":1}"));
    }

    @Test
    void customerCannotConfirmOwnVisit() {
        SiteVisit v = new SiteVisit();
        v.setCustomerEmail("sita@gadapa.local");
        v.setAgentEmail("ravi@gadapa.local");
        v.setStatus(VisitStatus.REQUESTED);
        when(repository.findById(1L)).thenReturn(Optional.of(v));

        AuthenticatedUser customer = new AuthenticatedUser(3L, "sita@gadapa.local", "Sita", "CUSTOMER");
        var auth = new UsernamePasswordAuthenticationToken(customer, null, List.of());
        assertThrows(AccessDeniedException.class,
                () -> controller.updateStatus(1L, new VisitStatusRequest(VisitStatus.CONFIRMED), auth));
    }
}
