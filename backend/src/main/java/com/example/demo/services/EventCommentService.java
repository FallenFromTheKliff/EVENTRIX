package com.example.demo.services;

import com.example.demo.model.BookingStatus;
import com.example.demo.model.NotificationType;
import com.example.demo.model.User;
import com.example.demo.model.Events.Event;
import com.example.demo.model.Events.EventComment;
import com.example.demo.model.dto.CommentRequestDTO;
import com.example.demo.model.dto.CommentResponseDTO;
import com.example.demo.repository.BookingRepo;
import com.example.demo.repository.EventCommentRepo;
import com.example.demo.repository.EventRepo;
import com.example.demo.repository.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Service
public class EventCommentService {
    @Autowired private EventCommentRepo commentRepository;
    @Autowired private UserRepo userRepository;
    @Autowired private EventRepo eventRepository;
    @Autowired private BookingRepo bookingRepository;
    @Autowired private NotificationService notificationService;

    public List<CommentResponseDTO> getAllComments() {
        return commentRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toDTO).toList();
    }

    public List<CommentResponseDTO> getComments(long eventId, String userEmail) {
        return commentRepository.findByEventEventIdOrderByCreatedAtDesc(eventId).stream()
                .sorted(Comparator.comparing((EventComment comment) -> !comment.getUser().getEmail().equals(userEmail)))
                .map(this::toDTO)
                .toList();
    }

    @Transactional
    public CommentResponseDTO addComment(long eventId, String userEmail, CommentRequestDTO dto) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        User user = userRepository.getByEmail(userEmail);
        if (event.startsAt().isAfter(LocalDateTime.now()) || !bookingRepository.existsByUserAndEventAndStatus(user, event, BookingStatus.COMPLETED)) {
            throw new RuntimeException("You can only comment on events you have a completed booking for.");
        }
        commentRepository.findFirstByUserAndEventOrderByCreatedAtDesc(user, event)
                .filter(last -> last.getCreatedAt().isAfter(LocalDateTime.now().minusHours(1)))
                .ifPresent(last -> {
                    throw new RuntimeException("You can only comment once every hour.");
                });
        EventComment comment = new EventComment();
        comment.setEvent(event);
        comment.setUser(user);
        comment.setContent(dto.getContent());
        comment.setCreatedAt(LocalDateTime.now());
        return toDTO(commentRepository.save(comment));
    }

    @Transactional
    public void removeComment(Long commentId, String message) {
        EventComment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));
        Event event = comment.getEvent();
        notificationService.notifyUser(comment.getUser(), NotificationType.COMMENT_REMOVED, event, "An ADMIN removed your comment",
                message == null || message.isBlank()
                        ? "Your comment on " + event.getTitle() + " was removed because it goes against EVENTRIX's rules."
                        : message.trim());
        commentRepository.delete(comment);
    }

    private CommentResponseDTO toDTO(EventComment comment) {
        return CommentResponseDTO.builder()
                .id(comment.getId())
                .eventId(comment.getEvent().getEventId())
                .eventTitle(comment.getEvent().getTitle())
                .userId(comment.getUser().getUserId())
                .userName(comment.getUser().getName())
                .userImageUrl(comment.getUser().getProfileImageUrl())
                .content(comment.getContent())
                .createdAt(comment.getCreatedAt())
                .build();
    }
}