package com.gadapa.enquiry.controller;

import com.gadapa.enquiry.dto.EnquiryRequest;
import com.gadapa.enquiry.dto.EnquiryStatusRequest;
import com.gadapa.enquiry.entity.Enquiry;
import com.gadapa.enquiry.entity.EnquiryStatus;
import com.gadapa.enquiry.repository.EnquiryRepository;
import com.gadapa.enquiry.security.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.ObjectMapper;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/enquiries")
@Tag(name = "Enquiries", description = "Send and track property enquiries (NEW -> CONTACTED -> CLOSED)")
public class EnquiryController {

    private static final Logger log = LoggerFactory.getLogger(EnquiryController.class);
    private static final String TOPIC_ENQUIRY_CREATED = "enquiry-created";

    private final EnquiryRepository repository;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public EnquiryController(EnquiryRepository repository,
                             KafkaTemplate<String, String> kafkaTemplate,
                             ObjectMapper objectMapper) {
        this.repository = repository;
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
    }

    @PostMapping
    @Operation(summary = "Send a new enquiry for a property")
    public ResponseEntity<Enquiry> create(@Valid @RequestBody EnquiryRequest req, Authentication auth) {
        AuthenticatedUser user = (AuthenticatedUser) auth.getPrincipal();
        Enquiry e = new Enquiry();
        e.setPropertyId(req.propertyId());
        e.setPropertyTitle(req.propertyTitle().trim());
        e.setCity(req.city());
        e.setLocality(req.locality());
        e.setCustomerId(user.userId());
        e.setCustomerName(user.name());
        e.setCustomerEmail(user.email());
        e.setCustomerPhone(req.customerPhone());
        e.setAgentEmail(req.agentEmail().trim().toLowerCase());
        e.setAgentName(req.agentName());
        e.setMessage(req.message().trim());
        e.setStatus(EnquiryStatus.NEW);

        Enquiry saved = repository.save(e);
        publishEnquiryCreated(saved);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    private void publishEnquiryCreated(Enquiry e) {
        try {
            Map<String, Object> event = new LinkedHashMap<>();
            event.put("enquiryId", e.getId());
            event.put("propertyId", e.getPropertyId());
            event.put("propertyTitle", e.getPropertyTitle());
            event.put("customerName", e.getCustomerName());
            event.put("customerEmail", e.getCustomerEmail());
            event.put("agentEmail", e.getAgentEmail());
            event.put("message", e.getMessage());
            String json = objectMapper.writeValueAsString(event);
            kafkaTemplate.send(TOPIC_ENQUIRY_CREATED, String.valueOf(e.getId()), json);
            log.info("Published Kafka event '{}' for enquiryId={} -> {}", TOPIC_ENQUIRY_CREATED, e.getId(), e.getAgentEmail());
        } catch (Exception ex) {
            log.warn("Could not publish '{}' event for enquiryId={}: {}", TOPIC_ENQUIRY_CREATED, e.getId(), ex.getMessage());
        }
    }

    @GetMapping("/my")
    @Operation(summary = "List enquiries sent by the logged-in customer")
    public ResponseEntity<List<Enquiry>> myEnquiries(Authentication auth) {
        AuthenticatedUser user = (AuthenticatedUser) auth.getPrincipal();
        return ResponseEntity.ok(repository.findByCustomerEmailIgnoreCaseOrderByCreatedAtDesc(user.email()));
    }

    @GetMapping("/agent")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    @Operation(summary = "List enquiries received by the logged-in agent (or all for Admin)")
    public ResponseEntity<List<Enquiry>> agentEnquiries(Authentication auth) {
        AuthenticatedUser user = (AuthenticatedUser) auth.getPrincipal();
        if (user.isAdmin()) {
            return ResponseEntity.ok(repository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")));
        }
        return ResponseEntity.ok(repository.findByAgentEmailIgnoreCaseOrderByCreatedAtDesc(user.email()));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all enquiries (Admin only)")
    public ResponseEntity<List<Enquiry>> all() {
        return ResponseEntity.ok(repository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    @Operation(summary = "Advance enquiry status: NEW -> CONTACTED -> CLOSED")
    public ResponseEntity<Enquiry> updateStatus(@PathVariable Long id,
                                                @Valid @RequestBody EnquiryStatusRequest req,
                                                Authentication auth) {
        AuthenticatedUser user = (AuthenticatedUser) auth.getPrincipal();
        Enquiry e = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Enquiry not found with id " + id));
        if (!user.isAdmin() && !e.getAgentEmail().equalsIgnoreCase(user.email())) {
            throw new AccessDeniedException("You can only update enquiries for your own properties.");
        }

        EnquiryStatus current = e.getStatus();
        EnquiryStatus next = req.status();
        boolean valid = (current == EnquiryStatus.NEW && (next == EnquiryStatus.CONTACTED || next == EnquiryStatus.CLOSED))
                || (current == EnquiryStatus.CONTACTED && next == EnquiryStatus.CLOSED);
        if (!valid) {
            throw new IllegalArgumentException("Invalid status transition from " + current + " to " + next
                    + ". Allowed path: NEW -> CONTACTED -> CLOSED.");
        }

        e.setStatus(next);
        Enquiry saved = repository.save(e);
        log.info("Enquiry id={} status {} -> {} by {}", id, current, next, user.email());
        return ResponseEntity.ok(saved);
    }
}
