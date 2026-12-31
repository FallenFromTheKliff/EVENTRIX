package com.example.demo.services;

import com.example.demo.model.Booking;
import com.example.demo.model.BookingStatus;
import com.example.demo.model.EventImage;
import com.example.demo.model.EventStatus;
import com.example.demo.model.NotificationType;
import com.example.demo.model.User;
import com.example.demo.model.Details;
import com.example.demo.model.Events.Event;
import com.example.demo.model.Events.EventLike;
import com.example.demo.model.Events.TicketType;
import com.example.demo.model.dto.EventResponseDTO;
import com.example.demo.model.dto.TicketSalesDTO;
import com.example.demo.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class EventService {
    private static final int CLOSING_DAYS = 3;
    private static final int LOCK_DAYS = 3;
    private static final int SEATING_WORDS = 4;

    @Autowired private EventRepo eventRepository;
    @Autowired private EventLikeRepo eventLikeRepository;
    @Autowired private UserRepo userRepository;
    @Autowired private BookingRepo bookingRepository;
    @Autowired private CartItemRepo cartItemRepository;
    @Autowired private NotificationRepo notificationRepository;
    @Autowired private TicketTypeRepo ticketTypeRepository;
    @Autowired private BookingService bookingService;
    @Autowired private NotificationService notificationService;

    public List<EventResponseDTO> getEvents(String status, String category, String title, LocalDateTime startDate, LocalDateTime endDate, String userEmail) {
        EventStatus eventStatus = status == null ? null : EventStatus.valueOf(status);
        return mapEventsToDTOs(eventRepository.findEventsWithFilters(category, title, startDate, endDate, eventStatus), userEmail);
    }

    public List<EventResponseDTO> getActiveEvents(String category, String title, LocalDateTime startDate, LocalDateTime endDate, String userEmail) {
        return getEvents("ACTIVE", category, title, startDate, endDate, userEmail);
    }

    public List<EventResponseDTO> getFeaturedEvents(String userEmail) {
        return mapEventsToDTOs(eventRepository.findFeatured(LocalDateTime.now()), userEmail);
    }

    public List<EventResponseDTO> getLikedEvents(String userEmail, String viewerEmail) {
        User user = userRepository.getByEmail(userEmail);
        return mapEventsToDTOs(eventRepository.findLikedEventsByUserId(user.getUserId()), viewerEmail);
    }

    public EventResponseDTO getEventById(Long eventId, String userEmail) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        EventResponseDTO response = mapEventsToDTOs(Collections.singletonList(event), userEmail).get(0);
        response.setPreviewImages(event.getPreviewImages());
        return response;
    }

    public String getPicture(Long eventId) {
        return eventRepository.findPicture(eventId).orElse("");
    }

    private List<EventResponseDTO> mapEventsToDTOs(List<Event> events, String userEmail) {
        if (events.isEmpty()) {
            return Collections.emptyList();
        }
        List<Long> eventIds = events.stream().map(Event::getEventId).toList();
        Map<Long, Long> likeCounts = eventLikeRepository.countByEventIds(eventIds).stream()
                .collect(Collectors.toMap(row -> (Long) row[0], row -> (Long) row[1]));
        Set<Long> likedEventIds = userEmail == null
                ? Collections.emptySet()
                : eventLikeRepository.findLikedEventIdsByUserId(userRepository.getByEmail(userEmail).getUserId(), eventIds);
        return events.stream().map(event -> EventResponseDTO.builder()
                .eventId(event.getEventId())
                .title(event.getTitle())
                .description(event.getDescription())
                .dateTime(event.getDateTime())
                .location(event.getLocation())
                .price(event.getPrice())
                .thumbnailUrl(event.getImageUrl())
                .category(event.getCategory())
                .ticketTypes(event.getTicketTypes())
                .likeCount(likeCounts.getOrDefault(event.getEventId(), 0L))
                .isLiked(likedEventIds.contains(event.getEventId()))
                .totalTickets(event.getTotalTickets())
                .doorsOpen(event.getDoorsOpen())
                .showTime(event.getShowTime())
                .status(event.getStatus())
                .closingDeadline(event.getClosingDeadline())
                .build()).toList();
    }

    public List<TicketSalesDTO> getTicketSales(Long eventId) {
        return ticketTypeRepository.findSales(eventId);
    }

    @Transactional
    public Event saveEvent(Event event) {
        checkDetails(event);
        checkTicketTypes(event.getTicketTypes());
        checkVenue(event, null);
        if (event.getPreviewImages().size() > 4) throw new RuntimeException("An event can only have up to 4 images");
        event.getTicketTypes().forEach(ticketType -> {
            ticketType.setEvent(event);
            ticketType.setTotalQuantity(ticketType.getAvailableQuantity());
        });
        event.getPreviewImages().forEach(image -> image.setEvent(event));
        Event saved = eventRepository.save(event);
        notificationService.announceEvent(saved);
        return saved;
    }

    @Transactional
    public Event updateEvent(long id, Event eventDetails) {
        Event event = eventRepository.findById(id).orElseThrow(() -> new RuntimeException("Event not found"));
        if (event.getStatus() != EventStatus.ACTIVE) {
            throw new IllegalStateException("Only active events can be edited.");
        }
        checkDetails(eventDetails);
        checkVenue(eventDetails, id);
        LocalDateTime oldStart = event.startsAt();
        String oldLocation = event.getLocation();
        boolean picturesChanged = event.getPreviewImages().size() != eventDetails.getPreviewImages().size() ||
                eventDetails.getPreviewImages().stream().anyMatch(image -> image.getId() == null);
        checkSchedule(event, eventDetails);
        event.setDateTime(eventDetails.getDateTime());
        event.setLocation(eventDetails.getLocation());
        event.setDoorsOpen(eventDetails.getDoorsOpen());
        event.setShowTime(eventDetails.getShowTime());
        syncPreviewImages(event, eventDetails.getPreviewImages());
        Event saved = eventRepository.save(event);
        announceChanges(saved, oldStart, oldLocation, picturesChanged);
        return eventDetails.getStatus() == null || eventDetails.getStatus() == EventStatus.ACTIVE ? saved : archiveEvent(id);
    }

    private void checkSchedule(Event event, Event eventDetails) {
        if (event.startsAt().equals(eventDetails.startsAt()) && eventDetails.getLocation().equals(event.getLocation())) return;
        LocalDateTime limit = LocalDateTime.now().plusDays(LOCK_DAYS);
        if (event.startsAt().isBefore(limit)) {
            throw new IllegalStateException("The date, show time and city are locked within 3 days of the event.");
        }
        if (eventDetails.startsAt().isBefore(limit)) {
            throw new IllegalStateException("The new date must be at least 3 days away.");
        }
    }

    private void announceChanges(Event event, LocalDateTime oldStart, String oldLocation, boolean picturesChanged) {
        boolean cityChanged = !event.getLocation().equals(oldLocation);
        if (oldStart.equals(event.startsAt()) && !cityChanged && !picturesChanged) return;
        List<Booking> bookings = bookingRepository.findByEventAndStatusIn(event, BookingStatus.HOLDING);
        if (cityChanged || !oldStart.toLocalDate().equals(event.startsAt().toLocalDate())) {
            bookings.forEach(booking -> booking.setRefundable(true));
        }
        bookings.stream()
                .map(Booking::getUser)
                .collect(Collectors.toMap(User::getUserId, user -> user, (first, second) -> first))
                .values()
                .forEach(user -> notificationService.notifyChange(user, event, oldStart, oldLocation, picturesChanged));
    }

    private void checkTicketTypes(List<TicketType> ticketTypes) {
        Set<String> seen = new HashSet<>();
        for (TicketType ticketType : ticketTypes) {
            String name = ticketType.getName() == null ? "" : ticketType.getName().trim().toUpperCase();
            if (!Details.TICKET_NAMES.contains(name) || !seen.add(name)) {
                throw new RuntimeException("Ticket types must be unique and either STANDARD or VIP.");
            }
            String seating = ticketType.getDescription() == null ? "" : ticketType.getDescription().trim();
            if (seating.isEmpty() || seating.split("\\s+").length > SEATING_WORDS) {
                throw new RuntimeException("Describe the seating of each ticket type in 1 to 4 words.");
            }
            ticketType.setName(name);
            ticketType.setDescription(seating);
        }
    }

    private void syncPreviewImages(Event event, List<EventImage> incoming) {
        if (incoming.size() > 4) throw new RuntimeException("An event can only have up to 4 images");
        Set<Long> keptIds = incoming.stream().map(EventImage::getId).filter(Objects::nonNull).collect(Collectors.toSet());
        event.getPreviewImages().removeIf(existing -> !keptIds.contains(existing.getId()));
        for (EventImage details : incoming) {
            if (details.getId() == null) {
                details.setEvent(event);
                event.getPreviewImages().add(details);
            }
        }
    }

    public List<LocalDate> getVenueDates(String location, Long excludeId) {
        return eventRepository.findVenueDates(location.trim(), excludeId == null ? -1L : excludeId).stream()
                .map(LocalDateTime::toLocalDate)
                .distinct()
                .collect(Collectors.toList());
    }

    private void checkVenue(Event event, Long excludeId) {
        LocalDate date = event.getDateTime().toLocalDate();
        boolean taken = getVenueDates(event.getLocation(), excludeId).stream()
                .anyMatch(booked -> Math.abs(ChronoUnit.DAYS.between(booked, date)) <= 1);
        if (taken) throw new RuntimeException("This location is unavailable on or beside that date");
    }

    @Transactional
    public Event archiveEvent(long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        if (event.getStatus() != EventStatus.ACTIVE) {
            throw new IllegalStateException("This event is already closing or archived.");
        }
        cartItemRepository.deleteByEvent(event);
        List<Booking> bookings = bookingRepository.findByEventAndStatusIn(event, BookingStatus.HOLDING);
        if (event.startsAt().isBefore(LocalDateTime.now())) {
            bookings.stream()
                    .filter(booking -> booking.getStatus() == BookingStatus.PAID)
                    .forEach(booking -> booking.setStatus(BookingStatus.COMPLETED));
            return closeEvent(event);
        }
        if (bookings.isEmpty()) return closeEvent(event);
        event.setStatus(EventStatus.CLOSING);
        event.setClosingDeadline(LocalDateTime.now().plusDays(CLOSING_DAYS));
        bookings.forEach(booking -> notificationService.notifyBooker(booking, NotificationType.EVENT_CLOSING, "Your refund is ready",
                event.getTitle() + " is closing. Accept the refund for " + booking.getBookingReference() + " now, or it goes through when the closing ends."));
        return eventRepository.save(event);
    }

    @Transactional
    public Event abortClosing(long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        if (event.getStatus() != EventStatus.CLOSING) {
            throw new IllegalStateException("This event is not closing.");
        }
        event.setStatus(EventStatus.ACTIVE);
        event.setClosingDeadline(null);
        notificationRepository.deleteByEventIdAndType(eventId, NotificationType.EVENT_CLOSING);
        bookingRepository.findByEventAndStatusIn(event, BookingStatus.HOLDING).forEach(booking ->
                notificationService.notifyBooker(booking, NotificationType.EVENT_REOPENED, event.getTitle() + " is back on",
                        "The event is no longer closing, so " + booking.getBookingReference() + " stays as it was."));
        return eventRepository.save(event);
    }

    @Transactional
    public void finishClosings() {
        eventRepository.findByStatusAndClosingDeadlineBefore(EventStatus.CLOSING, LocalDateTime.now()).forEach(event -> {
            bookingRepository.findByEventAndStatusIn(event, BookingStatus.HOLDING).forEach(bookingService::refund);
            closeEvent(event);
        });
    }

    @Transactional
    public void warnClosings() {
        LocalDateTime now = LocalDateTime.now();
        eventRepository.findByStatusAndClosingDeadlineBefore(EventStatus.CLOSING, now.plusDays(1)).stream()
                .filter(event -> event.getClosingDeadline().isAfter(now))
                .filter(event -> !notificationRepository.existsByEventIdAndTypeAndCreatedAtAfter(
                        event.getEventId(), NotificationType.CLOSING_SOON, event.getClosingDeadline().minusDays(CLOSING_DAYS)))
                .forEach(event -> notificationService.notifyAdmins(NotificationType.CLOSING_SOON, event, null,
                        "One day until closing", event.getTitle() + " becomes ARCHIVED tomorrow."));
    }

    private Event closeEvent(Event event) {
        event.setStatus(EventStatus.ARCHIVED);
        event.setClosingDeadline(null);
        event.getTicketTypes().forEach(ticketType -> ticketType.setAvailableQuantity(0));
        return eventRepository.save(event);
    }

    @Transactional
    public String toggleLike(long eventId, String userEmail) {
        Event event = eventRepository.findById(eventId).orElseThrow(() -> new RuntimeException("Event not found"));
        User user = userRepository.getByEmail(userEmail);
        Optional<EventLike> existing = eventLikeRepository.findByUserUserIdAndEventEventId(user.getUserId(), eventId);
        if (existing.isPresent()) {
            eventLikeRepository.delete(existing.get());
            return "UNLIKED";
        }
        eventLikeRepository.save(EventLike.builder().event(event).user(user).build());
        return "LIKED";
    }

    private void checkDetails(Event event) {
        if (event.getCategory() != null && !Details.CATEGORIES.contains(event.getCategory())) {
            throw new RuntimeException("Choose a category from the list.");
        }
        if (event.getLocation() == null || !Details.CITIES.contains(event.getLocation())) {
            throw new RuntimeException("Choose a location from the list.");
        }
    }
}