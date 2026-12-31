package com.example.demo.repository;

import com.example.demo.model.Events.TicketType;
import com.example.demo.model.dto.TicketSalesDTO;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TicketTypeRepo extends JpaRepository<TicketType, Long> {
    List<TicketType> findByEventEventId(Long eventId);

    @Modifying
    @Query("UPDATE TicketType t SET t.availableQuantity = t.availableQuantity - :quantity WHERE t.id = :id AND t.availableQuantity >= :quantity")
    int takeTickets(@Param("id") Long id, @Param("quantity") Integer quantity);

    @Modifying
    @Query("UPDATE TicketType t SET t.availableQuantity = t.availableQuantity + :quantity WHERE t.id = :id")
    void returnTickets(@Param("id") Long id, @Param("quantity") Integer quantity);

    @Query("SELECT new com.example.demo.model.dto.TicketSalesDTO(t.name, t.totalQuantity, " +
            "(SELECT COALESCE(SUM(b.quantity), 0) FROM Booking b WHERE b.ticketType = t AND b.status IN (PAID, PROCESSING, COMPLETED))) " +
            "FROM TicketType t WHERE t.event.eventId = :eventId")
    List<TicketSalesDTO> findSales(@Param("eventId") Long eventId);
}