package com.example.demo.services;

import com.example.demo.model.BookingStatus;
import com.example.demo.model.NotificationType;
import com.example.demo.model.User;
import com.example.demo.model.Events.Event;
import com.example.demo.model.Events.Review;
import com.example.demo.model.Details;
import com.example.demo.model.dto.CommentReplyUpdateDTO;
import com.example.demo.model.dto.ReviewRequestDTO;
import com.example.demo.model.dto.ReviewResponseDTO;
import com.example.demo.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Service
public class ReviewService {
    @Autowired private ReviewRepo reviewRepository;
    @Autowired private EventRepo eventRepository;
    @Autowired private UserRepo userRepository;
    @Autowired private BookingRepo bookingRepository;
    @Autowired private NotificationRepo notificationRepository;
    @Autowired private NotificationService notificationService;

    public List<ReviewResponseDTO> getAllReviews() {
        return reviewRepository.findAll().stream().map(this::toDTO).toList();
    }

    public List<ReviewResponseDTO> getEventReviews(long eventId, String userEmail) {
        return reviewRepository.findByEventEventIdOrderByCreatedAtDesc(eventId).stream()
                .sorted(Comparator.comparing((Review review) -> !review.getUser().getEmail().equals(userEmail)))
                .map(this::toDTO)
                .toList();
    }

    public List<ReviewResponseDTO> getUserReviews(String userEmail) {
        User user = userRepository.getByEmail(userEmail);
        return reviewRepository.findByUserUserIdOrderByCreatedAtDesc(user.getUserId()).stream().map(this::toDTO).toList();
    }

    public ReviewResponseDTO getLatestReview(Long userId) {
        return reviewRepository.findFirstByUserUserIdOrderByCreatedAtDesc(userId).map(this::toDTO).orElse(null);
    }

    @Transactional
    public ReviewResponseDTO addReview(long eventId, String userEmail, ReviewRequestDTO dto) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        User user = userRepository.getByEmail(userEmail);
        if (event.startsAt().isAfter(LocalDateTime.now()) || !bookingRepository.existsByUserAndEventAndStatus(user, event, BookingStatus.COMPLETED)) {
            throw new RuntimeException("You can only review events you have a completed booking for.");
        }
        if (reviewRepository.findByUserUserIdAndEventEventId(user.getUserId(), eventId).isPresent()) {
            throw new RuntimeException("You have already reviewed this event.");
        }
        Review review = new Review();
        review.setEvent(event);
        review.setUser(user);
        applyDetails(review, dto);
        reviewRepository.save(review);
        checkReception(event);
        return toDTO(review);
    }

    @Transactional
    public ReviewResponseDTO updateReview(long reviewId, String userEmail, ReviewRequestDTO dto) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));
        if (!review.getUser().getEmail().equals(userEmail)) {
            throw new SecurityException("You can only edit your own review.");
        }
        if (review.getReply() != null) {
            throw new IllegalStateException("This review can no longer be edited.");
        }
        applyDetails(review, dto);
        reviewRepository.save(review);
        checkReception(review.getEvent());
        return toDTO(review);
    }

    @Transactional
    public ReviewResponseDTO replyToReview(long reviewId, CommentReplyUpdateDTO dto, String adminEmail) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));
        if (review.getReply() != null) {
            throw new IllegalStateException("This review has already been replied to.");
        }
        if (dto.getContent() == null || dto.getContent().isBlank()) {
            throw new RuntimeException("Reply cannot be empty.");
        }
        User admin = userRepository.getByEmail(adminEmail);
        review.setReply(dto.getContent());
        review.setRepliedBy(admin);
        review.setRepliedAt(LocalDateTime.now());
        return toDTO(reviewRepository.save(review));
    }

    private void checkReception(Event event) {
        long total = reviewRepository.countByEventEventId(event.getEventId());
        if (total < 5) return;
        double average = reviewRepository.findAverageStarsByEventId(event.getEventId());
        if (average > 2 && average < 4) return;
        NotificationType type = average >= 4 ? NotificationType.REVIEWS_POSITIVE : NotificationType.REVIEWS_NEGATIVE;
        if (notificationRepository.existsByEventIdAndType(event.getEventId(), type)) return;
        notificationService.notifyAdmins(type, event, null, event.getTitle() + (average >= 4 ? " is well received" : " is poorly received"),
                String.format("Its %d Reviews average %.1f stars.", total, average));
    }

    private void applyDetails(Review review, ReviewRequestDTO dto) {
        if (dto.getStars() < 1 || dto.getStars() > 5) {
            throw new RuntimeException("Stars must be between 1 and 5.");
        }
        String trait = dto.getTrait();
        if (trait == null || !(Details.POSITIVE_TRAITS.contains(trait) || Details.NEGATIVE_TRAITS.contains(trait))) {
            throw new RuntimeException("Choose a trait from the list.");
        }
        review.setStars(dto.getStars());
        review.setTrait(trait);
        review.setNotes(dto.getNotes());
    }

    private ReviewResponseDTO toDTO(Review review) {
        return ReviewResponseDTO.builder()
                .id(review.getId())
                .eventId(review.getEvent().getEventId())
                .eventTitle(review.getEvent().getTitle())
                .userName(review.getUser().getName())
                .stars(review.getStars())
                .trait(review.getTrait())
                .notes(review.getNotes())
                .createdAt(review.getCreatedAt())
                .reply(review.getReply())
                .repliedAt(review.getRepliedAt())
                .editable(review.getReply() == null)
                .build();
    }
}