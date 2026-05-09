package com.finance.service;

import com.finance.config.AngelOneConfig;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AngelOneOrderService {

    private final AngelOneConfig angelOneConfig;
    private final AngelOneAuthService authService;
    private final RestTemplate restTemplate;

    // ==========================================
    // GET ORDER BOOK
    // ==========================================

    public Map<String, Object> getOrderBook(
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
                                    .getOrderBookUrl(),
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
                            orders =
                            (List<Map<String,
                                    Object>>)
                                    body.get("data");
                    return processOrderBook(
                            orders);
                }
                throw new RuntimeException(
                        "Order book failed: "
                                + body.get("message"));
            }
            throw new RuntimeException(
                    "Angel One API error");

        } catch (Exception e) {
            throw new RuntimeException(
                    "Failed to fetch orders: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // GET TRADE BOOK
    // ==========================================

    public Map<String, Object> getTradeBook(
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
                                    .getTradeBookUrl(),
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
                            trades =
                            (List<Map<String,
                                    Object>>)
                                    body.get("data");
                    return processTradeBook(
                            trades);
                }
                throw new RuntimeException(
                        "Trade book failed: "
                                + body.get("message"));
            }
            throw new RuntimeException(
                    "Angel One API error");

        } catch (Exception e) {
            throw new RuntimeException(
                    "Failed to fetch trades: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // PLACE ORDER
    // ==========================================

    public Map<String, Object> placeOrder(
            String jwtToken,
            String symbol,
            String symbolToken,
            String exchange,
            String transactionType,
            int quantity,
            double price,
            String productType,
            String orderType) {
        try {
            HttpHeaders headers =
                    authService.buildHeaders(
                            jwtToken);

            Map<String, Object> orderRequest =
                    new HashMap<>();
            orderRequest.put("variety", "NORMAL");
            orderRequest.put("tradingsymbol",
                    symbol.toUpperCase());
            orderRequest.put("symboltoken",
                    symbolToken);
            orderRequest.put("transactiontype",
                    transactionType.toUpperCase());
            orderRequest.put("exchange",
                    exchange.toUpperCase());
            orderRequest.put("ordertype",
                    orderType.toUpperCase());
            orderRequest.put("producttype",
                    productType.toUpperCase());
            orderRequest.put("duration",
                    "DAY");
            orderRequest.put("price",
                    String.valueOf(price));
            orderRequest.put("squareoff", "0");
            orderRequest.put("stoploss", "0");
            orderRequest.put("quantity",
                    String.valueOf(quantity));

            HttpEntity<Map<String, Object>> entity =
                    new HttpEntity<>(
                            orderRequest, headers);

            ResponseEntity<Map> response =
                    restTemplate.exchange(
                            angelOneConfig
                                    .getPlaceOrderUrl(),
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
                    Map<String, Object> data =
                            (Map<String, Object>)
                                    body.get("data");

                    Map<String, Object> result =
                            new HashMap<>();
                    result.put("success", true);
                    result.put("message",
                            "Order placed "
                                    + "successfully");
                    result.put("orderId",
                            data != null
                                    ? data.get(
                                    "orderid")
                                    : null);
                    result.put("symbol", symbol);
                    result.put("quantity",
                            quantity);
                    result.put("price", price);
                    result.put("transactionType",
                            transactionType);
                    result.put("timestamp",
                            LocalDateTime.now()
                                    .toString());
                    return result;
                }
                throw new RuntimeException(
                        "Order failed: "
                                + body.get("message"));
            }
            throw new RuntimeException(
                    "Order API error");

        } catch (Exception e) {
            throw new RuntimeException(
                    "Failed to place order: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // CANCEL ORDER
    // ==========================================

    public Map<String, Object> cancelOrder(
            String jwtToken,
            String orderId,
            String variety) {
        try {
            HttpHeaders headers =
                    authService.buildHeaders(
                            jwtToken);

            Map<String, Object> cancelRequest =
                    new HashMap<>();
            cancelRequest.put("variety",
                    variety != null
                            ? variety : "NORMAL");
            cancelRequest.put("orderid", orderId);

            HttpEntity<Map<String, Object>> entity =
                    new HttpEntity<>(
                            cancelRequest, headers);

            ResponseEntity<Map> response =
                    restTemplate.exchange(
                            angelOneConfig
                                    .getCancelOrderUrl(),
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

                Map<String, Object> result =
                        new HashMap<>();
                result.put("success", status);
                result.put("orderId", orderId);
                result.put("message",
                        status
                                ? "Order cancelled"
                                : body.get(
                                "message"));
                return result;
            }
            throw new RuntimeException(
                    "Cancel API error");

        } catch (Exception e) {
            throw new RuntimeException(
                    "Failed to cancel order: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // GET ORDER DETAILS
    // ==========================================

    public Map<String, Object> getOrderDetails(
            String jwtToken,
            String orderId) {
        try {
            HttpHeaders headers =
                    authService.buildHeaders(
                            jwtToken);
            HttpEntity<String> entity =
                    new HttpEntity<>(headers);

            ResponseEntity<Map> response =
                    restTemplate.exchange(
                            angelOneConfig
                                    .getIndividualOrderUrl()
                                    + orderId,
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
                    return body;
                }
                throw new RuntimeException(
                        "Order details failed");
            }
            throw new RuntimeException(
                    "Order details API error");

        } catch (Exception e) {
            throw new RuntimeException(
                    "Failed to get order details: "
                            + e.getMessage());
        }
    }

    // ==========================================
    // PROCESS ORDER BOOK
    // ==========================================

    private Map<String, Object> processOrderBook(
            List<Map<String, Object>> orders) {

        if (orders == null) {
            orders = new ArrayList<>();
        }

        List<Map<String, Object>> processed =
                new ArrayList<>();

        for (Map<String, Object> order : orders) {
            Map<String, Object> o =
                    new HashMap<>();

            o.put("orderId",
                    getString(order, "orderid"));
            o.put("symbol",
                    getString(order,
                            "tradingsymbol"));
            o.put("exchange",
                    getString(order, "exchange"));
            o.put("transactionType",
                    getString(order,
                            "transactiontype"));
            o.put("productType",
                    getString(order,
                            "producttype"));
            o.put("orderType",
                    getString(order,
                            "ordertype"));
            o.put("quantity",
                    getInt(order, "quantity"));
            o.put("filledQuantity",
                    getInt(order,
                            "filledshares"));
            o.put("price",
                    getDouble(order, "price"));
            o.put("averagePrice",
                    getDouble(order,
                            "averageprice"));
            o.put("status",
                    getString(order,
                            "orderstatus"));
            o.put("orderTime",
                    getString(order,
                            "updatetime"));
            o.put("variety",
                    getString(order, "variety"));
            o.put("isBuy",
                    "BUY".equalsIgnoreCase(
                            getString(order,
                                    "transactiontype")));
            processed.add(o);
        }

        // Separate by status
        List<Map<String, Object>> pending =
                processed.stream()
                        .filter(o -> "open"
                                .equalsIgnoreCase(
                                        getString(o,
                                                "status"))
                                || "trigger pending"
                                .equalsIgnoreCase(
                                        getString(o,
                                                "status")))
                        .collect(Collectors.toList());

        List<Map<String, Object>> completed =
                processed.stream()
                        .filter(o -> "complete"
                                .equalsIgnoreCase(
                                        getString(o,
                                                "status")))
                        .collect(Collectors.toList());

        List<Map<String, Object>> rejected =
                processed.stream()
                        .filter(o -> "rejected"
                                .equalsIgnoreCase(
                                        getString(o,
                                                "status")))
                        .collect(Collectors.toList());

        Map<String, Object> result =
                new HashMap<>();
        result.put("allOrders", processed);
        result.put("totalOrders",
                processed.size());
        result.put("pendingOrders", pending);
        result.put("completedOrders", completed);
        result.put("rejectedOrders", rejected);
        result.put("pendingCount",
                pending.size());
        result.put("completedCount",
                completed.size());
        result.put("rejectedCount",
                rejected.size());
        result.put("lastUpdated",
                LocalDateTime.now().toString());
        return result;
    }

    // ==========================================
    // PROCESS TRADE BOOK
    // ==========================================

    private Map<String, Object> processTradeBook(
            List<Map<String, Object>> trades) {

        if (trades == null) {
            trades = new ArrayList<>();
        }

        List<Map<String, Object>> processed =
                new ArrayList<>();
        double totalBuyValue = 0;
        double totalSellValue = 0;

        for (Map<String, Object> trade : trades) {
            Map<String, Object> t =
                    new HashMap<>();

            String txType = getString(
                    trade, "transactiontype");
            int qty = getInt(
                    trade, "fillsize");
            double price = getDouble(
                    trade, "fillprice");
            double value = qty * price;

            t.put("orderId",
                    getString(trade, "orderid"));
            t.put("tradeId",
                    getString(trade,
                            "tradeid"));
            t.put("symbol",
                    getString(trade,
                            "tradingsymbol"));
            t.put("exchange",
                    getString(trade,
                            "exchange"));
            t.put("transactionType", txType);
            t.put("productType",
                    getString(trade,
                            "producttype"));
            t.put("quantity", qty);
            t.put("tradePrice",
                    Math.round(price * 100.0)
                            / 100.0);
            t.put("tradeValue",
                    Math.round(value * 100.0)
                            / 100.0);
            t.put("tradeTime",
                    getString(trade,
                            "filltime"));
            t.put("isBuy",
                    "BUY".equalsIgnoreCase(
                            txType));
            processed.add(t);

            if ("BUY".equalsIgnoreCase(txType)) {
                totalBuyValue += value;
            } else {
                totalSellValue += value;
            }
        }

        // Calculate realized P&L
        double realizedPnl =
                totalSellValue - totalBuyValue;

        Map<String, Object> result =
                new HashMap<>();
        result.put("trades", processed);
        result.put("totalTrades",
                processed.size());
        result.put("totalBuyValue",
                Math.round(
                        totalBuyValue * 100.0)
                        / 100.0);
        result.put("totalSellValue",
                Math.round(
                        totalSellValue * 100.0)
                        / 100.0);
        result.put("realizedPnl",
                Math.round(
                        realizedPnl * 100.0)
                        / 100.0);
        result.put("isProfitable",
                realizedPnl >= 0);
        result.put("lastUpdated",
                LocalDateTime.now().toString());
        return result;
    }

    // ==========================================
    // GET COMPLETE ORDER SUMMARY
    // ==========================================

    public Map<String, Object> getOrderSummary(
            String jwtToken) {

        Map<String, Object> summary =
                new HashMap<>();

        // Order book
        try {
            Map<String, Object> orderBook =
                    getOrderBook(jwtToken);
            summary.put("orderBook",
                    orderBook);
            summary.put("pendingOrdersCount",
                    orderBook.get(
                            "pendingCount"));
            summary.put("completedOrdersCount",
                    orderBook.get(
                            "completedCount"));
        } catch (Exception e) {
            summary.put("orderBookError",
                    e.getMessage());
        }

        // Trade book
        try {
            Map<String, Object> tradeBook =
                    getTradeBook(jwtToken);
            summary.put("tradeBook",
                    tradeBook);
            summary.put("totalTrades",
                    tradeBook.get(
                            "totalTrades"));
            summary.put("realizedPnl",
                    tradeBook.get(
                            "realizedPnl"));
        } catch (Exception e) {
            summary.put("tradeBookError",
                    e.getMessage());
        }

        summary.put("lastUpdated",
                LocalDateTime.now().toString());
        return summary;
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

    private int getInt(
            Map<String, Object> map,
            String key) {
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
}