package com.example.demo.model;

import java.util.List;

public enum NotificationType {
    COMMENT_REMOVED,
    CANCELLATION_CONFIRMED,
    CANCELLATION_REJECTED,
    EVENT_CHANGED,
    EVENT_CLOSING,
    EVENT_REOPENED,
    EVENT_OPENING,
    REFUNDED,
    CANCELLATION_REQUESTED,
    REVIEWS_POSITIVE,
    REVIEWS_NEGATIVE,
    CLOSING_SOON,
    NEW_EVENT,
    NEW_EVENTS;

    public static final List<NotificationType> ANNOUNCEMENTS = List.of(NEW_EVENT, NEW_EVENTS);
}