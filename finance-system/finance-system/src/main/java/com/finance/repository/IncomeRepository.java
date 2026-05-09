package com.finance.repository;

import com.finance.model.Income;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface IncomeRepository extends JpaRepository<Income, Long> {

    // Get all income records for a specific user
    List<Income> findByUserId(Long userId);

    // Get all income records for a user ordered by date descending
    List<Income> findByUserIdOrderByDateDesc(Long userId);

    // Get total income for a user
    @Query("SELECT SUM(i.amount) FROM Income i WHERE i.user.id = :userId")
    Double findTotalIncomeByUserId(@Param("userId") Long userId);

    // Get total income for a user within a date range
    @Query("SELECT SUM(i.amount) FROM Income i WHERE i.user.id = :userId " +
            "AND i.date BETWEEN :startDate AND :endDate")
    Double findTotalIncomeByUserIdAndDateRange(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    // Get monthly income for a specific month and year
    @Query("SELECT SUM(i.amount) FROM Income i WHERE i.user.id = :userId " +
            "AND MONTH(i.date) = :month AND YEAR(i.date) = :year")
    Double findMonthlyIncomeByUserId(
            @Param("userId") Long userId,
            @Param("month") int month,
            @Param("year") int year);

}