package com.example.demo.services;

import com.example.demo.model.Booking;
import com.example.demo.model.Events.Event;
import com.example.demo.model.Notification;
import com.example.demo.model.NotificationType;
import com.example.demo.model.User;
import com.example.demo.model.dto.NotificationResponseDTO;
import com.example.demo.repository.NotificationRepo;
import com.example.demo.repository.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {
    @Autowired private NotificationRepo notificationRepository;
    @Autowired private UserRepo userRepository;

    public List<NotificationResponseDTO> getNotifications(String userEmail) {
        User user = userRepository.getByEmail(userEmail);
        return notificationRepository.findTop50ByUserUserIdOrderByCreatedAtDescIdDesc(user.getUserId()).stream()
                .map(NotificationResponseDTO::from)
                .toList();
    }

    @Transactional
    public void markAllSeen(String userEmail) {
        notificationRepository.markAllSeen(userRepository.getByEmail(userEmail).getUserId());
    }

    public void notifyUser(User user, NotificationType type, Event event, String title, String message) {
        send(user, type, event, null, title, message);
    }

    public void notifyBooker(Booking booking, NotificationType type, String title, String message) {
        send(booking.getUser(), type, booking.getEvent(), booking.getBookingId(), title, message);
    }

    public void notifyAdmins(NotificationType type, Event event, Long bookingId, String title, String message) {
        userRepository.findByRole("ADMIN").forEach(admin -> send(admin, type, event, bookingId, title, message));
    }

    private void send(User user, NotificationType type, Event event, Long bookingId, String title, String message) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setType(type);
        notification.setEventId(event.getEventId());
        notification.setBookingId(bookingId);
        notification.setTitle(title);
        notification.setMessage(message);
        notificationRepository.save(notification);
    }
}