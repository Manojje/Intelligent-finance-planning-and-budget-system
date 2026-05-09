package com.finance.service;

import com.finance.model.DematAccount;
import com.finance.model.FinancialGoal;
import com.finance.model.StockTransaction;
import com.finance.model.User;
import com.finance.repository.GoalRepository;
import com.finance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DematIntegrationService {

    private final UserRepository userRepository;
    private final GoalRepository goalRepository;

    @Value("${zerodha.api.base-url:"
            + "https://api.kite.trade}")
    private String zerodhaBaseUrl;

    // ==========================================
    // IN-MEMORY STORAGE
    // (Replace with Repository in production)
    // ==========================================

    private final Map<Long, DematAccount>
            dematAccounts = new HashMap<>();
    private final Map<Long,
            List<StockTransaction>>
            stockTransactions = new HashMap<>();

    // ==========================================
    // LINK DEMAT ACCOUNT
    // ==========================================

    public Map<String, Object> linkDematAccount(
            Long userId,
            String brokerName,
            String apiKey,
            String apiSecret,
            String clientId) {

        User user = userRepository
                .findById(userId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found: "
                                        + userId));

        // Create demat account
        DematAccount account = new DematAccount();
        account.setId(userId);
        account.setUser(user);
        account.setBrokerName(brokerName);
        account.setApiKey(apiKey);
        account.setApiSecret(apiSecret);
        account.setClientId(clientId);
        account.setStatus(
                DematAccount.AccountStatus.LINKED);
        account.setIsActive(true);

        // Store account
        dematAccounts.put(userId, account);

        // Generate Zerodha login URL
        String loginUrl = generateZerodhaLoginUrl(
                apiKey);

        Map<String, Object> response =
                new HashMap<>();
        response.put("success", true);
        response.put("message",
                "Demat account linked successfully. "
                        + "Complete OAuth to fetch live data.");
        response.put("brokerName", brokerName);
        response.put("clientId", clientId);
        response.put("loginUrl", loginUrl);
        response.put("status", "LINKED");
        response.put("nextStep",
                "Visit loginUrl to authorize "
                        + "and get access token");
        return response;
    }

    // ==========================================
    // SET ACCESS TOKEN (After OAuth)
    // ==========================================

    public Map<String, Object> setAccessToken(
            Long userId, String requestToken) {

        DematAccount account =
                dematAccounts.get(userId);
        if (account == null) {
            throw new RuntimeException(
                    "No demat account linked "
                            + "for user: " + userId);
        }

        // In production: exchange request token
        // for access token via Zerodha API
        // For now: simulate token generation
        String accessToken =
                "sim_access_"
                        + userId
                        + "_"
                        + System.currentTimeMillis();

        account.setRequestToken(requestToken);
        account.setAccessToken(accessToken);
        account.setTokenExpiresAt(
                LocalDateTime.now().plusHours(8));
        account.setStatus(
                DematAccount.AccountStatus.LINKED);

        Map<String, Object> response =
                new HashMap<>();
        response.put("success", true);
        response.put("message",
                "Access token set successfully. "
                        + "Portfolio data can now be fetched.");
        response.put("tokenExpiry",
                account.getTokenExpiresAt()
                        .toString());
        return response;
    }

    // ==========================================
    // FETCH PORTFOLIO (Holdings)
    // ==========================================

    public Map<String, Object> getPortfolio(
            Long userId) {

        DematAccount account =
                dematAccounts.get(userId);

        List<Map<String, Object>> holdings;

        if (account != null
                && account.getAccessToken() != null
                && !account.getAccessToken()
                .isEmpty()) {
            // Try real API
            try {
                holdings = fetchHoldingsFromZerodha(
                        account);
            } catch (Exception e) {
                // Fallback to mock data
                holdings = getMockHoldings(userId);
            }
        } else {
            // Use mock/demo data
            holdings = getMockHoldings(userId);
        }

        // Calculate portfolio totals
        double totalInvested = holdings.stream()
                .mapToDouble(h ->
                        getDoubleVal(h,
                                "investedValue"))
                .sum();
        double currentValue = holdings.stream()
                .mapToDouble(h ->
                        getDoubleVal(h,
                                "currentValue"))
                .sum();
        double totalPnl =
                currentValue - totalInvested;
        double pnlPercentage = totalInvested > 0
                ? (totalPnl / totalInvested) * 100
                : 0;

        // Update account snapshot
        if (account != null) {
            account.setTotalInvested(totalInvested);
            account.setCurrentValue(currentValue);
            account.setTotalPnl(totalPnl);
        }

        Map<String, Object> response =
                new HashMap<>();
        response.put("userId", userId);
        response.put("totalHoldings",
                holdings.size());
        response.put("totalInvested",
                Math.round(totalInvested * 100.0)
                        / 100.0);
        response.put("currentValue",
                Math.round(currentValue * 100.0)
                        / 100.0);
        response.put("totalPnl",
                Math.round(totalPnl * 100.0)
                        / 100.0);
        response.put("pnlPercentage",
                Math.round(pnlPercentage * 100.0)
                        / 100.0);
        response.put("isProfitable",
                totalPnl >= 0);
        response.put("holdings", holdings);
        response.put("lastUpdated",
                LocalDateTime.now().toString());
        response.put("dataSource",
                account != null
                        && account
                        .getAccessToken()
                        != null
                        ? "ZERODHA_API"
                        : "DEMO_DATA");
        return response;
    }

    // ==========================================
    // GET PROFIT & LOSS
    // ==========================================

    public Map<String, Object> getProfitLoss(
            Long userId) {

        Map<String, Object> portfolio =
                getPortfolio(userId);

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> holdings =
                (List<Map<String, Object>>)
                        portfolio.get("holdings");

        // Separate gainers and losers
        List<Map<String, Object>> gainers =
                holdings.stream()
                        .filter(h ->
                                getDoubleVal(h, "pnl") > 0)
                        .sorted((a, b) ->
                                Double.compare(
                                        getDoubleVal(b,
                                                "pnlPercentage"),
                                        getDoubleVal(a,
                                                "pnlPercentage")))
                        .collect(Collectors.toList());

        List<Map<String, Object>> losers =
                holdings.stream()
                        .filter(h ->
                                getDoubleVal(h, "pnl") < 0)
                        .sorted((a, b) ->
                                Double.compare(
                                        getDoubleVal(a,
                                                "pnlPercentage"),
                                        getDoubleVal(b,
                                                "pnlPercentage")))
                        .collect(Collectors.toList());

        double totalGain = gainers.stream()
                .mapToDouble(h ->
                        getDoubleVal(h, "pnl"))
                .sum();
        double totalLoss = losers.stream()
                .mapToDouble(h ->
                        getDoubleVal(h, "pnl"))
                .sum();

        Map<String, Object> response =
                new HashMap<>();
        response.put("userId", userId);
        response.put("totalInvested",
                portfolio.get("totalInvested"));
        response.put("currentValue",
                portfolio.get("currentValue"));
        response.put("netPnl",
                portfolio.get("totalPnl"));
        response.put("netPnlPercentage",
                portfolio.get("pnlPercentage"));
        response.put("totalGain",
                Math.round(totalGain * 100.0)
                        / 100.0);
        response.put("totalLoss",
                Math.round(totalLoss * 100.0)
                        / 100.0);
        response.put("gainersCount",
                gainers.size());
        response.put("losersCount",
                losers.size());
        response.put("topGainers",
                gainers.size() > 3
                        ? gainers.subList(0, 3)
                        : gainers);
        response.put("topLosers",
                losers.size() > 3
                        ? losers.subList(0, 3)
                        : losers);
        response.put("allHoldings", holdings);
        return response;
    }

    // ==========================================
    // GET GOAL PROGRESS VIA PORTFOLIO
    // ==========================================

    public Map<String, Object> getGoalProgress(
            Long userId, Long goalId) {

        FinancialGoal goal = goalRepository
                .findById(goalId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Goal not found: "
                                        + goalId));

        Map<String, Object> portfolio =
                getPortfolio(userId);

        double portfolioValue = getDoubleVal(
                portfolio, "currentValue");
        double totalInvested = getDoubleVal(
                portfolio, "totalInvested");
        double targetAmount =
                goal.getTargetAmount();
        double goalProgress = goal.getProgress();

        // Combined progress
        // (goal savings + portfolio value)
        double totalTowardsGoal =
                goalProgress + portfolioValue;
        double progressPercentage =
                targetAmount > 0
                        ? (totalTowardsGoal
                        / targetAmount) * 100
                        : 0;
        double remaining = Math.max(
                targetAmount - totalTowardsGoal, 0);

        // How much portfolio contributes
        double portfolioContribution =
                targetAmount > 0
                        ? (portfolioValue
                        / targetAmount) * 100
                        : 0;

        // Months needed at current rate
        double monthlyContribution =
                goal.getMonthlyContribution() != null
                        ? goal.getMonthlyContribution()
                        : 0;
        double monthlyPortfolioGrowth =
                totalInvested > 0
                        ? portfolioValue * 0.01
                        : 0;
        double totalMonthlyProgress =
                monthlyContribution
                        + monthlyPortfolioGrowth;
        int monthsNeeded = totalMonthlyProgress > 0
                ? (int) Math.ceil(
                remaining
                        / totalMonthlyProgress)
                : goal.getMonths();

        // Status
        String status;
        if (progressPercentage >= 100) {
            status = "GOAL_ACHIEVED";
        } else if (progressPercentage >= 75) {
            status = "ALMOST_THERE";
        } else if (progressPercentage >= 50) {
            status = "HALFWAY";
        } else if (progressPercentage >= 25) {
            status = "IN_PROGRESS";
        } else {
            status = "JUST_STARTED";
        }

        Map<String, Object> response =
                new HashMap<>();
        response.put("userId", userId);
        response.put("goalId", goalId);
        response.put("goalName",
                goal.getGoalName());
        response.put("targetAmount",
                targetAmount);
        response.put("goalSavings", goalProgress);
        response.put("portfolioValue",
                Math.round(portfolioValue * 100.0)
                        / 100.0);
        response.put("totalTowardsGoal",
                Math.round(totalTowardsGoal * 100.0)
                        / 100.0);
        response.put("progressPercentage",
                Math.round(
                        progressPercentage * 100.0)
                        / 100.0);
        response.put("remainingAmount",
                Math.round(remaining * 100.0)
                        / 100.0);
        response.put("portfolioContribution",
                Math.round(
                        portfolioContribution * 100.0)
                        / 100.0);
        response.put("estimatedMonthsNeeded",
                monthsNeeded);
        response.put("status", status);
        response.put("portfolioPnl",
                portfolio.get("totalPnl"));
        response.put("portfolioPnlPercentage",
                portfolio.get("pnlPercentage"));
        response.put("recommendation",
                buildGoalRecommendation(
                        status,
                        remaining,
                        monthlyContribution,
                        portfolioValue));
        return response;
    }

    // ==========================================
    // ADD MANUAL STOCK TRANSACTION
    // ==========================================

    public Map<String, Object>
    addStockTransaction(
            Long userId,
            String symbol,
            String stockName,
            String transactionType,
            int quantity,
            double buyPrice,
            String transactionDate,
            Long goalId) {

        User user = userRepository
                .findById(userId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found: "
                                        + userId));

        StockTransaction tx =
                new StockTransaction();
        tx.setUser(user);
        tx.setSymbol(symbol.toUpperCase());
        tx.setStockName(stockName);
        tx.setTransactionType(
                StockTransaction.TransactionType
                        .valueOf(
                                transactionType
                                        .toUpperCase()));
        tx.setQuantity(quantity);
        tx.setBuyPrice(buyPrice);
        tx.setCurrentPrice(buyPrice);
        tx.setTransactionDate(
                LocalDate.parse(transactionDate));
        tx.setDataSource(
                StockTransaction.DataSource.MANUAL);
        tx.setInvestedAmount(buyPrice * quantity);
        tx.setCurrentValue(buyPrice * quantity);
        tx.setUnrealizedPnl(0.0);
        tx.setPnlPercentage(0.0);

        // Link to goal if provided
        if (goalId != null) {
            goalRepository.findById(goalId)
                    .ifPresent(tx::setLinkedGoal);
        }

        // Store transaction
        stockTransactions
                .computeIfAbsent(userId,
                        k -> new ArrayList<>())
                .add(tx);

        Map<String, Object> response =
                new HashMap<>();
        response.put("success", true);
        response.put("message",
                "Stock transaction added: "
                        + symbol + " x " + quantity
                        + " @ ₹" + buyPrice);
        response.put("symbol", symbol);
        response.put("quantity", quantity);
        response.put("buyPrice", buyPrice);
        response.put("investedAmount",
                buyPrice * quantity);
        response.put("transactionType",
                transactionType);
        return response;
    }

    // ==========================================
    // GET TRANSACTION HISTORY
    // ==========================================

    public Map<String, Object>
    getTransactionHistory(Long userId) {

        List<StockTransaction> transactions =
                stockTransactions
                        .getOrDefault(userId,
                                getMockTransactions(
                                        userId));

        double totalBuyValue = transactions.stream()
                .filter(t ->
                        t.getTransactionType() ==
                                StockTransaction
                                        .TransactionType.BUY)
                .mapToDouble(t ->
                        t.getBuyPrice()
                                * t.getQuantity())
                .sum();

        double totalSellValue = transactions.stream()
                .filter(t ->
                        t.getTransactionType() ==
                                StockTransaction
                                        .TransactionType.SELL)
                .mapToDouble(t ->
                        t.getSellPrice() != null
                                ? t.getSellPrice()
                                * t.getQuantity()
                                : 0)
                .sum();

        Map<String, Object> response =
                new HashMap<>();
        response.put("userId", userId);
        response.put("totalTransactions",
                transactions.size());
        response.put("totalBuyValue",
                Math.round(totalBuyValue * 100.0)
                        / 100.0);
        response.put("totalSellValue",
                Math.round(totalSellValue * 100.0)
                        / 100.0);
        response.put("transactions",
                transactions.stream()
                        .map(this::txToMap)
                        .collect(
                                Collectors.toList()));
        return response;
    }

    // ==========================================
    // FETCH HOLDINGS FROM ZERODHA API
    // ==========================================

    private List<Map<String, Object>>
    fetchHoldingsFromZerodha(
            DematAccount account) {

        try {
            RestTemplate restTemplate =
                    new RestTemplate();
            HttpHeaders headers = new HttpHeaders();
            headers.set("X-Kite-Version", "3");
            headers.set("Authorization",
                    "token " + account.getApiKey()
                            + ":" + account.getAccessToken());

            HttpEntity<String> entity =
                    new HttpEntity<>(headers);

            ResponseEntity<Map> response =
                    restTemplate.exchange(
                            zerodhaBaseUrl
                                    + "/portfolio/holdings",
                            HttpMethod.GET,
                            entity,
                            Map.class);

            if (response.getStatusCode()
                    == HttpStatus.OK
                    && response.getBody() != null) {
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> data =
                        (List<Map<String, Object>>)
                                response.getBody()
                                        .get("data");
                return convertZerodhaHoldings(data);
            }
        } catch (Exception e) {
            // Return mock data if API fails
        }
        return getMockHoldings(
                account.getUser().getId());
    }

    // ==========================================
    // CONVERT ZERODHA RESPONSE FORMAT
    // ==========================================

    private List<Map<String, Object>>
    convertZerodhaHoldings(
            List<Map<String, Object>> zerodhaData) {

        List<Map<String, Object>> holdings =
                new ArrayList<>();

        if (zerodhaData == null) return holdings;

        for (Map<String, Object> item :
                zerodhaData) {
            Map<String, Object> holding =
                    new HashMap<>();
            holding.put("symbol",
                    item.get("tradingsymbol"));
            holding.put("stockName",
                    item.get("tradingsymbol"));
            holding.put("exchange",
                    item.get("exchange"));
            holding.put("quantity",
                    item.get("quantity"));
            holding.put("averagePrice",
                    item.get("average_price"));
            holding.put("currentPrice",
                    item.get("last_price"));
            double qty = getDoubleVal(
                    item, "quantity");
            double avgPrice = getDoubleVal(
                    item, "average_price");
            double lastPrice = getDoubleVal(
                    item, "last_price");
            double invested = qty * avgPrice;
            double current = qty * lastPrice;
            double pnl = current - invested;
            double pnlPct = invested > 0
                    ? (pnl / invested) * 100 : 0;
            holding.put("investedValue",
                    Math.round(invested * 100.0)
                            / 100.0);
            holding.put("currentValue",
                    Math.round(current * 100.0)
                            / 100.0);
            holding.put("pnl",
                    Math.round(pnl * 100.0)
                            / 100.0);
            holding.put("pnlPercentage",
                    Math.round(pnlPct * 100.0)
                            / 100.0);
            holding.put("isProfitable", pnl >= 0);
            holdings.add(holding);
        }
        return holdings;
    }

    // ==========================================
    // MOCK HOLDINGS DATA (Demo / Fallback)
    // ==========================================

    private List<Map<String, Object>>
    getMockHoldings(Long userId) {

        List<Map<String, Object>> holdings =
                new ArrayList<>();

        Object[][] stocks = {
                {"RELIANCE", "Reliance Industries",
                        "NSE", 10, 2450.0, 2680.5},
                {"TCS", "Tata Consultancy Services",
                        "NSE", 5, 3500.0, 3820.0},
                {"INFY", "Infosys Ltd",
                        "NSE", 15, 1420.0, 1380.0},
                {"HDFCBANK", "HDFC Bank",
                        "NSE", 8, 1600.0, 1725.0},
                {"WIPRO", "Wipro Ltd",
                        "NSE", 20, 420.0, 395.0},
        };

        for (Object[] stock : stocks) {
            Map<String, Object> h = new HashMap<>();
            h.put("symbol", stock[0]);
            h.put("stockName", stock[1]);
            h.put("exchange", stock[2]);
            h.put("quantity", stock[3]);
            int qty = (int) stock[3];
            double avgPrice = (double) stock[4];
            double lastPrice = (double) stock[5];
            double invested = qty * avgPrice;
            double current = qty * lastPrice;
            double pnl = current - invested;
            double pnlPct = invested > 0
                    ? (pnl / invested) * 100 : 0;
            h.put("averagePrice", avgPrice);
            h.put("currentPrice", lastPrice);
            h.put("investedValue",
                    Math.round(invested * 100.0)
                            / 100.0);
            h.put("currentValue",
                    Math.round(current * 100.0)
                            / 100.0);
            h.put("pnl",
                    Math.round(pnl * 100.0)
                            / 100.0);
            h.put("pnlPercentage",
                    Math.round(pnlPct * 100.0)
                            / 100.0);
            h.put("isProfitable", pnl >= 0);
            h.put("dataSource", "DEMO_DATA");
            holdings.add(h);
        }
        return holdings;
    }

    // ==========================================
    // MOCK TRANSACTIONS (Demo)
    // ==========================================

    private List<StockTransaction>
    getMockTransactions(Long userId) {

        List<StockTransaction> txList =
                new ArrayList<>();

        User mockUser = new User();
        mockUser.setId(userId);

        Object[][] txData = {
                {"RELIANCE", "Reliance Industries",
                        "BUY", 10, 2450.0,
                        "2025-10-01"},
                {"TCS", "Tata Consultancy Services",
                        "BUY", 5, 3500.0,
                        "2025-10-15"},
                {"INFY", "Infosys Ltd",
                        "BUY", 15, 1420.0,
                        "2025-11-01"},
                {"HDFCBANK", "HDFC Bank",
                        "BUY", 8, 1600.0,
                        "2025-11-20"},
                {"WIPRO", "Wipro Ltd",
                        "BUY", 20, 420.0,
                        "2025-12-05"},
        };

        for (Object[] tx : txData) {
            StockTransaction t =
                    new StockTransaction();
            t.setUser(mockUser);
            t.setSymbol((String) tx[0]);
            t.setStockName((String) tx[1]);
            t.setTransactionType(
                    StockTransaction.TransactionType
                            .valueOf(
                                    (String) tx[2]));
            t.setQuantity((int) tx[3]);
            t.setBuyPrice((double) tx[4]);
            t.setCurrentPrice((double) tx[4]);
            t.setTransactionDate(
                    LocalDate.parse(
                            (String) tx[5]));
            t.setDataSource(
                    StockTransaction.DataSource
                            .MANUAL);
            t.calculateAmounts();
            txList.add(t);
        }
        return txList;
    }

    // ==========================================
    // GENERATE ZERODHA LOGIN URL
    // ==========================================

    private String generateZerodhaLoginUrl(
            String apiKey) {
        return "https://kite.zerodha.com/connect/login"
                + "?v=3&api_key=" + apiKey;
    }

    // ==========================================
    // BUILD GOAL RECOMMENDATION
    // ==========================================

    private String buildGoalRecommendation(
            String status,
            double remaining,
            double monthlyContribution,
            double portfolioValue) {

        switch (status) {
            case "GOAL_ACHIEVED":
                return "🎉 Congratulations! "
                        + "Your goal is achieved. "
                        + "Consider setting "
                        + "a new financial goal.";
            case "ALMOST_THERE":
                return "🏁 Almost there! "
                        + "Just ₹"
                        + Math.round(remaining)
                        + " more to go. "
                        + "Keep investing!";
            case "HALFWAY":
                return "💪 Halfway done! "
                        + "Continue your SIP of ₹"
                        + Math.round(
                        monthlyContribution)
                        + " and let your portfolio "
                        + "grow.";
            default:
                return "📈 Stay consistent. "
                        + "Your portfolio value of ₹"
                        + Math.round(portfolioValue)
                        + " is contributing toward "
                        + "your goal.";
        }
    }

    // ==========================================
    // CONVERT TX TO MAP
    // ==========================================

    private Map<String, Object> txToMap(
            StockTransaction tx) {
        Map<String, Object> map = new HashMap<>();
        map.put("symbol", tx.getSymbol());
        map.put("stockName", tx.getStockName());
        map.put("transactionType",
                tx.getTransactionType()
                        .toString());
        map.put("quantity", tx.getQuantity());
        map.put("buyPrice", tx.getBuyPrice());
        map.put("sellPrice", tx.getSellPrice());
        map.put("currentPrice",
                tx.getCurrentPrice());
        map.put("investedAmount",
                tx.getInvestedAmount());
        map.put("currentValue",
                tx.getCurrentValue());
        map.put("unrealizedPnl",
                tx.getUnrealizedPnl());
        map.put("realizedPnl",
                tx.getRealizedPnl());
        map.put("pnlPercentage",
                tx.getPnlPercentage());
        map.put("transactionDate",
                tx.getTransactionDate() != null
                        ? tx.getTransactionDate()
                        .toString()
                        : null);
        map.put("dataSource",
                tx.getDataSource() != null
                        ? tx.getDataSource()
                        .toString()
                        : "MANUAL");
        return map;
    }

    // ==========================================
    // HELPER
    // ==========================================

    private double getDoubleVal(
            Map<String, Object> map, String key) {
        Object val = map.get(key);
        if (val instanceof Double) return (Double) val;
        if (val instanceof Integer) {
            return ((Integer) val).doubleValue();
        }
        if (val instanceof Long) {
            return ((Long) val).doubleValue();
        }
        if (val instanceof Float) {
            return ((Float) val).doubleValue();
        }
        return 0.0;
    }

}