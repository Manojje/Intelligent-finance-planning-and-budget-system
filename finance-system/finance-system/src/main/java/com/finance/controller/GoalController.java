package com.finance.controller;

import com.finance.dto.GoalRequest;
import com.finance.model.FinancialGoal;
import com.finance.service.GoalService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/goals")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class GoalController {

    private final GoalService goalService;

    // ==========================================
    // CREATE GOAL
    // POST /api/goals/create
    // ==========================================

    @PostMapping("/create")
    public ResponseEntity<?> createGoal(
            @Valid @RequestBody GoalRequest request) {
        try {
            FinancialGoal goal = goalService.createGoal(request);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message",
                    "Financial goal created successfully");
            response.put("goalId", goal.getId());
            response.put("goalName", goal.getGoalName());
            response.put("targetAmount", goal.getTargetAmount());
            response.put("months", goal.getMonths());
            response.put("monthlyContribution",
                    goal.getMonthlyContribution());
            response.put("status", goal.getStatus());

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(response);

        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(error);
        }
    }

    // ==========================================
    // GET ALL GOALS BY USER
    // GET /api/goals/user/{id}
    // ==========================================

    @GetMapping("/user/{id}")
    public ResponseEntity<?> getGoalsByUser(
            @PathVariable Long id) {
        try {
            List<FinancialGoal> goals =
                    goalService.getGoalsByUser(id);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("userId", id);
            response.put("totalGoals", goals.size());
            response.put("goalCompletionRate",
                    goalService.getGoalCompletionRate(id));
            response.put("totalMonthlyContribution",
                    goalService.getTotalMonthlyContribution(id));
            response.put("goals", goals);

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(error);
        }
    }

    // ==========================================
    // GET ACTIVE GOALS BY USER
    // GET /api/goals/user/{id}/active
    // ==========================================

    @GetMapping("/user/{id}/active")
    public ResponseEntity<?> getActiveGoals(
            @PathVariable Long id) {
        try {
            List<FinancialGoal> activeGoals =
                    goalService.getActiveGoals(id);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("userId", id);
            response.put("activeGoalsCount", activeGoals.size());
            response.put("totalMonthlyContribution",
                    goalService.getTotalMonthlyContribution(id));
            response.put("activeGoals", activeGoals);

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(error);
        }
    }

    // ==========================================
    // UPDATE GOAL PROGRESS
    // PUT /api/goals/{id}/progress
    // ==========================================

    @PutMapping("/{id}/progress")
    public ResponseEntity<?> updateGoalProgress(
            @PathVariable Long id,
            @RequestParam Double progress) {
        try {
            FinancialGoal updatedGoal =
                    goalService.updateGoalProgress(id, progress);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message",
                    "Goal progress updated successfully");
            response.put("goalId", updatedGoal.getId());
            response.put("goalName", updatedGoal.getGoalName());
            response.put("targetAmount",
                    updatedGoal.getTargetAmount());
            response.put("currentProgress",
                    updatedGoal.getProgress());
            response.put("status", updatedGoal.getStatus());
            response.put("progressPercentage",
                    Math.round((updatedGoal.getProgress()
                            / updatedGoal.getTargetAmount())
                            * 100.0));

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(error);
        }
    }

    // ==========================================
    // DELETE GOAL
    // DELETE /api/goals/{id}
    // ==========================================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteGoal(
            @PathVariable Long id) {
        try {
            goalService.deleteGoal(id);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message",
                    "Goal deleted successfully");
            response.put("deletedId", id);

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(error);
        }
    }

}