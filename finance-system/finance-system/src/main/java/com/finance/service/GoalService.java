package com.finance.service;

import com.finance.dto.GoalRequest;
import com.finance.model.FinancialGoal;
import com.finance.model.User;
import com.finance.repository.GoalRepository;
import com.finance.repository.UserRepository;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.util.List;

// ✅ Removed @RequiredArgsConstructor
@Service
public class GoalService {

    private final GoalRepository goalRepository;
    private final UserRepository userRepository;
    private final NotificationService
            notificationService;

    public GoalService(
            GoalRepository goalRepository,
            UserRepository userRepository,
            @Lazy NotificationService
                    notificationService) {
        this.goalRepository = goalRepository;
        this.userRepository = userRepository;
        this.notificationService =
                notificationService;
    }

    // ==========================================
    // CREATE GOAL
    // ==========================================

    public FinancialGoal createGoal(
            GoalRequest request) {

        User user = userRepository
                .findById(request.getUserId())
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found: "
                                        + request
                                        .getUserId()));

        FinancialGoal goal = new FinancialGoal();
        goal.setUser(user);
        goal.setGoalName(request.getGoalName());
        goal.setTargetAmount(
                request.getTargetAmount());
        goal.setMonths(request.getMonths());
        goal.setProgress(
                request.getProgress() != null
                        ? request.getProgress()
                        : 0.0);
        goal.setStatus(
                FinancialGoal.GoalStatus
                        .IN_PROGRESS);
        goal.setMonthlyContribution(
                request.getTargetAmount()
                        / request.getMonths());

        return goalRepository.save(goal);
    }

    // ==========================================
    // GET ALL GOALS BY USER
    // ==========================================

    public List<FinancialGoal> getGoalsByUser(
            Long userId) {

        userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found: "
                                        + userId));

        return goalRepository
                .findByUserIdOrderByCreatedAtDesc(
                        userId);
    }

    // ==========================================
    // UPDATE GOAL PROGRESS
    // ✅ Fires milestone notification at
    // 25%, 50%, 75%, 100% thresholds
    // ==========================================

    public FinancialGoal updateGoalProgress(
            Long goalId, Double progress) {

        FinancialGoal goal = goalRepository
                .findById(goalId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Goal not found: "
                                        + goalId));

        double oldProgress = goal.getProgress()
                != null ? goal.getProgress() : 0;
        double target = goal.getTargetAmount();

        goal.setProgress(progress);

        if (progress >= target) {
            goal.setStatus(
                    FinancialGoal.GoalStatus
                            .COMPLETED);
            goal.setProgress(target);
        }

        FinancialGoal saved =
                goalRepository.save(goal);

        // ✅ Check if a milestone was crossed
        try {
            checkMilestone(
                    goal.getUser().getId(),
                    goal.getGoalName(),
                    oldProgress,
                    progress,
                    target);
        } catch (Exception e) {
            System.err.println(
                    "⚠️ Milestone notif failed: "
                            + e.getMessage());
        }

        return saved;
    }

    // ==========================================
    // CHECK MILESTONE
    // Fires if progress just crossed a
    // 25 / 50 / 75 / 100 % threshold
    // ==========================================

    private void checkMilestone(
            Long userId,
            String goalName,
            double oldProgress,
            double newProgress,
            double target) {

        if (target <= 0) return;

        int[] milestones = {25, 50, 75, 100};
        for (int m : milestones) {
            double threshold = target * m / 100.0;
            // Crossed this milestone?
            if (oldProgress < threshold
                    && newProgress >= threshold) {
                notificationService
                        .notifyGoalMilestone(
                                userId,
                                goalName,
                                m);
                break; // Only fire one milestone
                // per update
            }
        }
    }

    // ==========================================
    // DELETE GOAL
    // ==========================================

    public void deleteGoal(Long goalId) {
        FinancialGoal goal = goalRepository
                .findById(goalId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Goal not found: "
                                        + goalId));
        goalRepository.delete(goal);
    }

    // ==========================================
    // GET ACTIVE GOALS
    // ==========================================

    public List<FinancialGoal> getActiveGoals(
            Long userId) {
        return goalRepository
                .findByUserIdAndStatus(
                        userId,
                        FinancialGoal.GoalStatus
                                .IN_PROGRESS);
    }

    // ==========================================
    // GET TOTAL MONTHLY CONTRIBUTION
    // ==========================================

    public Double getTotalMonthlyContribution(
            Long userId) {
        Double total = goalRepository
                .findTotalMonthlyContributionByUserId(
                        userId);
        return total != null ? total : 0.0;
    }

    // ==========================================
    // GET GOAL COMPLETION RATE
    // ==========================================

    public Double getGoalCompletionRate(
            Long userId) {
        Long totalGoals = goalRepository
                .countByUserId(userId);
        if (totalGoals == 0) return 0.0;

        Long completedGoals = goalRepository
                .countCompletedGoalsByUserId(
                        userId);
        return ((double) completedGoals
                / totalGoals) * 100;
    }
}