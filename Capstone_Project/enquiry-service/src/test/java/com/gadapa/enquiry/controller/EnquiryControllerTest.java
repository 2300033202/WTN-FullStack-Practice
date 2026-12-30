package com.gadapa.enquiry.controller;

import com.gadapa.enquiry.dto.EnquiryRequest;
import com.gadapa.enquiry.dto.EnquiryStatusRequest;
import com.gadapa.enquiry.entity.Enquiry;
import com.gadapa.enquiry.entity.EnquiryStatus;
import com.gadapa.enquiry.repository.EnquiryRepository;
import com.gadapa.enquiry.security.AuthenticatedUser;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import tools.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EnquiryControllerTest {

    @Mock private EnquiryRepository repository;
    @Mock private KafkaTemplate<String, String> kafkaTemplate;
    @Mock private ObjectMapper objectMapper;
    @InjectMocks private EnquiryController controller;

    @Test
    void createEnquiry_savesAsNewAndPublishesKafkaEvent() throws Exception {
        AuthenticatedUser customer = new AuthenticatedUser(3L, "sita@gadapa.local", "Sita", "CUSTOMER");
        var auth = new UsernamePasswordAuthenticationToken(customer, null, List.of());
        when(repository.save(any(Enquiry.class))).thenAnswer(inv -> inv.getArgument(0));
        when(objectMapper.writeValueAsString(any())).thenReturn("{\"enquiryId\":1}");

        EnquiryRequest req = new EnquiryRequest(1L, "Sunlit 2 BHK", "Vijayawada", "Benz Circle",
                "ravi@gadapa.local", "Ravi", "9849054321", "Is price negotiable?");
        var res = controller.create(req, auth);

        assertEquals(EnquiryStatus.NEW, res.getBody().getStatus());
        verify(kafkaTemplate).send(eq("enquiry-created"), any(), eq("{\"enquiryId\":1}"));
    }

    @Test
    void updateStatus_allowsNewToContacted() {
        Enquiry e = new Enquiry();
        e.setAgentEmail("ravi@gadapa.local");
        e.setStatus(EnquiryStatus.NEW);
        when(repository.findById(1L)).thenReturn(Optional.of(e));
        when(repository.save(any(Enquiry.class))).thenAnswer(inv -> inv.getArgument(0));

        AuthenticatedUser agent = new AuthenticatedUser(2L, "ravi@gadapa.local", "Ravi", "AGENT");
        var auth = new UsernamePasswordAuthenticationToken(agent, null, List.of());
        var res = controller.updateStatus(1L, new EnquiryStatusRequest(EnquiryStatus.CONTACTED), auth);

        assertEquals(EnquiryStatus.CONTACTED, res.getBody().getStatus());
    }

    @Test
    void updateStatus_rejectsClosedBackToNew() {
        Enquiry e = new Enquiry();
        e.setAgentEmail("ravi@gadapa.local");
        e.setStatus(EnquiryStatus.CLOSED);
        when(repository.findById(1L)).thenReturn(Optional.of(e));

        AuthenticatedUser agent = new AuthenticatedUser(2L, "ravi@gadapa.local", "Ravi", "AGENT");
        var auth = new UsernamePasswordAuthenticationToken(agent, null, List.of());
        assertThrows(IllegalArgumentException.class,
                () -> controller.updateStatus(1L, new EnquiryStatusRequest(EnquiryStatus.NEW), auth));
    }
}
