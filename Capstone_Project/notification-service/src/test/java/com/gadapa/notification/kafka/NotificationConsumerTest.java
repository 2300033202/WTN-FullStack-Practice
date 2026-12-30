package com.gadapa.notification.kafka;

import com.gadapa.notification.entity.Notification;
import com.gadapa.notification.repository.NotificationRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import tools.jackson.databind.ObjectMapper;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class NotificationConsumerTest {

    @Mock private NotificationRepository repository;

    @Test
    void onEnquiryCreated_savesNotificationForAgent() {
        NotificationConsumer consumer = new NotificationConsumer(repository, new ObjectMapper());
        String payload = """
                {"enquiryId":7,"propertyId":1,"propertyTitle":"Sunlit 2 BHK","customerName":"Sita","agentEmail":"ravi@gadapa.local","message":"Is it available?"}
                """;
        consumer.onEnquiryCreated(payload);

        ArgumentCaptor<Notification> cap = ArgumentCaptor.forClass(Notification.class);
        verify(repository).save(cap.capture());
        assertEquals("enquiry-created", cap.getValue().getEventType());
        assertEquals("ravi@gadapa.local", cap.getValue().getRecipientEmail());
        assertFalse(cap.getValue().isReadFlag());
    }

    @Test
    void onVisitBooked_savesNotificationForAgent() {
        NotificationConsumer consumer = new NotificationConsumer(repository, new ObjectMapper());
        String payload = """
                {"visitId":9,"propertyId":1,"propertyTitle":"Sunlit 2 BHK","customerName":"Sita","agentEmail":"ravi@gadapa.local","visitDate":"2027-01-05","timeSlot":"10:30 am"}
                """;
        consumer.onVisitBooked(payload);

        ArgumentCaptor<Notification> cap = ArgumentCaptor.forClass(Notification.class);
        verify(repository).save(cap.capture());
        assertEquals("visit-booked", cap.getValue().getEventType());
        assertTrue(cap.getValue().getMessage().contains("10:30 am"));
    }
}
