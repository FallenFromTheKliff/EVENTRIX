package com.example.demo.repository;

import com.example.demo.model.Events.TicketType;
import com.example.demo.model.dto.TicketSalesDTO;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TicketTypeRepo extends JpaRepository<TicketType, Long> {
    List<TicketType> findByEventEventId(Long eventId);

    @Query("SELECT new com.example.demo.model.dto.TicketSalesDTO(t.name, t.totalQuantity, " +
            "(SELECT COALESCE(SUM(b.quantity), 0) FROM Booking b WHERE b.ticketType = t AND b.status IN (PAID, PROCESSING, COMPLETED))) " +
            "FROM TicketType t WHERE t.event.eventId = :eventId")
    List<TicketSalesDTO> findSales(@Param("eventId") Long eventId);
}