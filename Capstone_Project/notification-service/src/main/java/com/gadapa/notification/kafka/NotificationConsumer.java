package com.gadapa.notification.kafka;

import com.gadapa.notification.entity.Notification;
import com.gadapa.notification.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

/**
 * Consumes ONLY the two Gadapa Kafka events: enquiry-created and visit-booked.
 * Saves each event into gadapa_notification.notifications for the React bell icon.
 */
@Component
public class NotificationConsumer {

    private static final Logger log = LoggerFactory.getLogger(NotificationConsumer.class);

    private final NotificationRepository repository;
    private final ObjectMapper objectMapper;

    public NotificationConsumer(NotificationRepository repository, ObjectMapper objectMapper) {
        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    @KafkaListener(topics = "enquiry-created", groupId = "gadapa-notification-group")
    public void onEnquiryCreated(String payload) {
        try {
            JsonNode json = objectMapper.readTree(payload);
            Notification n = new Notification();
            n.setEventType("enquiry-created");
            n.setRecipientEmail(text(json, "agentEmail"));
            n.setPropertyId(longVal(json, "propertyId"));
            n.setReferenceId(longVal(json, "enquiryId"));
            String customer = text(json, "customerName");
            String title = text(json, "propertyTitle");
            n.setTitle("New enquiry on " + title);
            n.setMessage(customer + " asked: " + text(json, "message"));
            repository.save(n);
            log.info("Saved enquiry-created notification for {} (enquiryId={})", n.getRecipientEmail(), n.getReferenceId());
        } catch (Exception ex) {
            log.error("Failed to process enquiry-created event: {}", ex.getMessage());
        }
    }

    @KafkaListener(topics = "visit-booked", groupId = "gadapa-notification-group")
    public void onVisitBooked(String payload) {
        try {
            JsonNode json = objectMapper.readTree(payload);
            Notification n = new Notification();
            n.setEventType("visit-booked");
            n.setRecipientEmail(text(json, "agentEmail"));
            n.setPropertyId(longVal(json, "propertyId"));
            n.setReferenceId(longVal(json, "visitId"));
            String customer = text(json, "customerName");
            String title = text(json, "propertyTitle");
            String date = text(json, "visitDate");
            String slot = text(json, "timeSlot");
            n.setTitle("Site visit requested: " + title);
            n.setMessage(customer + " requested a visit on " + date + " at " + slot + ".");
            repository.save(n);
            log.info("Saved visit-booked notification for {} (visitId={})", n.getRecipientEmail(), n.getReferenceId());
        } catch (Exception ex) {
            log.error("Failed to process visit-booked event: {}", ex.getMessage());
        }
    }

    private String text(JsonNode node, String field) {
        JsonNode val = node.get(field);
        return val != null && !val.isNull() ? val.asString() : "";
    }

    private Long longVal(JsonNode node, String field) {
        JsonNode val = node.get(field);
        return val != null && val.isNumber() ? val.asLong() : null;
    }
}
