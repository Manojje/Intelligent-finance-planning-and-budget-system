package com.finance.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "stock_transactions")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class StockTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "demat_account_id",
            nullable = false)
    private DematAccount dematAccount;

    // ==========================================
    // STOCK DETAILS
    // ==========================================

    @NotBlank(message = "Stock symbol is required")
    @Column(name = "symbol", nullable = false)
    private String symbol;

    @NotBlank(message = "Stock name is required")
    @Column(name = "stock_name", nullable = false)
    private String stockName;

    @Column(name = "exchange")
    private String exchange;

    @Column(name = "isin")
    private String isin;

    // ==========================================
    // TRANSACTION DETAILS
    // ==========================================

    @Enumerated(EnumType.STRING)
    @Column(name = "transaction_type",
            nullable = false)
    private TransactionType transactionType;

    @NotNull(message = "Quantity is required")
    @Positive(message = "Quantity must be positive")
    @Column(nullable = false)
    private Integer quantity;

    @NotNull(message = "Price is required")
    @Positive(message = "Price must be positive")
    @Column(name = "buy_price", nullable = false)
    private Double buyPrice;

    @Column(name = "sell_price")
    private Double sellPrice;

    @Column(name = "current_price")
    private Double currentPrice;

    // ==========================================
    // CALCULATED FIELDS
    // ==========================================

    @Column(name = "invested_amount")
    private Double investedAmount;

    @Column(name = "current_value")
    private Double currentValue;

    @Column(name = "realized_pnl")
    private Double realizedPnl;

    @Column(name = "unrealized_pnl")
    private Double unrealizedPnl;

    @Column(name = "pnl_percentage")
    private Double pnlPercentage;

    // ==========================================
    // BROKERAGE & CHARGES
    // ==========================================

    @Column(name = "brokerage")
    private Double brokerage = 0.0;

    @Column(name = "taxes")
    private Double taxes = 0.0;

    @Column(name = "total_charges")
    private Double totalCharges = 0.0;

    // ==========================================
    // DATES
    // ==========================================

    @NotNull(message = "Transaction date is required")
    @Column(name = "transaction_date",
            nullable = false)
    private LocalDate transactionDate;

    @Column(name = "sell_date")
    private LocalDate sellDate;

    // ==========================================
    // GOAL MAPPING
    // ==========================================

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "goal_id")
    private FinancialGoal linkedGoal;

    @Column(name = "notes",
            columnDefinition = "TEXT")
    private String notes;

    // ==========================================
    // SOURCE
    // ==========================================

    @Enumerated(EnumType.STRING)
    @Column(name = "data_source")
    private DataSource dataSource =
            DataSource.MANUAL;

    @Column(name = "order_id")
    private String orderId;

    @Column(name = "trade_id")
    private String tradeId;

    // ==========================================
    // TIMESTAMPS
    // ==========================================

    @Column(name = "created_at",
            updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        calculateAmounts();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
        calculateAmounts();
    }

    // ==========================================
    // CALCULATE AMOUNTS
    // ==========================================

    public void calculateAmounts() {

        // Invested amount
        if (buyPrice != null && quantity != null) {
            this.investedAmount =
                    buyPrice * quantity;
        }

        // Current value
        if (currentPrice != null
                && quantity != null) {
            this.currentValue =
                    currentPrice * quantity;
        }

        // Unrealized P&L (for open positions)
        if (transactionType ==
                TransactionType.BUY
                && currentPrice != null
                && buyPrice != null
                && quantity != null) {
            this.unrealizedPnl =
                    (currentPrice - buyPrice)
                            * quantity;
            this.pnlPercentage = buyPrice > 0
                    ? ((currentPrice - buyPrice)
                    / buyPrice) * 100
                    : 0;
        }

        // Realized P&L (for sold positions)
        if (transactionType ==
                TransactionType.SELL
                && sellPrice != null
                && buyPrice != null
                && quantity != null) {
            this.realizedPnl =
                    (sellPrice - buyPrice)
                            * quantity;
            this.pnlPercentage = buyPrice > 0
                    ? ((sellPrice - buyPrice)
                    / buyPrice) * 100
                    : 0;
        }

        // Total charges
        if (brokerage != null && taxes != null) {
            this.totalCharges =
                    brokerage + taxes;
        }
    }

    // ==========================================
    // TRANSACTION TYPE ENUM
    // ==========================================

    public enum TransactionType {
        BUY,
        SELL
    }

    // ==========================================
    // DATA SOURCE ENUM
    // ==========================================

    public enum DataSource {
        MANUAL,
        ZERODHA_API,
        UPSTOX_API,
        GROWW_API,
        ANGEL_ONE_API,
        CSV_IMPORT
    }

}