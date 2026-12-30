package com.example.demo.model.dto;

import com.example.demo.model.BookingStatus;
import com.example.demo.model.EventStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class BookingResponseDTO {
    private Long bookingId;
    private String bookingReference;
    private int quantity;
    private BigDecimal totalAmount;
    private LocalDateTime bookingDate;
    private BookingStatus status;
    private String eventTitle;
    private Long eventId;
    private LocalDateTime eventDateTime;
    private LocalDateTime eventShowTime;
    private String eventLocation;
    private String eventCategory;
    private EventStatus eventStatus;
    private LocalDateTime closingDeadline;
    private boolean refundable;
    private String ticketName;
    private String userName;
    private String userEmail;
}