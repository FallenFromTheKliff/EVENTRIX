package com.example.demo.repository;

import com.example.demo.model.User;
import com.example.demo.model.dto.AdminUserDTO;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepo extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);

    List<User> findByRole(String role);

    List<User> findByRoleAndNewEventAlertsTrue(String role);

    long countByRoleNot(String role);

    @Query("SELECT new com.example.demo.model.dto.AdminUserDTO(u.userId, u.name, u.email, u.phoneNumber, u.city, u.profileImageUrl, u.createdAt, " +
            "(SELECT COUNT(b) FROM Booking b WHERE b.user = u AND b.status NOT IN (CANCELLED, REFUNDED))) " +
            "FROM User u WHERE u.role = 'USER' ORDER BY u.createdAt DESC")
    List<AdminUserDTO> findUserList();

    default User getByEmail(String email) {
        return findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
    }
}