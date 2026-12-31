package com.example.demo.repository;

import com.example.demo.model.Events.Event;
import com.example.demo.model.EventStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface EventRepo extends JpaRepository<Event, Long> {

    @Query("SELECT e FROM Event e WHERE " +
        "(CAST(:categoryName AS string) IS NULL OR e.category = :categoryName) AND " +
        "(CAST(:title AS string) IS NULL OR LOWER(e.title) LIKE LOWER(CONCAT('%', CAST(:title AS string), '%'))) AND " +
        "(CAST(:startDate AS LocalDateTime) IS NULL OR e.dateTime >= :startDate) AND " +
        "(CAST(:endDate AS LocalDateTime) IS NULL OR e.dateTime <= :endDate) AND " +
        "(:status IS NULL OR e.status = :status) ORDER BY e.dateTime ASC, e.eventId ASC")
    List<Event> findEventsWithFilters(
            @Param("categoryName") String categoryName,
            @Param("title") String title,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            @Param("status") EventStatus status
    );

    @Query("SELECT e FROM Event e WHERE e.status = ACTIVE AND COALESCE(e.showTime, e.dateTime) > :now AND " +
        "EXISTS (SELECT t FROM TicketType t WHERE t.event = e AND t.availableQuantity > 0) ORDER BY RANDOM() LIMIT 4")
    List<Event> findFeatured(@Param("now") LocalDateTime now);

    @Query("SELECT e FROM Event e JOIN e.likes l WHERE l.user.id = :userId")
    List<Event> findLikedEventsByUserId(@Param("userId") Long userId);

    @Query("SELECT e.eventId, e.title FROM Event e WHERE e.eventId >= :eventId AND e.status = ACTIVE ORDER BY e.eventId DESC")
    List<Object[]> findActiveTitlesSince(@Param("eventId") Long eventId);

    @Query("SELECT COUNT(e) FROM Event e WHERE e.status = ACTIVE AND COALESCE(e.showTime, e.dateTime) < :now")
    long countFinished(@Param("now") LocalDateTime now);

    @Query("SELECT e.imageUrl FROM Event e WHERE e.eventId = :eventId")
    Optional<String> findPicture(@Param("eventId") Long eventId);

    List<Event> findByStatusAndClosingDeadlineBefore(EventStatus status, LocalDateTime deadline);

    @Query("SELECT e.dateTime FROM Event e WHERE LOWER(e.location) = LOWER(:location) AND e.status <> com.example.demo.model.EventStatus.ARCHIVED AND e.eventId <> :excludeId")
    List<LocalDateTime> findVenueDates(@Param("location") String location, @Param("excludeId") Long excludeId);
}