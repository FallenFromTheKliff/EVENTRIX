package com.example.demo.model;

import java.util.List;

public enum BookingStatus {
    PENDING,
    PROCESSING,
    PAID,
    COMPLETED,
    CANCELLED,
    REFUNDED;

    public static final List<BookingStatus> HOLDING = List.of(PAID, PROCESSING);
}