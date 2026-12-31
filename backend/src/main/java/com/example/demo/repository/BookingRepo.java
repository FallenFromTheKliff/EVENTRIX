package com.example.demo.repository;

import com.example.demo.model.Events.Event;
import com.example.demo.model.Booking;
import com.example.demo.model.BookingStatus;
import com.example.demo.model.User;
import com.example.demo.model.dto.BookingResponseDTO;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepo extends JpaRepository<Booking, Long> {
    @Query("SELECT new com.example.demo.model.dto.BookingResponseDTO(b.bookingId, b.bookingReference, b.quantity, b.totalAmount, b.bookingDate, b.status, " +
            "e.title, e.eventId, e.dateTime, e.showTime, e.location, e.category, e.status, e.closingDeadline, b.refundable, t.name, u.name, u.email) " +
            "FROM Booking b JOIN b.event e JOIN b.user u LEFT JOIN b.ticketType t " +
            "WHERE CAST(:email AS string) IS NULL OR u.email = :email ORDER BY b.bookingDate DESC, b.bookingId DESC")
    List<BookingResponseDTO> findSummaries(@Param("email") String email);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Booking> findLockedByBookingId(Long bookingId);

    List<Booking> findByEventAndStatusIn(Event event, List<BookingStatus> statuses);

    @Query("SELECT COUNT(b) > 0 FROM Booking b WHERE b.user = :user AND b.status IN :statuses AND COALESCE(b.event.showTime, b.event.dateTime) > :now")
    boolean existsUpcoming(@Param("user") User user, @Param("statuses") List<BookingStatus> statuses, @Param("now") LocalDateTime now);

    @Query("SELECT b FROM Booking b JOIN FETCH b.event e JOIN FETCH b.user u WHERE b.status = PAID AND e.status = ACTIVE " +
            "AND u.openingReminders = true AND COALESCE(e.showTime, e.dateTime) BETWEEN :start AND :end")
    List<Booking> findOpeningBetween(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT b.event.eventId, b.event.title, SUM(b.quantity) FROM Booking b WHERE b.status IN :statuses AND b.bookingDate >= :since " +
            "GROUP BY b.event.eventId, b.event.title ORDER BY SUM(b.quantity) DESC")
    List<Object[]> findPopularEvents(@Param("statuses") List<BookingStatus> statuses, @Param("since") LocalDateTime since, Pageable pageable);

    boolean existsByUserAndEventAndStatus(User user, Event event, BookingStatus status);

    long countByStatus(BookingStatus status);

    long countByUserAndStatusNotIn(User user, List<BookingStatus> statuses);

    @Query("SELECT SUM(b.totalAmount) FROM Booking b WHERE b.status IN :statuses")
    BigDecimal sumTotalAmountByStatusIn(@Param("statuses") List<BookingStatus> statuses);

    @Query("SELECT YEAR(b.bookingDate), MONTH(b.bookingDate), SUM(b.totalAmount) FROM Booking b WHERE b.status IN :statuses " +
            "GROUP BY YEAR(b.bookingDate), MONTH(b.bookingDate) ORDER BY YEAR(b.bookingDate), MONTH(b.bookingDate)")
    List<Object[]> sumTotalAmountByMonth(@Param("statuses") List<BookingStatus> statuses);
}