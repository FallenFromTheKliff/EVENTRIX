package com.example.demo.repository;

import com.example.demo.model.CartItem;
import com.example.demo.model.Events.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CartItemRepo extends JpaRepository<CartItem, Long> {
    @Modifying
    @Query("DELETE FROM CartItem c WHERE c.ticketType IN (SELECT t FROM TicketType t WHERE t.event = :event)")
    void deleteByEvent(@Param("event") Event event);
}