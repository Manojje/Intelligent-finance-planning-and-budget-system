package com.finance.service;

import com.finance.config.AngelOneConfig;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client
        .HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AngelOnePortfolioService {

    private final AngelOneConfig angelOneConfig;
    private final AngelOneAuthService authService;
    private final RestTemplate restTemplate;

    // ==========================================
    // HOLDINGS CACHE
    // ✅ FIX — caches holdings per userId for
    // 30 seconds. Both /summary and /pnl call
    // getHoldings() concurrently, which was
    // causing two Angel One API calls in < 1s
    // and hitting the 403 rate limit.
    // Now the second call hits the cache.
    // ==========================================

    private final Map<Long, CachedHoldings>
            holdingsCache =
            new ConcurrentHashMap<>();

    private static class CachedHoldings {
        final Map<String, Object> data;
        final LocalDateTime fetchedAt;

        CachedHoldings(Map<String, Object> data) {
            this.data = data;
            this.fetchedAt = LocalDateTime.now();
        }

        boolean isExpired() {
            return LocalDateTime.now().isAfter(
                    fetchedAt.plusSeconds(30));
        }
    }

    // ==========================================
    // GET HOLDINGS — with 30s cache
    // ==========================================

    public Map<String, Object> getHoldings(
            String jwtToken) {
        return getHoldings(jwtToken, null);
    }

    public Map<String, Object> getHoldings(
            String jwtToken, Long userId) {

        // ✅ Check cache first if userId given
        if (userId != null) {
            CachedHoldings cached =
                    holdingsCache.get(userId);
            if (cached != null
                    && !cached.isExpired()) {
                System.out.println(
                        "📦 Holdings from cache "
                                + "userId: " + userId);
                return cached.data;
            }
        }

        try {
            HttpHeaders headers =
                    authService.buildHeaders(
                            jwtToken);
            HttpEntity<String> entity =
                    new HttpEntity<>(headers);

            System.out.println(
                    "📡 Calling Angel One "
                            + "holdings: "
                            + angelOneConfig
                            .getHoldingsUrl());

            ResponseEntity<Map> response =
                    restTemplate.exchange(
                            angelOneConfig
                                    .getHoldingsUrl(),
                            HttpMethod.GET,
                            entity,
                            Map.class);

            if (response.getStatusCode()
                    != HttpStatus.OK
                    || response.getBody()
                    == null) {
                System.err.println(
                        "❌ Angel One API "
                                + "HTTP error: "
                                + response.getStatusCode());
                return emptyHoldingsResult();
            }

            Map<String, Object> body =
                    response.getBody();
            System.out.println(
                    "📦 Holdings response: "
                            + body);

            boolean status = Boolean.TRUE
                    .equals(body.get("status"));

            if (!status) {
                System.err.println(
                        "❌ Angel One holdings "
                                + "error: "
                                + body.get("message")
                                + " | errorcode: "
                                + body.get("errorcode"));
                return emptyHoldingsResult();
            }

            Object dataObj = body.get("data");
            List<Map<String, Object>> holdings =
                    new ArrayList<>();

            if (dataObj instanceof List) {
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> raw =
                        (List<Map<String,
                                Object>>) dataObj;
                holdings = raw;
            } else if (dataObj instanceof Map) {
                @SuppressWarnings("unchecked")
                Map<String, Object> dataMap =
                        (Map<String, Object>)
                                dataObj;
                Object inner =
                        dataMap.get("holdings");
                if (inner instanceof List) {
                    @SuppressWarnings("unchecked")
                    List<Map<String, Object>> raw =
                            (List<Map<String,
                                    Object>>) inner;
                    holdings = raw;
                }
            }

            Map<String, Object> result =
                    processHoldings(holdings);

            // ✅ Store in cache
            if (userId != null) {
                holdingsCache.put(userId,
                        new CachedHoldings(result));
            }

            return result;

        } catch (HttpClientErrorException e) {
            System.err.println(
                    "❌ Angel One holdings HTTP "
                            + e.getStatusCode() + ": "
                            + e.getResponseBodyAsString());
            return emptyHoldingsResult();
        } catch (Exception e) {
            System.err.println(
                    "❌ Holdings exception: "
                            + e.getMessage());
            return emptyHoldingsResult();
        }
    }

    // ==========================================
    // EMPTY HOLDINGS RESULT
    // ==========================================

    private Map<String, Object>
    emptyHoldingsResult() {
        Map<String, Object> result =
                new HashMap<>();
        result.put("holdings",
                new ArrayList<>());
        result.put("totalHoldings",   0);
        result.put("totalInvested",   0.0);
        result.put("currentValue",    0.0);
        result.put("totalPnl",        0.0);
        result.put("totalPnlPercentage", 0.0);
        result.put("isProfitable",    false);
        result.put("totalDayChange",  0.0);
        result.put("dataSource",
                "ANGEL_ONE_LIVE");
        result.put("lastUpdated",
                LocalDateTime.now().toString());
        return result;
    }

    // ==========================================
    // PROCESS HOLDINGS DATA
    // ==========================================

    private Map<String, Object> processHoldings(
            List<Map<String, Object>> holdings) {

        if (holdings == null)
            holdings = new ArrayList<>();

        double totalInvested = 0;
        double currentValue  = 0;
        List<Map<String, Object>> processed =
                new ArrayList<>();

        for (Map<String, Object> holding
                : holdings) {

            Map<String, Object> h =
                    new HashMap<>();

            String symbol   = getString(
                    holding, "tradingsymbol");
            String exchange = getString(
                    holding, "exchange");
            int    quantity = getInt(
                    holding, "quantity");
            double avgPrice = getDouble(
                    holding, "averageprice");
            double ltp      = getDouble(
                    holding, "ltp");
            double close    = getDouble(
                    holding, "close");

            double invested  = avgPrice * quantity;
            double current   = ltp    * quantity;
            double pnl       = current - invested;
            double pnlPct    = invested > 0
                    ? (pnl / invested) * 100 : 0;
            double dayChange =
                    (ltp - close) * quantity;
            double dayPct    = close > 0
                    ? ((ltp - close)
                    / close) * 100 : 0;

            h.put("symbol",    symbol);
            h.put("stockName", getString(
                    holding, "symbolname"));
            h.put("exchange",  exchange);
            h.put("isin",      getString(
                    holding, "isin"));
            h.put("quantity",  quantity);
            h.put("averagePrice",  round(avgPrice));
            h.put("currentPrice",  round(ltp));
            h.put("closePrice",    round(close));
            h.put("investedValue", round(invested));
            h.put("currentValue",  round(current));
            h.put("pnl",           round(pnl));
            h.put("pnlPercentage", round(pnlPct));
            h.put("dayChange",     round(dayChange));
            h.put("dayChangePercentage",
                    round(dayPct));
            h.put("isProfitable",  pnl >= 0);
            h.put("isGainer",  dayChange >= 0);
            h.put("product",   getString(
                    holding, "product"));
            h.put("collateralType", getString(
                    holding, "collateraltype"));
            h.put("haircut",   getDouble(
                    holding, "haircut"));

            totalInvested += invested;
            currentValue  += current;
            processed.add(h);
        }

        double totalPnl = currentValue
                - totalInvested;
        double totalPnlPct = totalInvested > 0
                ? (totalPnl / totalInvested) * 100
                : 0;

        processed.sort((a, b) ->
                Double.compare(
                        getDoubleVal(b, "pnl"),
                        getDoubleVal(a, "pnl")));

        Map<String, Object> result =
                new HashMap<>();
        result.put("holdings",     processed);
        result.put("totalHoldings",
                processed.size());
        result.put("totalInvested",
                round(totalInvested));
        result.put("currentValue",
                round(currentValue));
        result.put("totalPnl",     round(totalPnl));
        result.put("totalPnlPercentage",
                round(totalPnlPct));
        result.put("isProfitable", totalPnl >= 0);
        result.put("totalDayChange",
                round(processed.stream()
                        .mapToDouble(h ->
                                getDoubleVal(
                                        h,
                                        "dayChange"))
                        .sum()));
        result.put("dataSource",
                "ANGEL_ONE_LIVE");
        result.put("lastUpdated",
                LocalDateTime.now().toString());
        return result;
    }

    // ==========================================
    // GET POSITIONS (Intraday)
    // ==========================================

    public Map<String, Object> getPositions(
            String jwtToken) {
        try {
            HttpHeaders headers =
                    authService.buildHeaders(
                            jwtToken);
            HttpEntity<String> entity =
                    new HttpEntity<>(headers);

            ResponseEntity<Map> response =
                    restTemplate.exchange(
                            angelOneConfig
                                    .getPositionsUrl(),
                            HttpMethod.GET,
                            entity,
                            Map.class);

            if (response.getStatusCode()
                    == HttpStatus.OK
                    && response.getBody() != null) {

                Map<String, Object> body =
                        response.getBody();
                boolean status = Boolean.TRUE
                        .equals(body.get("status"));

                if (status) {
                    @SuppressWarnings("unchecked")
                    List<Map<String, Object>>
                            positions =
                            (List<Map<String,
                                    Object>>)
                                    body.get("data");
                    return processPositions(
                            positions);
                }
                System.err.println(
                        "❌ Positions error: "
                                + body.get("message"));
                return emptyPositionsResult();
            }
            return emptyPositionsResult();

        } catch (HttpClientErrorException e) {
            System.err.println(
                    "❌ Positions HTTP "
                            + e.getStatusCode() + ": "
                            + e.getResponseBodyAsString());
            return emptyPositionsResult();
        } catch (Exception e) {
            System.err.println(
                    "❌ Positions exception: "
                            + e.getMessage());
            return emptyPositionsResult();
        }
    }

    private Map<String, Object>
    emptyPositionsResult() {
        Map<String, Object> r = new HashMap<>();
        r.put("positions",     new ArrayList<>());
        r.put("totalPositions", 0);
        r.put("totalPnl",       0.0);
        r.put("isProfitable",   false);
        r.put("lastUpdated",
                LocalDateTime.now().toString());
        return r;
    }

    private Map<String, Object> processPositions(
            List<Map<String, Object>> positions) {

        if (positions == null)
            positions = new ArrayList<>();

        List<Map<String, Object>> processed =
                new ArrayList<>();
        double totalPnl = 0;

        for (Map<String, Object> pos : positions) {
            Map<String, Object> p = new HashMap<>();
            int    buyQty  = getInt(pos, "buyqty");
            int    sellQty = getInt(pos, "sellqty");
            int    netQty  = getInt(pos, "netqty");
            double avgBuy  = getDouble(
                    pos, "avgbuypriceToday");
            double ltp     = getDouble(pos, "ltp");
            double realised = getDouble(
                    pos, "realisedpnl");
            double unrealised = getDouble(
                    pos, "unrealisedpnl");
            double pnl = realised + unrealised;

            p.put("symbol",    getString(
                    pos, "tradingsymbol"));
            p.put("exchange",  getString(
                    pos, "exchange"));
            p.put("product",   getString(
                    pos, "producttype"));
            p.put("buyQuantity",  buyQty);
            p.put("sellQuantity", sellQty);
            p.put("netQuantity",  netQty);
            p.put("avgBuyPrice",  round(avgBuy));
            p.put("ltp",          round(ltp));
            p.put("realisedPnl",  round(realised));
            p.put("unrealisedPnl",
                    round(unrealised));
            p.put("totalPnl",     round(pnl));
            p.put("isProfitable", pnl >= 0);

            totalPnl += pnl;
            processed.add(p);
        }

        Map<String, Object> result =
                new HashMap<>();
        result.put("positions",    processed);
        result.put("totalPositions",
                processed.size());
        result.put("totalPnl",     round(totalPnl));
        result.put("isProfitable", totalPnl >= 0);
        result.put("lastUpdated",
                LocalDateTime.now().toString());
        return result;
    }

    // ==========================================
    // GET FUNDS & MARGINS
    // ==========================================

    public Map<String, Object> getFunds(
            String jwtToken) {
        try {
            HttpHeaders headers =
                    authService.buildHeaders(
                            jwtToken);
            HttpEntity<String> entity =
                    new HttpEntity<>(headers);

            ResponseEntity<Map> response =
                    restTemplate.exchange(
                            angelOneConfig
                                    .getFundsUrl(),
                            HttpMethod.GET,
                            entity,
                            Map.class);

            if (response.getStatusCode()
                    == HttpStatus.OK
                    && response.getBody() != null) {

                Map<String, Object> body =
                        response.getBody();
                if (Boolean.TRUE.equals(
                        body.get("status"))) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> data =
                            (Map<String, Object>)
                                    body.get("data");
                    return processFunds(data);
                }
                System.err.println(
                        "❌ Funds error: "
                                + body.get("message"));
            }
            return new HashMap<>();

        } catch (HttpClientErrorException e) {
            System.err.println(
                    "❌ Funds HTTP "
                            + e.getStatusCode() + ": "
                            + e.getResponseBodyAsString());
            return new HashMap<>();
        } catch (Exception e) {
            System.err.println(
                    "❌ Funds exception: "
                            + e.getMessage());
            return new HashMap<>();
        }
    }

    private Map<String, Object> processFunds(
            Map<String, Object> data) {
        Map<String, Object> result =
                new HashMap<>();
        if (data == null) return result;

        result.put("availableCash",
                getDouble(data, "availablecash"));
        result.put("availableIntraday",
                getDouble(data,
                        "availableintradaypauseamount"));
        result.put("usedMargin",
                getDouble(data, "utilisedamount"));
        result.put("totalBalance",
                getDouble(data, "net"));
        result.put("collateral",
                getDouble(data, "collateral"));
        result.put("mToPnL",
                getDouble(data,
                        "m2munrealisedpnl")
                        + getDouble(data,
                        "m2mrealisedpnl"));
        result.put("lastUpdated",
                LocalDateTime.now().toString());
        return result;
    }

    // ==========================================
    // GET COMPLETE PORTFOLIO SUMMARY
    // ✅ Passes userId to use cache
    // ==========================================

    public Map<String, Object>
    getPortfolioSummary(
            String jwtToken, Long userId) {

        Map<String, Object> summary =
                new HashMap<>();

        try {
            // ✅ Uses cache via userId
            Map<String, Object> holdings =
                    getHoldings(jwtToken, userId);
            summary.put("holdings", holdings);
            summary.put("totalInvested",
                    holdings.get("totalInvested"));
            summary.put("currentValue",
                    holdings.get("currentValue"));
            summary.put("totalPnl",
                    holdings.get("totalPnl"));
            summary.put("totalPnlPercentage",
                    holdings.get(
                            "totalPnlPercentage"));
        } catch (Exception e) {
            System.err.println(
                    "❌ Summary holdings: "
                            + e.getMessage());
            summary.put("holdings",
                    emptyHoldingsResult());
            summary.put("totalInvested", 0.0);
            summary.put("currentValue",  0.0);
            summary.put("totalPnl",      0.0);
        }

        try {
            Map<String, Object> positions =
                    getPositions(jwtToken);
            summary.put("positions", positions);
            summary.put("intradayPnl",
                    positions.get("totalPnl"));
        } catch (Exception e) {
            System.err.println(
                    "❌ Summary positions: "
                            + e.getMessage());
            summary.put("positions",
                    emptyPositionsResult());
        }

        try {
            Map<String, Object> funds =
                    getFunds(jwtToken);
            summary.put("funds", funds);
            summary.put("availableCash",
                    funds.getOrDefault(
                            "availableCash", 0.0));
        } catch (Exception e) {
            System.err.println(
                    "❌ Summary funds: "
                            + e.getMessage());
            summary.put("funds", new HashMap<>());
            summary.put("availableCash", 0.0);
        }

        summary.put("dataSource",
                "ANGEL_ONE_LIVE");
        summary.put("lastUpdated",
                LocalDateTime.now().toString());
        return summary;
    }

    // Backwards-compatible overload
    public Map<String, Object>
    getPortfolioSummary(String jwtToken) {
        return getPortfolioSummary(jwtToken, null);
    }

    // ==========================================
    // GET PROFIT & LOSS
    // ✅ Passes userId to use cache
    // ==========================================

    public Map<String, Object> getProfitLoss(
            String jwtToken, Long userId) {

        // ✅ Uses cache via userId
        Map<String, Object> holdings =
                getHoldings(jwtToken, userId);

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> holdingsList =
                (List<Map<String, Object>>)
                        holdings.getOrDefault(
                                "holdings",
                                new ArrayList<>());

        if (holdingsList == null)
            holdingsList = new ArrayList<>();

        List<Map<String, Object>> gainers =
                holdingsList.stream()
                        .filter(h ->
                                getDoubleVal(
                                        h, "pnl") > 0)
                        .sorted((a, b) ->
                                Double.compare(
                                        getDoubleVal(b,
                                                "pnlPercentage"),
                                        getDoubleVal(a,
                                                "pnlPercentage")))
                        .limit(5)
                        .collect(Collectors.toList());

        List<Map<String, Object>> losers =
                holdingsList.stream()
                        .filter(h ->
                                getDoubleVal(
                                        h, "pnl") < 0)
                        .sorted((a, b) ->
                                Double.compare(
                                        getDoubleVal(a,
                                                "pnlPercentage"),
                                        getDoubleVal(b,
                                                "pnlPercentage")))
                        .limit(5)
                        .collect(Collectors.toList());

        double totalGain = gainers.stream()
                .mapToDouble(h ->
                        getDoubleVal(h, "pnl"))
                .sum();
        double totalLoss = losers.stream()
                .mapToDouble(h ->
                        getDoubleVal(h, "pnl"))
                .sum();

        Map<String, Object> result =
                new HashMap<>();
        result.put("totalInvested",
                holdings.getOrDefault(
                        "totalInvested", 0.0));
        result.put("currentValue",
                holdings.getOrDefault(
                        "currentValue", 0.0));
        result.put("netPnl",
                holdings.getOrDefault(
                        "totalPnl", 0.0));
        result.put("netPnlPercentage",
                holdings.getOrDefault(
                        "totalPnlPercentage", 0.0));
        result.put("totalGain",  round(totalGain));
        result.put("totalLoss",  round(totalLoss));
        result.put("gainersCount", gainers.size());
        result.put("losersCount",  losers.size());
        result.put("topGainers",   gainers);
        result.put("topLosers",    losers);
        result.put("allHoldings",  holdingsList);
        result.put("dataSource",   "ANGEL_ONE_LIVE");
        return result;
    }

    // Backwards-compatible overload
    public Map<String, Object> getProfitLoss(
            String jwtToken) {
        return getProfitLoss(jwtToken, null);
    }

    // ==========================================
    // GET GOAL PROGRESS
    // ==========================================

    public Map<String, Object> getGoalProgress(
            String jwtToken,
            double goalTarget,
            double goalSavings,
            String goalName) {

        Map<String, Object> holdings =
                getHoldings(jwtToken);

        double portfolioValue = getDoubleVal(
                holdings, "currentValue");
        double totalInvested  = getDoubleVal(
                holdings, "totalInvested");
        double portfolioPnl   = getDoubleVal(
                holdings, "totalPnl");

        double totalTowardsGoal =
                goalSavings + portfolioValue;
        double progressPct = goalTarget > 0
                ? (totalTowardsGoal
                / goalTarget) * 100 : 0;
        double remaining = Math.max(
                goalTarget - totalTowardsGoal, 0);

        String status;
        if      (progressPct >= 100)
            status = "GOAL_ACHIEVED";
        else if (progressPct >= 75)
            status = "ALMOST_THERE";
        else if (progressPct >= 50)
            status = "HALFWAY";
        else if (progressPct >= 25)
            status = "IN_PROGRESS";
        else
            status = "JUST_STARTED";

        Map<String, Object> result =
                new HashMap<>();
        result.put("goalName",    goalName);
        result.put("goalTarget",  goalTarget);
        result.put("goalSavings", goalSavings);
        result.put("portfolioValue",
                round(portfolioValue));
        result.put("portfolioInvested",
                round(totalInvested));
        result.put("portfolioPnl",
                round(portfolioPnl));
        result.put("totalTowardsGoal",
                round(totalTowardsGoal));
        result.put("progressPercentage",
                round(progressPct));
        result.put("remainingAmount",
                round(remaining));
        result.put("status",  status);
        result.put("dataSource", "ANGEL_ONE_LIVE");
        return result;
    }

    // ==========================================
    // HELPERS
    // ==========================================

    private String getString(
            Map<String, Object> map, String key) {
        Object val = map.get(key);
        return val != null ? val.toString() : "";
    }

    private double getDouble(
            Map<String, Object> map, String key) {
        Object val = map.get(key);
        if (val instanceof Double)
            return (Double) val;
        if (val instanceof Integer)
            return ((Integer) val).doubleValue();
        if (val instanceof Long)
            return ((Long) val).doubleValue();
        if (val instanceof String) {
            try {
                return Double.parseDouble(
                        (String) val);
            } catch (NumberFormatException e) {
                return 0.0;
            }
        }
        return 0.0;
    }

    private int getInt(
            Map<String, Object> map, String key) {
        Object val = map.get(key);
        if (val instanceof Integer)
            return (Integer) val;
        if (val instanceof Long)
            return ((Long) val).intValue();
        if (val instanceof String) {
            try {
                return Integer.parseInt(
                        (String) val);
            } catch (NumberFormatException e) {
                return 0;
            }
        }
        return 0;
    }

    private double getDoubleVal(
            Map<String, Object> map, String key) {
        return getDouble(map, key);
    }

    private double round(double val) {
        return Math.round(val * 100.0) / 100.0;
    }
}