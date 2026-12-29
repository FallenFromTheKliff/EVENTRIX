package com.example.demo.controller;

import com.example.demo.model.BookingStatus;
import com.example.demo.model.Events.Event;
import com.example.demo.model.dto.AdminUserDTO;
import com.example.demo.model.dto.CommentReplyUpdateDTO;
import com.example.demo.model.dto.CommentResponseDTO;
import com.example.demo.model.dto.EventResponseDTO;
import com.example.demo.model.dto.ReviewResponseDTO;
import com.example.demo.model.dto.BookingResponseDTO;
import com.example.demo.model.dto.ReceiptResponseDTO;
import com.example.demo.model.dto.TicketSalesDTO;
import com.example.demo.services.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.time.LocalDateTime;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired private EventService eventService;
    @Autowired private BookingService bookingService;
    @Autowired private EventCommentService commentService;
    @Autowired private AnalyticsService analyticsService;
    @Autowired private ReviewService reviewService;
    @Autowired private ReceiptService receiptService;
    @Autowired private UserService userService;

    @GetMapping("/events")
    public ResponseEntity<List<EventResponseDTO>> getEvents(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            Principal principal) {
        return ResponseEntity.ok(eventService.getEvents(status, category, name, startDate, endDate, principal.getName()));
    }

    @PostMapping("/events/create")
    public ResponseEntity<Event> createEvent(@RequestBody Event event) {
        return ResponseEntity.ok(eventService.saveEvent(event));
    }

    @PutMapping("/events/{id}")
    public ResponseEntity<Event> updateEvent(@PathVariable Long id, @RequestBody Event event) {
        return ResponseEntity.ok(eventService.updateEvent(id, event));
    }

    @PutMapping("/events/{id}/archive")
    public ResponseEntity<Event> archiveEvent(@PathVariable Long id) {
        return ResponseEntity.ok(eventService.archiveEvent(id));
    }

    @PutMapping("/events/{id}/abort")
    public ResponseEntity<Event> abortClosing(@PathVariable Long id) {
        return ResponseEntity.ok(eventService.abortClosing(id));
    }

    @GetMapping("/events/{id}/sales")
    public ResponseEntity<List<TicketSalesDTO>> getTicketSales(@PathVariable Long id) {
        return ResponseEntity.ok(eventService.getTicketSales(id));
    }

    @GetMapping("/events/venue-dates")
    public ResponseEntity<List<LocalDate>> getVenueDates(@RequestParam String location, @RequestParam(required = false) Long excludeId) {
        return ResponseEntity.ok(eventService.getVenueDates(location, excludeId));
    }

    @PutMapping("/bookings/{id}/status")
    public ResponseEntity<BookingResponseDTO> updateBookingStatus(
            @PathVariable Long id,
            @RequestParam BookingStatus status,
            @RequestParam(required = false) String adminNotes) {
        return ResponseEntity.ok(bookingService.updateBookingStatus(id, status, adminNotes));
    }

    @GetMapping("/bookings/{id}/receipt")
    public ResponseEntity<ReceiptResponseDTO> getBookingReceipt(@PathVariable Long id) {
        return ResponseEntity.ok(receiptService.getBookingReceipt(id));
    }

    @GetMapping("/transactions")
    public ResponseEntity<List<BookingResponseDTO>> getTransactionLog() {
        return ResponseEntity.ok(bookingService.getTransactionLog());
    }

    @GetMapping("/comments")
    public ResponseEntity<List<CommentResponseDTO>> getAllComments() {
        return ResponseEntity.ok(commentService.getAllComments());
    }

    @DeleteMapping("/comments/{commentId}")
    public ResponseEntity<Void> removeComment(@PathVariable Long commentId, @RequestParam(required = false) String message) {
        commentService.removeComment(commentId, message);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/users")
    public ResponseEntity<List<AdminUserDTO>> getUserList() {
        return ResponseEntity.ok(userService.getUserList());
    }

    @GetMapping("/analytics/summary")
    public ResponseEntity<?> getSummaryAnalytics() {
        return ResponseEntity.ok(analyticsService.getSummary());
    }

    @GetMapping("/analytics/popular-events")
    public ResponseEntity<?> getPopularEvents() {
        return ResponseEntity.ok(analyticsService.getPopularEvents());
    }

    @GetMapping("/analytics/sales")
    public ResponseEntity<?> getSalesOverTime() {
        return ResponseEntity.ok(analyticsService.getSalesOverTime());
    }

    @GetMapping("/reviews")
    public ResponseEntity<List<ReviewResponseDTO>> getAllReviews() {
        return ResponseEntity.ok(reviewService.getAllReviews());
    }

    @PostMapping("/reviews/{reviewId}/reply")
    public ResponseEntity<ReviewResponseDTO> replyToReview(@PathVariable Long reviewId, @RequestBody CommentReplyUpdateDTO dto, Principal principal) {
        return ResponseEntity.ok(reviewService.replyToReview(reviewId, dto, principal.getName()));
    }
}