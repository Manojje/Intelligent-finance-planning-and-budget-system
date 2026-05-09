package com.finance.repository;

import com.finance.model.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    // Get all expenses for a specific user
    List<Expense> findByUserId(Long userId);

    // Get all expenses for a user ordered by date descending
    List<Expense> findByUserIdOrderByDateDesc(Long userId);

    // Get total expenses for a user
    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.user.id = :userId")
    Double findTotalExpensesByUserId(@Param("userId") Long userId);

    // Get total expenses for a user within a date range
    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.user.id = :userId " +
            "AND e.date BETWEEN :startDate AND :endDate")
    Double findTotalExpensesByUserIdAndDateRange(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    // Get monthly expenses for a specific month and year
    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.user.id = :userId " +
            "AND MONTH(e.date) = :month AND YEAR(e.date) = :year")
    Double findMonthlyExpensesByUserId(
            @Param("userId") Long userId,
            @Param("month") int month,
            @Param("year") int year);

    // Get expenses grouped by category for a user
    @Query("SELECT e.category, SUM(e.amount) FROM Expense e " +
            "WHERE e.user.id = :userId GROUP BY e.category")
    List<Object[]> findExpensesByCategoryForUser(@Param("userId") Long userId);

    // Get expenses by category within a date range
    @Query("SELECT e.category, SUM(e.amount) FROM Expense e " +
            "WHERE e.user.id = :userId " +
            "AND e.date BETWEEN :startDate AND :endDate " +
            "GROUP BY e.category")
    List<Object[]> findExpensesByCategoryAndDateRange(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    // Get last N months expenses for ML prediction
    @Query("SELECT e FROM Expense e WHERE e.user.id = :userId " +
            "AND e.date >= :startDate ORDER BY e.date DESC")
    List<Expense> findRecentExpensesByUserId(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate);

}