package com.finance.repository;

import com.finance.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository
        extends JpaRepository<User, Long> {

    // Find by email (used in login + auth)
    Optional<User> findByEmail(String email);

    // Check email exists (used in register)
    boolean existsByEmail(String email);

    // ==========================================
    // UPDATE PROFILE FIELDS DIRECTLY
    // More efficient than loading full entity
    // when only updating specific fields
    // ==========================================

    @Modifying
    @Query("UPDATE User u SET " +
            "u.name = :name, " +
            "u.email = :email, " +
            "u.monthlyIncome = :income " +
            "WHERE u.id = :userId")
    int updateProfile(
            @Param("userId") Long userId,
            @Param("name") String name,
            @Param("email") String email,
            @Param("income") Double income);

    // ==========================================
    // UPDATE PASSWORD DIRECTLY
    // ==========================================

    @Modifying
    @Query("UPDATE User u SET " +
            "u.password = :password " +
            "WHERE u.id = :userId")
    int updatePassword(
            @Param("userId") Long userId,
            @Param("password") String password);
}