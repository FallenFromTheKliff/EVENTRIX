package com.example.demo.model.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class ProfileViewDTO {
    private UserProfileDTO profile;
    private UserStatsDTO stats;
    private List<EventResponseDTO> favorites;
}