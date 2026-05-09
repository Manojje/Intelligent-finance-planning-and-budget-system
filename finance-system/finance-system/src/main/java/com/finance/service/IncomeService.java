package com.finance.service;

import com.finance.dto.IncomeRequest;
import com.finance.model.Income;
import com.finance.model.User;
import com.finance.repository.IncomeRepository;
import com.finance.repository.UserRepository;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation
        .Transactional;

import java.time.LocalDate;
import java.util.List;

// ✅ FIX — removed @RequiredArgsConstructor
// because @Lazy doesn't work with Lombok's
// generated constructor. Manual constructor
// below uses @Lazy on NotificationService
// to break the circular dependency.
@Service
public class IncomeService {

    private final IncomeRepository
            incomeRepository;
    private final UserRepository
            userRepository;
    private final NotificationService
            notificationService;

    // ==========================================
    // MANUAL CONSTRUCTOR
    // @Lazy on NotificationService breaks
    // the circular dependency cycle:
    // IncomeService → NotificationService
    //   → IncomeRepository → IncomeService
    // ==========================================

    public IncomeService(
            IncomeRepository incomeRepository,
            UserRepository userRepository,
            @Lazy NotificationService
                    notificationService) {
        this.incomeRepository = incomeRepository;
        this.userRepository = userRepository;
        this.notificationService =
                notificationService;
    }

    // ==========================================
    // ADD INCOME
    // Pushes INCOME_ADDED notification
    // ==========================================

    public Income addIncome(
            IncomeRequest request) {

        User user = userRepository
                .findById(request.getUserId())
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found: "
                                        + request
                                        .getUserId()));

        Income income = new Income();
        income.setUser(user);
        income.setAmount(request.getAmount());
        income.setSource(request.getSource());
        income.setDate(request.getDate());

        Income saved =
                incomeRepository.save(income);

        // Push notification after save
        try {
            notificationService
                    .notifyIncomeAdded(
                            request.getUserId(),
                            request.getSource(),
                            request.getAmount());
        } catch (Exception e) {
            // Don't fail income save if
            // notification push fails
            System.err.println(
                    "⚠️ Notification push failed: "
                            + e.getMessage());
        }

        return saved;
    }

    // ==========================================
    // GET ALL INCOME BY USER
    // ==========================================

    public List<Income> getIncomeByUser(
            Long userId) {

        userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found: "
                                        + userId));

        return incomeRepository
                .findByUserIdOrderByDateDesc(
                        userId);
    }

    // ==========================================
    // GET TOTAL INCOME BY USER
    // ==========================================

    public Double getTotalIncome(Long userId) {
        Double total = incomeRepository
                .findTotalIncomeByUserId(userId);
        return total != null ? total : 0.0;
    }

    // ==========================================
    // GET MONTHLY INCOME
    // ==========================================

    public Double getMonthlyIncome(
            Long userId, int month, int year) {
        Double total = incomeRepository
                .findMonthlyIncomeByUserId(
                        userId, month, year);
        return total != null ? total : 0.0;
    }

    // ==========================================
    // GET CURRENT MONTH INCOME
    // ==========================================

    public Double getCurrentMonthIncome(
            Long userId) {
        LocalDate now = LocalDate.now();
        return getMonthlyIncome(
                userId,
                now.getMonthValue(),
                now.getYear());
    }

    // ==========================================
    // GET INCOME BY DATE RANGE
    // ==========================================

    public Double getIncomeByDateRange(
            Long userId,
            LocalDate startDate,
            LocalDate endDate) {
        Double total = incomeRepository
                .findTotalIncomeByUserIdAndDateRange(
                        userId,
                        startDate,
                        endDate);
        return total != null ? total : 0.0;
    }

    // ==========================================
    // UPDATE INCOME
    // ==========================================

    @Transactional
    public Income updateIncome(
            Long id,
            IncomeRequest request) {

        Income income = incomeRepository
                .findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Income record not "
                                        + "found: " + id));

        if (request.getAmount() == null
                || request.getAmount() <= 0) {
            throw new RuntimeException(
                    "Amount must be greater "
                            + "than zero");
        }
        if (request.getSource() == null
                || request.getSource()
                .isBlank()) {
            throw new RuntimeException(
                    "Source is required");
        }
        if (request.getDate() == null) {
            throw new RuntimeException(
                    "Date is required");
        }

        income.setAmount(request.getAmount());
        income.setSource(
                request.getSource().trim());
        income.setDate(request.getDate());

        Income saved =
                incomeRepository.save(income);

        System.out.println(
                "✅ Income updated id: " + id
                        + " amount: "
                        + saved.getAmount()
                        + " source: "
                        + saved.getSource());

        return saved;
    }

    // ==========================================
    // DELETE INCOME
    // ==========================================

    @Transactional
    public void deleteIncome(Long id) {

        if (!incomeRepository.existsById(id)) {
            throw new RuntimeException(
                    "Income record not found: "
                            + id);
        }

        incomeRepository.deleteById(id);

        System.out.println(
                "✅ Income deleted id: " + id);
    }
}