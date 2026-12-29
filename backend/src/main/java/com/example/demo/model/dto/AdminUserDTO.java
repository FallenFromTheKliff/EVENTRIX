package com.example.demo.model.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class AdminUserDTO {
    private Long userId;
    private String name;
    private String email;
    private String phoneNumber;
    private String city;
    private String profileImageUrl;
    private LocalDateTime createdAt;
    private Long totalBookings;
}