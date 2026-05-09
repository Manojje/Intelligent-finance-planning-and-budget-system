package com.finance.service;

import com.finance.config.AngelOneConfig;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AngelOneMarketService {

    private final AngelOneConfig angelOneConfig;
    private final AngelOneAuthService authService;
    private final RestTemplate restTemplate;

    // ==========================================
    // GET LIVE MARKET QUOTE
    // ==========================================

    public Map<String, Object> getLiveQuote(
            String jwtToken,
            String exchange,
            String symbolToken) {
        try {
            HttpHeaders headers =
                    authService.buildHeaders(
                            jwtToken);

            // Build request body
            Map<String, Object> requestBody =
                    new HashMap<>();
            requestBody.put("mode", "FULL");

            Map<String, List<String>> exchangeTokens
                    = new HashMap<>();
            exchangeTokens.put(
                    exchange.toUpperCase(),
                    List.of(symbolToken));
            requestBody.put("exchangeTokens",
                    exchangeTokens);

            HttpEntity<Map<String, Object>> entity =
                    new HttpEntity<>(
                            requestBody, headers);

            ResponseEntity<Map> response =
                    restTemplate.exchange(
                            angelOneConfig
                                    .getMarketDataUrl(),
                            HttpMethod.POST,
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
                    return processQuoteData(
                            body, exchange,
                            symbolToken);
                }
                throw new RuntimeException(
                        "Quote fetch failed: "
                                + body.get("message"));
            }
            throw new RuntimeException(
                    "Market API error");

        } catch (Exception e) {
            throw new RuntimeException(
                    "Failed to fetch quote: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // GET MULTIPLE QUOTES
    // ==========================================

    public Map<String, Object> getMultipleQuotes(
            String jwtToken,
            Map<String, List<String>>
                    exchangeTokens) {
        try {
            HttpHeaders headers =
                    authService.buildHeaders(
                            jwtToken);

            Map<String, Object> requestBody =
                    new HashMap<>();
            requestBody.put("mode", "LTP");
            requestBody.put("exchangeTokens",
                    exchangeTokens);

            HttpEntity<Map<String, Object>> entity =
                    new HttpEntity<>(
                            requestBody, headers);

            ResponseEntity<Map> response =
                    restTemplate.exchange(
                            angelOneConfig
                                    .getMarketDataUrl(),
                            HttpMethod.POST,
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
                    return processMultipleQuotes(
                            body);
                }
                throw new RuntimeException(
                        "Quotes fetch failed: "
                                + body.get("message"));
            }
            throw new RuntimeException(
                    "Market API error");

        } catch (Exception e) {
            throw new RuntimeException(
                    "Failed to fetch quotes: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // GET HISTORICAL CANDLE DATA
    // ==========================================

    public Map<String, Object> getHistoricalData(
            String jwtToken,
            String exchange,
            String symbolToken,
            String interval,
            String fromDate,
            String toDate) {
        try {
            HttpHeaders headers =
                    authService.buildHeaders(
                            jwtToken);

            Map<String, Object> requestBody =
                    new HashMap<>();
            requestBody.put("exchange",
                    exchange.toUpperCase());
            requestBody.put("symboltoken",
                    symbolToken);
            requestBody.put("interval",
                    interval.toUpperCase());
            requestBody.put("fromdate", fromDate);
            requestBody.put("todate", toDate);

            HttpEntity<Map<String, Object>> entity =
                    new HttpEntity<>(
                            requestBody, headers);

            ResponseEntity<Map> response =
                    restTemplate.exchange(
                            angelOneConfig
                                    .getHistoricalDataUrl(),
                            HttpMethod.POST,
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
                    return processHistoricalData(
                            body, symbolToken,
                            interval);
                }
                throw new RuntimeException(
                        "Historical data failed: "
                                + body.get("message"));
            }
            throw new RuntimeException(
                    "Historical API error");

        } catch (Exception e) {
            throw new RuntimeException(
                    "Failed to fetch history: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // GET MARKET INDICES
    // (Nifty 50, Sensex, Bank Nifty)
    // ==========================================

    public Map<String, Object> getMarketIndices(
            String jwtToken) {
        try {
            // Index tokens
            Map<String, List<String>>
                    exchangeTokens = new HashMap<>();

            // NSE indices
            exchangeTokens.put("NSE",
                    Arrays.asList(
                            "26000", // Nifty 50
                            "26009", // Bank Nifty
                            "26037"  // Nifty IT
                    ));

            // BSE indices
            exchangeTokens.put("BSE",
                    Arrays.asList(
                            "1"      // Sensex
                    ));

            Map<String, Object> quotes =
                    getMultipleQuotes(
                            jwtToken,
                            exchangeTokens);

            Map<String, Object> result =
                    new HashMap<>();
            result.put("indices", quotes);
            result.put("timestamp",
                    LocalDateTime.now()
                            .toString());
            return result;

        } catch (Exception e) {
            throw new RuntimeException(
                    "Failed to fetch indices: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // SEARCH SCRIP
    // ==========================================

    public Map<String, Object> searchScrip(
            String jwtToken,
            String exchange,
            String searchTerm) {
        try {
            HttpHeaders headers =
                    authService.buildHeaders(
                            jwtToken);

            Map<String, Object> requestBody =
                    new HashMap<>();
            requestBody.put("exchange",
                    exchange.toUpperCase());
            requestBody.put("searchscrip",
                    searchTerm.toUpperCase());

            HttpEntity<Map<String, Object>> entity =
                    new HttpEntity<>(
                            requestBody, headers);

            ResponseEntity<Map> response =
                    restTemplate.exchange(
                            angelOneConfig
                                    .getSearchScripUrl(),
                            HttpMethod.POST,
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
                            scripData =
                            (List<Map<String,
                                    Object>>)
                                    body.get("data");

                    Map<String, Object> result =
                            new HashMap<>();
                    result.put("results",
                            scripData != null
                                    ? scripData
                                    : new ArrayList<>());
                    result.put("count",
                            scripData != null
                                    ? scripData
                                    .size()
                                    : 0);
                    return result;
                }
            }
            throw new RuntimeException(
                    "Search failed");

        } catch (Exception e) {
            throw new RuntimeException(
                    "Scrip search failed: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // GET STOCK PERFORMANCE (1D, 1W, 1M, 1Y)
    // ==========================================

    public Map<String, Object> getStockPerformance(
            String jwtToken,
            String exchange,
            String symbolToken,
            String stockSymbol) {

        Map<String, Object> performance =
                new HashMap<>();
        DateTimeFormatter formatter =
                DateTimeFormatter.ofPattern(
                        "yyyy-MM-dd HH:mm");
        LocalDateTime now = LocalDateTime.now();

        // Periods to fetch
        String[][] periods = {
                {"ONE_DAY",
                        now.minusDays(1)
                                .format(formatter),
                        now.format(formatter)},
                {"ONE_WEEK",
                        now.minusWeeks(1)
                                .format(formatter),
                        now.format(formatter)},
                {"ONE_MONTH",
                        now.minusMonths(1)
                                .format(formatter),
                        now.format(formatter)},
                {"THREE_MONTHS",
                        now.minusMonths(3)
                                .format(formatter),
                        now.format(formatter)},
                {"ONE_YEAR",
                        now.minusYears(1)
                                .format(formatter),
                        now.format(formatter)}
        };

        String[] intervals = {
                "FIVE_MINUTE",
                "THIRTY_MINUTE",
                "ONE_DAY",
                "ONE_DAY",
                "ONE_WEEK"
        };

        for (int i = 0; i < periods.length; i++) {
            try {
                Map<String, Object> data =
                        getHistoricalData(
                                jwtToken,
                                exchange,
                                symbolToken,
                                intervals[i],
                                periods[i][1],
                                periods[i][2]);

                performance.put(
                        periods[i][0], data);
            } catch (Exception e) {
                performance.put(
                        periods[i][0],
                        Map.of("error",
                                e.getMessage()));
            }
        }

        performance.put("symbol", stockSymbol);
        performance.put("symbolToken",
                symbolToken);
        performance.put("exchange", exchange);
        return performance;
    }

    // ==========================================
    // GET TOP GAINERS & LOSERS
    // ==========================================

    public Map<String, Object> getTopMovers(
            String jwtToken,
            List<Map<String, Object>> holdings) {

        // Build exchange token map from holdings
        Map<String, List<String>> exchangeTokens =
                new HashMap<>();

        for (Map<String, Object> holding :
                holdings) {
            String exchange = getString(
                    holding, "exchange");
            String token = getString(
                    holding, "symboltoken");

            if (!token.isEmpty()) {
                exchangeTokens
                        .computeIfAbsent(
                                exchange,
                                k -> new ArrayList<>())
                        .add(token);
            }
        }

        if (exchangeTokens.isEmpty()) {
            Map<String, Object> empty =
                    new HashMap<>();
            empty.put("gainers",
                    new ArrayList<>());
            empty.put("losers",
                    new ArrayList<>());
            return empty;
        }

        try {
            Map<String, Object> quotes =
                    getMultipleQuotes(
                            jwtToken,
                            exchangeTokens);

            // Process and sort
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> quoteList =
                    (List<Map<String, Object>>)
                            quotes.getOrDefault(
                                    "quotes",
                                    new ArrayList<>());

            List<Map<String, Object>> gainers =
                    new ArrayList<>();
            List<Map<String, Object>> losers =
                    new ArrayList<>();

            for (Map<String, Object> quote :
                    quoteList) {
                double changePct = getDouble(
                        quote,
                        "percentChange");
                if (changePct > 0) {
                    gainers.add(quote);
                } else if (changePct < 0) {
                    losers.add(quote);
                }
            }

            gainers.sort((a, b) ->
                    Double.compare(
                            getDouble(b,
                                    "percentChange"),
                            getDouble(a,
                                    "percentChange")));
            losers.sort((a, b) ->
                    Double.compare(
                            getDouble(a,
                                    "percentChange"),
                            getDouble(b,
                                    "percentChange")));

            Map<String, Object> result =
                    new HashMap<>();
            result.put("gainers",
                    gainers.size() > 5
                            ? gainers
                            .subList(0, 5)
                            : gainers);
            result.put("losers",
                    losers.size() > 5
                            ? losers
                            .subList(0, 5)
                            : losers);
            return result;

        } catch (Exception e) {
            Map<String, Object> empty =
                    new HashMap<>();
            empty.put("gainers",
                    new ArrayList<>());
            empty.put("losers",
                    new ArrayList<>());
            empty.put("error", e.getMessage());
            return empty;
        }
    }

    // ==========================================
    // PROCESS QUOTE DATA
    // ==========================================

    @SuppressWarnings("unchecked")
    private Map<String, Object> processQuoteData(
            Map<String, Object> body,
            String exchange,
            String symbolToken) {

        Map<String, Object> data =
                (Map<String, Object>)
                        body.get("data");
        if (data == null) return new HashMap<>();

        Map<String, Object> fetched =
                (Map<String, Object>)
                        data.get("fetched");
        if (fetched == null) return new HashMap<>();

        List<Map<String, Object>> quotes =
                (List<Map<String, Object>>)
                        fetched.get(exchange);
        if (quotes == null || quotes.isEmpty()) {
            return new HashMap<>();
        }

        Map<String, Object> quote =
                quotes.get(0);
        Map<String, Object> result =
                new HashMap<>();

        double ltp = getDouble(quote, "ltp");
        double open = getDouble(quote, "open");
        double high = getDouble(quote, "high");
        double low = getDouble(quote, "low");
        double close = getDouble(quote, "close");
        double change = ltp - close;
        double changePct = close > 0
                ? (change / close) * 100 : 0;

        result.put("symbol",
                getString(quote,
                        "tradingSymbol"));
        result.put("exchange", exchange);
        result.put("symbolToken", symbolToken);
        result.put("ltp",
                Math.round(ltp * 100.0) / 100.0);
        result.put("open",
                Math.round(open * 100.0) / 100.0);
        result.put("high",
                Math.round(high * 100.0) / 100.0);
        result.put("low",
                Math.round(low * 100.0) / 100.0);
        result.put("close",
                Math.round(close * 100.0) / 100.0);
        result.put("change",
                Math.round(change * 100.0)
                        / 100.0);
        result.put("percentChange",
                Math.round(changePct * 100.0)
                        / 100.0);
        result.put("volume",
                getDouble(quote,
                        "tradeVolume"));
        result.put("weekHigh52",
                getDouble(quote,
                        "fiftyTwoWeekHighPrice"));
        result.put("weekLow52",
                getDouble(quote,
                        "fiftyTwoWeekLowPrice"));
        result.put("isGainer", change >= 0);
        result.put("timestamp",
                LocalDateTime.now().toString());
        return result;
    }

    // ==========================================
    // PROCESS MULTIPLE QUOTES
    // ==========================================

    @SuppressWarnings("unchecked")
    private Map<String, Object>
    processMultipleQuotes(
            Map<String, Object> body) {

        Map<String, Object> data =
                (Map<String, Object>)
                        body.get("data");
        Map<String, Object> result =
                new HashMap<>();

        if (data == null) return result;

        Map<String, Object> fetched =
                (Map<String, Object>)
                        data.get("fetched");
        if (fetched == null) return result;

        List<Map<String, Object>> allQuotes =
                new ArrayList<>();

        for (Map.Entry<String, Object> entry :
                fetched.entrySet()) {
            List<Map<String, Object>> quotes =
                    (List<Map<String, Object>>)
                            entry.getValue();
            if (quotes != null) {
                allQuotes.addAll(quotes);
            }
        }

        result.put("quotes", allQuotes);
        result.put("count", allQuotes.size());
        result.put("timestamp",
                LocalDateTime.now().toString());
        return result;
    }

    // ==========================================
    // PROCESS HISTORICAL DATA
    // ==========================================

    @SuppressWarnings("unchecked")
    private Map<String, Object>
    processHistoricalData(
            Map<String, Object> body,
            String symbolToken,
            String interval) {

        List<List<Object>> candles =
                (List<List<Object>>)
                        body.get("data");

        List<Map<String, Object>> candleList =
                new ArrayList<>();

        if (candles != null) {
            for (List<Object> candle : candles) {
                if (candle.size() >= 6) {
                    Map<String, Object> c =
                            new HashMap<>();
                    c.put("timestamp",
                            candle.get(0));
                    c.put("open", candle.get(1));
                    c.put("high", candle.get(2));
                    c.put("low", candle.get(3));
                    c.put("close", candle.get(4));
                    c.put("volume", candle.get(5));
                    candleList.add(c);
                }
            }
        }

        // Calculate price change
        double firstClose = candleList.isEmpty()
                ? 0
                : getDouble(
                candleList.get(0),
                "open");
        double lastClose = candleList.isEmpty()
                ? 0
                : getDouble(
                candleList.get(
                        candleList.size()
                                - 1),
                "close");
        double priceChange =
                lastClose - firstClose;
        double priceChangePct =
                firstClose > 0
                        ? (priceChange
                        / firstClose)
                        * 100
                        : 0;

        Map<String, Object> result =
                new HashMap<>();
        result.put("candles", candleList);
        result.put("candleCount",
                candleList.size());
        result.put("interval", interval);
        result.put("symbolToken", symbolToken);
        result.put("priceChange",
                Math.round(
                        priceChange * 100.0)
                        / 100.0);
        result.put("priceChangePercentage",
                Math.round(
                        priceChangePct * 100.0)
                        / 100.0);
        result.put("isPositive",
                priceChange >= 0);
        return result;
    }

    // ==========================================
    // HELPERS
    // ==========================================

    private String getString(
            Map<String, Object> map,
            String key) {
        Object val = map.get(key);
        return val != null
                ? val.toString() : "";
    }

    private double getDouble(
            Map<String, Object> map,
            String key) {
        Object val = map.get(key);
        if (val instanceof Double)
            return (Double) val;
        if (val instanceof Integer)
            return ((Integer) val).doubleValue();
        if (val instanceof Long)
            return ((Long) val).doubleValue();
        if (val instanceof Float)
            return ((Float) val).doubleValue();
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
}