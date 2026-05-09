package com.finance.repository;

import com.finance.model.FinancialGoal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GoalRepository extends JpaRepository<FinancialGoal, Long> {

    // Get all goals for a specific user
    List<FinancialGoal> findByUserId(Long userId);

    // Get all goals for a user ordered by created date descending
    List<FinancialGoal> findByUserIdOrderByCreatedAtDesc(Long userId);

    // Get all active (in progress) goals for a user
    List<FinancialGoal> findByUserIdAndStatus(
            Long userId,
            FinancialGoal.GoalStatus status);

    // Get total target amount of all goals for a user
    @Query("SELECT SUM(g.targetAmount) FROM FinancialGoal g " +
            "WHERE g.user.id = :userId " +
            "AND g.status = 'IN_PROGRESS'")
    Double findTotalTargetAmountByUserId(@Param("userId") Long userId);

    // Get total monthly contribution needed for all active goals
    @Query("SELECT SUM(g.monthlyContribution) FROM FinancialGoal g " +
            "WHERE g.user.id = :userId " +
            "AND g.status = 'IN_PROGRESS'")
    Double findTotalMonthlyContributionByUserId(@Param("userId") Long userId);

    // Count completed goals for a user
    @Query("SELECT COUNT(g) FROM FinancialGoal g " +
            "WHERE g.user.id = :userId " +
            "AND g.status = 'COMPLETED'")
    Long countCompletedGoalsByUserId(@Param("userId") Long userId);

    // Count total goals for a user
    Long countByUserId(Long userId);

}