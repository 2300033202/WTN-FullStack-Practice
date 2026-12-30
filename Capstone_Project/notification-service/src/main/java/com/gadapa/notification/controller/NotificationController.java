package com.gadapa.notification.controller;

import com.gadapa.notification.entity.Notification;
import com.gadapa.notification.repository.NotificationRepository;
import com.gadapa.notification.security.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/notifications")
@Tag(name = "Notifications", description = "In-app notifications saved from Kafka events")
public class NotificationController {

    private final NotificationRepository repository;

    public NotificationController(NotificationRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/my")
    @Operation(summary = "Get logged-in user's notifications (newest first)")
    public ResponseEntity<List<Notification>> myNotifications(Authentication auth) {
        AuthenticatedUser user = (AuthenticatedUser) auth.getPrincipal();
        return ResponseEntity.ok(repository.findByRecipientEmailIgnoreCaseOrderByCreatedAtDesc(user.email()));
    }

    @GetMapping("/my/unread-count")
    @Operation(summary = "Get unread notification count for the bell badge")
    public ResponseEntity<Map<String, Long>> unreadCount(Authentication auth) {
        AuthenticatedUser user = (AuthenticatedUser) auth.getPrincipal();
        long count = repository.countByRecipientEmailIgnoreCaseAndReadFlagFalse(user.email());
        return ResponseEntity.ok(Map.of("count", count));
    }

    @PatchMapping("/{id}/read")
    @Transactional
    @Operation(summary = "Mark one notification as read")
    public ResponseEntity<Notification> markRead(@PathVariable Long id, Authentication auth) {
        AuthenticatedUser user = (AuthenticatedUser) auth.getPrincipal();
        Notification n = repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Notification not found."));
        if (!user.isAdmin() && !n.getRecipientEmail().equalsIgnoreCase(user.email())) {
            throw new AccessDeniedException("Not your notification.");
        }
        n.setReadFlag(true);
        return ResponseEntity.ok(repository.save(n));
    }

    @PatchMapping("/my/read-all")
    @Transactional
    @Operation(summary = "Mark all notifications as read")
    public ResponseEntity<Map<String, Object>> markAllRead(Authentication auth) {
        AuthenticatedUser user = (AuthenticatedUser) auth.getPrincipal();
        List<Notification> list = repository.findByRecipientEmailIgnoreCaseOrderByCreatedAtDesc(user.email());
        list.forEach(n -> n.setReadFlag(true));
        repository.saveAll(list);
        return ResponseEntity.ok(Map.of("updated", list.size()));
    }
}
