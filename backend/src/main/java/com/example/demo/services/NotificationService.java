package com.example.demo.services;

import com.example.demo.model.Booking;
import com.example.demo.model.Events.Event;
import com.example.demo.model.Notification;
import com.example.demo.model.NotificationType;
import com.example.demo.model.User;
import com.example.demo.model.dto.NotificationResponseDTO;
import com.example.demo.repository.EventRepo;
import com.example.demo.repository.NotificationRepo;
import com.example.demo.repository.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.DecimalFormat;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class NotificationService {
    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("MMMM d", Locale.ENGLISH);
    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("h:mm a", Locale.ENGLISH);

    @Autowired private NotificationRepo notificationRepository;
    @Autowired private UserRepo userRepository;
    @Autowired private EventRepo eventRepository;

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

    public void notifyChange(User user, Event event, LocalDateTime oldStart, String oldLocation, boolean picturesChanged) {
        Notification notification = notificationRepository
                .findFirstByUserUserIdAndEventIdAndTypeAndSeenFalse(user.getUserId(), event.getEventId(), NotificationType.EVENT_CHANGED)
                .orElseGet(Notification::new);
        if (notification.getId() == null) {
            notification.setUser(user);
            notification.setType(NotificationType.EVENT_CHANGED);
            notification.setEventId(event.getEventId());
            notification.setTitle(event.getTitle() + " has changed");
            notification.setOldStart(oldStart);
            notification.setOldLocation(oldLocation);
        }
        notification.setPicturesChanged(notification.isPicturesChanged() || picturesChanged);
        notification.setMessage(describeChange(notification, event));
        notification.setCreatedAt(LocalDateTime.now());
        if (!notification.getMessage().isEmpty()) {
            notificationRepository.save(notification);
        } else if (notification.getId() != null) {
            notificationRepository.delete(notification);
        }
    }

    private String describeChange(Notification notification, Event event) {
        LocalDateTime oldStart = notification.getOldStart();
        LocalDateTime start = event.startsAt();
        List<String> changes = new ArrayList<>();
        boolean moved = !oldStart.toLocalDate().equals(start.toLocalDate()) || !event.getLocation().equals(notification.getOldLocation());
        if (moved) {
            changes.add(event.getTitle() + " moved from " + oldStart.format(DATE_FORMAT) + " in " + notification.getOldLocation() +
                    " to " + start.format(DATE_FORMAT) + " in " + event.getLocation() + ".");
        }
        if (!oldStart.toLocalTime().equals(start.toLocalTime())) {
            changes.add("The show now starts at " + start.format(TIME_FORMAT) + " instead of " + oldStart.format(TIME_FORMAT) + ".");
        }
        if (notification.isPicturesChanged()) changes.add("The event has new pictures.");
        if (moved) changes.add("You can get a refund in My Bookings any time before it starts.");
        return String.join(" ", changes);
    }

    public void announceEvent(Event event) {
        Map<Long, Notification> unread = notificationRepository.findByTypeInAndSeenFalse(NotificationType.ANNOUNCEMENTS).stream()
                .collect(Collectors.toMap(notification -> notification.getUser().getUserId(), notification -> notification, (first, second) -> first));
        long oldest = unread.values().stream().mapToLong(Notification::getEventId).min().orElse(event.getEventId());
        List<Object[]> events = eventRepository.findActiveTitlesSince(oldest);
        notificationRepository.saveAll(userRepository.findByRoleAndNewEventAlertsTrue("USER").stream()
                .map(user -> combineEvents(unread.getOrDefault(user.getUserId(), new Notification()), user, event, events))
                .toList());
    }

    private Notification combineEvents(Notification notification, User user, Event event, List<Object[]> events) {
        long first = notification.getId() == null ? event.getEventId() : notification.getEventId();
        List<String> titles = events.stream().filter(row -> (Long) row[0] >= first).map(row -> (String) row[1]).toList();
        notification.setUser(user);
        notification.setCreatedAt(LocalDateTime.now());
        if (titles.size() < 2) {
            notification.setType(NotificationType.NEW_EVENT);
            notification.setEventId(event.getEventId());
            notification.setTitle("New event: " + event.getTitle());
            notification.setMessage(event.startsAt().format(DATE_FORMAT) + " in " + event.getLocation() +
                    ", tickets from ₱" + new DecimalFormat("#,##0.##").format(event.getPrice()) + ".");
        } else {
            int named = titles.size() > 3 ? 2 : titles.size() - 1;
            notification.setType(NotificationType.NEW_EVENTS);
            notification.setTitle(titles.size() + " new events available");
            notification.setMessage(String.join(", ", titles.subList(0, named)) + " and " +
                    (titles.size() > 3 ? titles.size() - named + " more" : titles.getLast()) + ".");
        }
        return notification;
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