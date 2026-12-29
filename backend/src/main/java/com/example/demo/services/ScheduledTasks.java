package com.example.demo.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.concurrent.TimeUnit;

@Component
public class ScheduledTasks {
    @Autowired private EventService eventService;
    @Autowired private BookingService bookingService;

    @Scheduled(fixedRate = 10, timeUnit = TimeUnit.MINUTES)
    public void finishClosings() {
        eventService.finishClosings();
    }

    @Scheduled(fixedRate = 10, timeUnit = TimeUnit.MINUTES)
    public void warnClosings() {
        eventService.warnClosings();
    }

    @Scheduled(fixedRate = 10, timeUnit = TimeUnit.MINUTES)
    public void remindOpenings() {
        bookingService.remindOpenings();
    }
}