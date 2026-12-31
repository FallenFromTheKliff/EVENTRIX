package com.example.demo.services;

import com.example.demo.model.Booking;
import com.example.demo.model.BookingStatus;
import com.example.demo.model.EventStatus;
import com.example.demo.model.NotificationType;
import com.example.demo.model.Events.Event;
import com.example.demo.model.dto.BookingResponseDTO;
import com.example.demo.repository.BookingRepo;
import com.example.demo.repository.NotificationRepo;
import com.example.demo.repository.TicketTypeRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

@Service
public class BookingService {
    private static final DateTimeFormatter OPENING_FORMAT = DateTimeFormatter.ofPattern("MMMM d 'at' h:mm a", Locale.ENGLISH);

    @Autowired private BookingRepo bookingRepository;
    @Autowired private TicketTypeRepo ticketTypeRepository;
    @Autowired private NotificationRepo notificationRepository;
    @Autowired private NotificationService notificationService;

    public List<BookingResponseDTO> getUserBookings(String userEmail) {
        return getSummaries(userEmail);
    }

    public List<BookingResponseDTO> getTransactionLog() {
        return getSummaries(null);
    }

    private List<BookingResponseDTO> getSummaries(String userEmail) {
        List<BookingResponseDTO> summaries = bookingRepository.findSummaries(userEmail);
        summaries.forEach(summary -> summary.setRefundable(canRefund(summary.getStatus(), summary.getEventStatus(), summary.isRefundable(),
                summary.getEventShowTime() == null ? summary.getEventDateTime() : summary.getEventShowTime())));
        return summaries;
    }

    @Transactional
    public BookingResponseDTO completeBooking(Long bookingId, String userEmail) {
        Booking booking = findOwnedBooking(bookingId, userEmail);
        if (booking.getStatus() != BookingStatus.PAID) {
            throw new IllegalStateException("Only paid bookings can be marked as completed.");
        }
        if (booking.getEvent().startsAt().isAfter(LocalDateTime.now())) {
            throw new IllegalStateException("Bookings can only be completed after the event starts.");
        }
        booking.setStatus(BookingStatus.COMPLETED);
        return toDTO(bookingRepository.save(booking));
    }

    @Transactional
    public void cancelBooking(Long bookingId, String userEmail) {
        Booking booking = findOwnedBooking(bookingId, userEmail);
        if (booking.getStatus() != BookingStatus.PAID) {
            throw new IllegalStateException("Only paid bookings can be cancelled.");
        }
        if (!booking.getEvent().startsAt().isAfter(LocalDateTime.now())) {
            throw new IllegalStateException("Bookings can only be cancelled before the event starts.");
        }
        booking.setStatus(BookingStatus.PROCESSING);
        booking.setAdminNotes("Cancellation requested by user");
        bookingRepository.save(booking);
        notificationService.notifyAdmins(NotificationType.CANCELLATION_REQUESTED, booking.getEvent(), bookingId,
                "A cancellation is waiting", booking.getBookingReference() + " for " + booking.getEvent().getTitle() + " needs your decision.");
    }

    @Transactional
    public BookingResponseDTO updateBookingStatus(Long bookingId, BookingStatus status, String adminNotes) {
        Booking booking = bookingRepository.findLockedByBookingId(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        if (booking.getStatus() != BookingStatus.PROCESSING) {
            throw new IllegalStateException("Only bookings awaiting cancellation can be updated.");
        }
        if (status != BookingStatus.CANCELLED && status != BookingStatus.PAID) {
            throw new IllegalArgumentException("A cancellation request can only be confirmed or rejected.");
        }
        boolean cancelled = status == BookingStatus.CANCELLED;
        if (cancelled) returnTickets(booking);
        booking.setStatus(status);
        if (adminNotes != null) booking.setAdminNotes(adminNotes);
        notificationService.notifyBooker(booking,
                cancelled ? NotificationType.CANCELLATION_CONFIRMED : NotificationType.CANCELLATION_REJECTED,
                cancelled ? "Your booking was cancelled" : "Your cancellation was rejected",
                booking.getBookingReference() + " for " + booking.getEvent().getTitle() + (cancelled ? " is now cancelled." : " is still booked."));
        return toDTO(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponseDTO acceptRefund(Long bookingId, String userEmail) {
        Booking booking = findOwnedBooking(bookingId, userEmail);
        if (!canRefund(booking)) {
            throw new IllegalStateException("This booking has no refund to accept.");
        }
        refund(booking);
        return toDTO(booking);
    }

    @Transactional
    public void refund(Booking booking) {
        returnTickets(booking);
        booking.setStatus(BookingStatus.REFUNDED);
        bookingRepository.save(booking);
        notificationRepository.deleteByBookingIdAndType(booking.getBookingId(), NotificationType.EVENT_CLOSING);
        notificationService.notifyBooker(booking, NotificationType.REFUNDED, "Your booking was refunded",
                "₱" + booking.getTotalAmount() + " for " + booking.getEvent().getTitle() + " was returned to you.");
    }

    @Transactional
    public void remindOpenings() {
        LocalDateTime now = LocalDateTime.now();
        for (Booking booking : bookingRepository.findOpeningBetween(now, now.plusDays(1))) {
            Event event = booking.getEvent();
            LocalDateTime doorsOpen = event.getDoorsOpen() == null ? event.startsAt() : event.getDoorsOpen();
            if (!notificationRepository.existsByUserUserIdAndEventIdAndTypeAndCreatedAtAfter(
                    booking.getUser().getUserId(), event.getEventId(), NotificationType.EVENT_OPENING, event.startsAt().minusDays(1))) {
                notificationService.notifyUser(booking.getUser(), NotificationType.EVENT_OPENING, event, event.getTitle() + " opens soon",
                        "Doors open on " + doorsOpen.format(OPENING_FORMAT) + " in " + event.getLocation() + ".");
            }
        }
    }

    private boolean canRefund(Booking booking) {
        return canRefund(booking.getStatus(), booking.getEvent().getStatus(), booking.isRefundable(), booking.getEvent().startsAt());
    }

    private boolean canRefund(BookingStatus status, EventStatus eventStatus, boolean refundable, LocalDateTime start) {
        return BookingStatus.HOLDING.contains(status) && (eventStatus == EventStatus.CLOSING || refundable && start.isAfter(LocalDateTime.now()));
    }

    private void returnTickets(Booking booking) {
        if (booking.getTicketType() != null) ticketTypeRepository.returnTickets(booking.getTicketType().getId(), booking.getQuantity());
    }

    private Booking findOwnedBooking(Long bookingId, String userEmail) {
        Booking booking = bookingRepository.findLockedByBookingId(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        if (!booking.getUser().getEmail().equals(userEmail)) {
            throw new SecurityException("You can only manage your own bookings.");
        }
        return booking;
    }

    private BookingResponseDTO toDTO(Booking booking) {
        if (booking.getBookingReference() == null || booking.getBookingReference().isBlank()) {
            booking.setBookingReference(BookingReferenceGenerator.generate());
            bookingRepository.save(booking);
        }
        return BookingResponseDTO.builder()
                .bookingId(booking.getBookingId())
                .bookingReference(booking.getBookingReference())
                .quantity(booking.getQuantity())
                .totalAmount(booking.getTotalAmount())
                .bookingDate(booking.getBookingDate())
                .status(booking.getStatus())
                .eventTitle(booking.getEvent().getTitle())
                .eventId(booking.getEvent().getEventId())
                .eventDateTime(booking.getEvent().getDateTime())
                .eventShowTime(booking.getEvent().getShowTime())
                .eventLocation(booking.getEvent().getLocation())
                .eventCategory(booking.getEvent().getCategory())
                .eventStatus(booking.getEvent().getStatus())
                .closingDeadline(booking.getEvent().getClosingDeadline())
                .refundable(canRefund(booking))
                .ticketName(booking.getTicketType() != null ? booking.getTicketType().getName() : null)
                .userName(booking.getUser().getName())
                .userEmail(booking.getUser().getEmail())
                .build();
    }
}