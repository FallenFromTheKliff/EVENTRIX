package com.example.demo.model.dto;

import com.example.demo.model.Notification;
import com.example.demo.model.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class NotificationResponseDTO {
    private Long id;
    private NotificationType type;
    private String title;
    private String message;
    private Long eventId;
    private Long bookingId;
    private boolean seen;
    private LocalDateTime createdAt;

    public static NotificationResponseDTO from(Notification notification) {
        return new NotificationResponseDTO(
                notification.getId(),
                notification.getType(),
                notification.getTitle(),
                notification.getMessage(),
                notification.getEventId(),
                notification.getBookingId(),
                notification.isSeen(),
                notification.getCreatedAt()
        );
    }
}