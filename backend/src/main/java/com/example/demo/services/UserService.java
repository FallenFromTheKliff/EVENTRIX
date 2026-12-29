package com.example.demo.services;

import com.example.demo.model.BookingStatus;
import com.example.demo.model.User;
import com.example.demo.model.Details;
import com.example.demo.model.dto.*;
import com.example.demo.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;

@Service
public class UserService implements UserDetailsService {
    @Autowired private UserRepo userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private BookingRepo bookingRepository;
    @Autowired private ReviewRepo reviewRepository;
    @Autowired private CartRepo cartRepository;
    @Autowired private EventLikeRepo eventLikeRepository;
    @Autowired private NotificationRepo notificationRepository;
    @Autowired private PaymentDetailsRepo paymentRepository;
    @Autowired private EventService eventService;
    @Autowired private ReviewService reviewService;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));
        return new org.springframework.security.core.userdetails.User(
                user.getEmail(),
                user.getPassword(),
                Collections.singleton(new SimpleGrantedAuthority("ROLE_" + user.getRole()))
        );
    }

    public UserProfileDTO getUserProfile(String email) {
        return toProfileDTO(userRepository.getByEmail(email));
    }

    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }

    public User registerNewUser(RegisterRequestDTO request) {
        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setProfileImageUrl(request.getImageUrl());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhoneNumber(request.getPhoneNumber());
        user.setRole("USER");
        return userRepository.save(user);
    }

    public UserProfileDTO updateUserDetails(String email, UserUpdateDTO updatedUser) {
        User user = userRepository.getByEmail(email);
        String phone = updatedUser.getPhoneNumber();
        LocalDate birthday = null;
        if (updatedUser.getName() != null && updatedUser.getName().isBlank()) {
            throw new IllegalArgumentException("Name is required.");
        }
        if (phone != null && !phone.matches("\\d{11}") && !(phone.isEmpty() && "ADMIN".equals(user.getRole()))) {
            throw new IllegalArgumentException("Phone number must be 11 digits.");
        }
        if (updatedUser.getNewPassword() != null && !updatedUser.getNewPassword().isEmpty()) {
            if (updatedUser.getNewPassword().length() < 8) {
                throw new IllegalArgumentException("Password must be at least 8 characters.");
            }
            checkPassword(user, updatedUser.getCurrentPassword());
        }
        if (updatedUser.getGender() != null && !updatedUser.getGender().isEmpty() && !Details.GENDERS.contains(updatedUser.getGender())) {
            throw new IllegalArgumentException("Choose a gender from the list.");
        }
        if (updatedUser.getCity() != null && !updatedUser.getCity().isEmpty() && !Details.CITIES.contains(updatedUser.getCity())) {
            throw new IllegalArgumentException("Choose a city from the list.");
        }
        if (updatedUser.getBirthday() != null && !updatedUser.getBirthday().isEmpty()) {
            try {
                birthday = LocalDate.parse(updatedUser.getBirthday());
            } catch (DateTimeParseException ex) {
                throw new IllegalArgumentException("Enter a valid birthday.");
            }
            if (birthday.isAfter(LocalDate.now())) {
                throw new IllegalArgumentException("Birthday cannot be in the future.");
            }
        }
        if (updatedUser.getName() != null) user.setName(updatedUser.getName());
        if (updatedUser.getPhoneNumber() != null) user.setPhoneNumber(updatedUser.getPhoneNumber());
        if (updatedUser.getNewPassword() != null && !updatedUser.getNewPassword().isEmpty()) user.setPassword(passwordEncoder.encode(updatedUser.getNewPassword()));
        if (updatedUser.getProfileImageUrl() != null) user.setProfileImageUrl(updatedUser.getProfileImageUrl());
        if (updatedUser.getGender() != null) user.setGender(updatedUser.getGender());
        if (updatedUser.getCity() != null) user.setCity(updatedUser.getCity());
        if (updatedUser.getAbout() != null) user.setAbout(updatedUser.getAbout());
        if (updatedUser.getBirthday() != null) user.setBirthday(birthday);
        if (updatedUser.getPrivateProfile() != null) user.setPrivateProfile(updatedUser.getPrivateProfile());
        if (updatedUser.getOpeningReminders() != null) user.setOpeningReminders(updatedUser.getOpeningReminders());
        if (updatedUser.getNewEventAlerts() != null) user.setNewEventAlerts(updatedUser.getNewEventAlerts());
        return toProfileDTO(userRepository.save(user));
    }

    public void updateEmail(String email, AuthRequestDTO request) {
        User user = userRepository.getByEmail(email);
        String newEmail = request.getEmail() == null ? "" : request.getEmail().trim().toLowerCase(Locale.ROOT);
        if (!newEmail.matches(Details.EMAIL)) {
            throw new IllegalArgumentException("Enter a valid email address.");
        }
        checkPassword(user, request.getPassword());
        if (existsByEmail(newEmail)) {
            throw new IllegalStateException("Email is already in use.");
        }
        user.setEmail(newEmail);
        userRepository.save(user);
    }

    @Transactional
    public void deleteAccount(String email, String password) {
        User user = userRepository.getByEmail(email);
        Long userId = user.getUserId();
        if (!"USER".equals(user.getRole())) {
            throw new IllegalStateException("Only USER accounts can be deleted.");
        }
        checkPassword(user, password);
        if (bookingRepository.existsUpcoming(user, BookingStatus.HOLDING, LocalDateTime.now())) {
            throw new IllegalStateException("You still have upcoming bookings.");
        }
        cartRepository.deleteByUserUserId(userId);
        eventLikeRepository.deleteByUserUserId(userId);
        notificationRepository.deleteByUserUserId(userId);
        paymentRepository.findByUserUserId(userId).forEach(payment -> {
            payment.setReferenceNumber(null);
            payment.setNotes(null);
        });
        user.setName("Deleted USER");
        user.setEmail("deleted-" + userId);
        user.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
        user.setRole("DELETED");
        user.setPhoneNumber(null);
        user.setProfileImageUrl(null);
        user.setGender(null);
        user.setCity(null);
        user.setAbout(null);
        user.setBirthday(null);
        userRepository.save(user);
    }

    public List<AdminUserDTO> getUserList() {
        return userRepository.findUserList();
    }

    public ProfileViewDTO getProfileView(Long userId, String viewerEmail) {
        User user = userRepository.findById(userId)
                .filter(found -> "USER".equals(found.getRole()))
                .orElseThrow(() -> new RuntimeException("User not found"));
        UserProfileDTO profile = toProfileDTO(user);
        if (user.isPrivateProfile()) {
            profile.setEmail(null);
            profile.setPhoneNumber(null);
            profile.setGender(null);
            profile.setCity(null);
            profile.setBirthday(null);
            return new ProfileViewDTO(profile, null, null, List.of());
        }
        return new ProfileViewDTO(profile, getUserStats(user.getEmail()), reviewService.getLatestReview(userId), eventService.getLikedEvents(user.getEmail(), viewerEmail));
    }

    private void checkPassword(User user, String password) {
        if (password == null || !passwordEncoder.matches(password, user.getPassword())) {
            throw new IllegalArgumentException("Current password is incorrect.");
        }
    }

    public UserStatsDTO getUserStats(String email) {
        User user = userRepository.getByEmail(email);
        Double average = reviewRepository.findAverageStarsByUserId(user.getUserId());
        return UserStatsDTO.builder()
                .totalBookings(bookingRepository.countByUserAndStatusNotIn(user, List.of(BookingStatus.CANCELLED, BookingStatus.REFUNDED)))
                .averageStars(average == null ? 0.0 : average)
                .joinedAt(user.getCreatedAt())
                .build();
    }

    private UserProfileDTO toProfileDTO(User user) {
        return UserProfileDTO.builder()
                .userId(user.getUserId())
                .email(user.getEmail())
                .name(user.getName())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole())
                .profileImageUrl(user.getProfileImageUrl())
                .gender(user.getGender())
                .city(user.getCity())
                .about(user.getAbout())
                .birthday(user.getBirthday())
                .privateProfile(user.isPrivateProfile())
                .openingReminders(user.isOpeningReminders())
                .newEventAlerts(user.isNewEventAlerts())
                .createdAt(user.getCreatedAt())
                .build();
    }
}