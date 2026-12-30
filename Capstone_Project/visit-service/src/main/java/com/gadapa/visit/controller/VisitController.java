package com.gadapa.visit.controller;

import com.gadapa.visit.dto.RescheduleRequest;
import com.gadapa.visit.dto.VisitRequest;
import com.gadapa.visit.dto.VisitStatusRequest;
import com.gadapa.visit.entity.SiteVisit;
import com.gadapa.visit.entity.VisitStatus;
import com.gadapa.visit.repository.SiteVisitRepository;
import com.gadapa.visit.security.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.ObjectMapper;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/visits")
@Tag(name = "Site Visits", description = "Book, reschedule, and confirm property site visits without double booking")
public class VisitController {

    private static final Logger log = LoggerFactory.getLogger(VisitController.class);
    private static final String TOPIC_VISIT_BOOKED = "visit-booked";
    private static final List<VisitStatus> ACTIVE_STATUSES = List.of(VisitStatus.REQUESTED, VisitStatus.CONFIRMED);

    private final SiteVisitRepository repository;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public VisitController(SiteVisitRepository repository,
                           KafkaTemplate<String, String> kafkaTemplate,
                           ObjectMapper objectMapper) {
        this.repository = repository;
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
    }

    @GetMapping("/property/{propertyId}/booked-slots")
    @Operation(summary = "List already-booked time slots for a property on a given date")
    public ResponseEntity<List<String>> bookedSlots(
            @PathVariable Long propertyId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        List<String> slots = repository
                .findByPropertyIdAndVisitDateAndStatusIn(propertyId, date, ACTIVE_STATUSES)
                .stream()
                .map(SiteVisit::getTimeSlot)
                .distinct()
                .toList();
        return ResponseEntity.ok(slots);
    }

    @PostMapping
    @Transactional
    @Operation(summary = "Book a site visit (prevents double booking of the same slot)")
    public ResponseEntity<SiteVisit> book(@Valid @RequestBody VisitRequest req, Authentication auth) {
        AuthenticatedUser user = (AuthenticatedUser) auth.getPrincipal();
        String slot = req.timeSlot().trim();

        boolean taken = repository.existsByPropertyIdAndVisitDateAndTimeSlotAndStatusIn(
                req.propertyId(), req.visitDate(), slot, ACTIVE_STATUSES);
        if (taken) {
            throw new IllegalStateException("That time slot is already booked for this property. Please pick another slot.");
        }

        SiteVisit visit = new SiteVisit();
        visit.setPropertyId(req.propertyId());
        visit.setPropertyTitle(req.propertyTitle().trim());
        visit.setCity(req.city());
        visit.setLocality(req.locality());
        visit.setCustomerId(user.userId());
        visit.setCustomerName(user.name());
        visit.setCustomerEmail(user.email());
        visit.setAgentEmail(req.agentEmail().trim().toLowerCase());
        visit.setAgentName(req.agentName());
        visit.setVisitDate(req.visitDate());
        visit.setTimeSlot(slot);
        visit.setNotes(req.notes());
        visit.setStatus(VisitStatus.REQUESTED);

        SiteVisit saved = repository.save(visit);
        publishVisitBooked(saved);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    private void publishVisitBooked(SiteVisit v) {
        try {
            Map<String, Object> event = new LinkedHashMap<>();
            event.put("visitId", v.getId());
            event.put("propertyId", v.getPropertyId());
            event.put("propertyTitle", v.getPropertyTitle());
            event.put("customerName", v.getCustomerName());
            event.put("customerEmail", v.getCustomerEmail());
            event.put("agentEmail", v.getAgentEmail());
            event.put("visitDate", v.getVisitDate().toString());
            event.put("timeSlot", v.getTimeSlot());
            String json = objectMapper.writeValueAsString(event);
            kafkaTemplate.send(TOPIC_VISIT_BOOKED, String.valueOf(v.getId()), json);
            log.info("Published Kafka event '{}' for visitId={} -> {}", TOPIC_VISIT_BOOKED, v.getId(), v.getAgentEmail());
        } catch (Exception ex) {
            log.warn("Could not publish '{}' event for visitId={}: {}", TOPIC_VISIT_BOOKED, v.getId(), ex.getMessage());
        }
    }

    @GetMapping("/my")
    @Operation(summary = "List visits booked by the logged-in customer")
    public ResponseEntity<List<SiteVisit>> myVisits(Authentication auth) {
        AuthenticatedUser user = (AuthenticatedUser) auth.getPrincipal();
        return ResponseEntity.ok(repository.findByCustomerEmailIgnoreCaseOrderByVisitDateAscCreatedAtDesc(user.email()));
    }

    @GetMapping("/agent")
    @PreAuthorize("hasAnyRole('AGENT', 'ADMIN')")
    @Operation(summary = "List site visits for the logged-in agent's properties (or all for Admin)")
    public ResponseEntity<List<SiteVisit>> agentVisits(Authentication auth) {
        AuthenticatedUser user = (AuthenticatedUser) auth.getPrincipal();
        if (user.isAdmin()) {
            return ResponseEntity.ok(repository.findAll(Sort.by(Sort.Direction.ASC, "visitDate")));
        }
        return ResponseEntity.ok(repository.findByAgentEmailIgnoreCaseOrderByVisitDateAscCreatedAtDesc(user.email()));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all site visits (Admin only)")
    public ResponseEntity<List<SiteVisit>> all() {
        return ResponseEntity.ok(repository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")));
    }

    @PatchMapping("/{id}/reschedule")
    @Transactional
    @Operation(summary = "Reschedule a visit to a new date/time slot (no double booking)")
    public ResponseEntity<SiteVisit> reschedule(@PathVariable Long id,
                                                @Valid @RequestBody RescheduleRequest req,
                                                Authentication auth) {
        AuthenticatedUser user = (AuthenticatedUser) auth.getPrincipal();
        SiteVisit visit = findAuthorized(id, user);

        if (visit.getStatus() == VisitStatus.COMPLETED || visit.getStatus() == VisitStatus.CANCELLED) {
            throw new IllegalArgumentException("Completed or cancelled visits cannot be rescheduled.");
        }

        String slot = req.timeSlot().trim();
        boolean taken = repository.existsByPropertyIdAndVisitDateAndTimeSlotAndStatusInAndIdNot(
                visit.getPropertyId(), req.visitDate(), slot, ACTIVE_STATUSES, visit.getId());
        if (taken) {
            throw new IllegalStateException("That time slot is already booked for this property. Please pick another slot.");
        }

        visit.setVisitDate(req.visitDate());
        visit.setTimeSlot(slot);
        if (req.notes() != null) visit.setNotes(req.notes());
        visit.setStatus(VisitStatus.REQUESTED);

        SiteVisit saved = repository.save(visit);
        log.info("Visit id={} rescheduled to {} {} by {}", id, saved.getVisitDate(), saved.getTimeSlot(), user.email());
        return ResponseEntity.ok(saved);
    }

    @PatchMapping("/{id}/status")
    @Transactional
    @Operation(summary = "Update visit status: REQUESTED -> CONFIRMED -> COMPLETED or CANCELLED")
    public ResponseEntity<SiteVisit> updateStatus(@PathVariable Long id,
                                                  @Valid @RequestBody VisitStatusRequest req,
                                                  Authentication auth) {
        AuthenticatedUser user = (AuthenticatedUser) auth.getPrincipal();
        SiteVisit visit = findAuthorized(id, user);
        VisitStatus current = visit.getStatus();
        VisitStatus next = req.status();

        boolean isCustomer = visit.getCustomerEmail().equalsIgnoreCase(user.email());
        if (isCustomer && !user.isAdmin() && !visit.getAgentEmail().equalsIgnoreCase(user.email())
                && next != VisitStatus.CANCELLED) {
            throw new AccessDeniedException("Customers can only cancel or reschedule a visit.");
        }

        boolean valid = (current == VisitStatus.REQUESTED && (next == VisitStatus.CONFIRMED || next == VisitStatus.CANCELLED))
                || (current == VisitStatus.CONFIRMED && (next == VisitStatus.COMPLETED || next == VisitStatus.CANCELLED));
        if (!valid) {
            throw new IllegalArgumentException("Invalid transition from " + current + " to " + next + ".");
        }

        visit.setStatus(next);
        SiteVisit saved = repository.save(visit);
        log.info("Visit id={} status {} -> {} by {}", id, current, next, user.email());
        return ResponseEntity.ok(saved);
    }

    private SiteVisit findAuthorized(Long id, AuthenticatedUser user) {
        SiteVisit visit = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Visit not found with id " + id));
        boolean allowed = user.isAdmin()
                || visit.getCustomerEmail().equalsIgnoreCase(user.email())
                || visit.getAgentEmail().equalsIgnoreCase(user.email());
        if (!allowed) {
            throw new AccessDeniedException("You do not have permission to access this visit.");
        }
        return visit;
    }
}
