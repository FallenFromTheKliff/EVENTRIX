package com.example.demo.model.Events;

import lombok.*;
import jakarta.persistence.*;
import com.example.demo.model.User;

import java.time.LocalDateTime;

@Entity
@Table(name = "event_comments")
@Data
@NoArgsConstructor
public class EventComment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "event_id")
    private Event event;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(columnDefinition = "text")
    private String content;

    private LocalDateTime createdAt = LocalDateTime.now();
}