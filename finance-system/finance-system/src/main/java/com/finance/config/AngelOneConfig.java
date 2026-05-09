package com.finance.config;

import lombok.Data;
import org.springframework.beans.factory.annotation
        .Value;
import org.springframework.context.annotation
        .Bean;
import org.springframework.context.annotation
        .Configuration;
import org.springframework.web.client.RestTemplate;

@Configuration
@Data
public class AngelOneConfig {

    // ==========================================
    // ANGEL ONE API CREDENTIALS
    // ==========================================

    @Value("${angelone.api.key}")
    private String apiKey;

    @Value("${angelone.secret.key}")
    private String secretKey;

    @Value("${angelone.client.id}")
    private String clientId;

    @Value("${angelone.password}")
    private String password;

    @Value("${angelone.totp.secret}")
    private String totpSecret;

    @Value("${angelone.base.url:"
            + "https://apiconnect.angelbroking.com}")
    private String baseUrl;

    @Value("${angelone.redirect.url:"
            + "http://localhost:8080}")
    private String redirectUrl;

    // ==========================================
    // REST TEMPLATE BEAN
    // ==========================================

    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }

    // ==========================================
    // LOGIN URL
    // ==========================================

    public String getLoginUrl() {
        return baseUrl
                + "/rest/auth/angelbroking"
                + "/user/v1/loginByPassword";
    }

    // ==========================================
    // USER PROFILE URL
    // ==========================================

    public String getProfileUrl() {
        return baseUrl
                + "/rest/secure/angelbroking"
                + "/user/v1/getProfile";
    }

    // ==========================================
    // PORTFOLIO — HOLDINGS URL
    // ==========================================

    public String getHoldingsUrl() {
        return baseUrl
                + "/rest/secure/angelbroking"
                + "/portfolio/v1/getHolding";
    }

    // ==========================================
    // PORTFOLIO — ALL HOLDINGS URL
    // ==========================================

    public String getAllHoldingsUrl() {
        return baseUrl
                + "/rest/secure/angelbroking"
                + "/portfolio/v1/getAllHolding";
    }

    // ==========================================
    // POSITIONS URL
    // ==========================================

    public String getPositionsUrl() {
        return baseUrl
                + "/rest/secure/angelbroking"
                + "/order/v1/getPosition";
    }

    // ==========================================
    // ORDER BOOK URL
    // ==========================================

    public String getOrderBookUrl() {
        return baseUrl
                + "/rest/secure/angelbroking"
                + "/order/v1/getOrderBook";
    }

    // ==========================================
    // TRADE BOOK URL
    // ==========================================

    public String getTradeBookUrl() {
        return baseUrl
                + "/rest/secure/angelbroking"
                + "/order/v1/getTradeBook";
    }

    // ==========================================
    // MARKET DATA — LIVE QUOTE URL
    // ==========================================

    public String getMarketDataUrl() {
        return baseUrl
                + "/rest/secure/angelbroking"
                + "/market/v1/quote/";
    }

    // ==========================================
    // MARKET DATA — LTP (Last Traded Price)
    // ==========================================

    public String getLTPDataUrl() {
        return baseUrl
                + "/rest/secure/angelbroking"
                + "/market/v1/quote/";
    }

    // ==========================================
    // HISTORICAL CANDLE DATA URL
    // ==========================================

    public String getHistoricalDataUrl() {
        return baseUrl
                + "/rest/secure/angelbroking"
                + "/historical/v1/getCandleData";
    }

    // ==========================================
    // FUNDS & MARGINS URL
    // ==========================================

    public String getFundsUrl() {
        return baseUrl
                + "/rest/secure/angelbroking"
                + "/user/v1/getRMS";
    }

    // ==========================================
    // LOGOUT URL
    // ==========================================

    public String getLogoutUrl() {
        return baseUrl
                + "/rest/secure/angelbroking"
                + "/user/v1/logout";
    }

    // ==========================================
    // REFRESH TOKEN URL
    // ==========================================

    public String getRefreshTokenUrl() {
        return baseUrl
                + "/rest/auth/angelbroking"
                + "/jwt/v1/generateTokens";
    }

    // ==========================================
    // SEARCH SCRIP URL
    // ==========================================

    public String getSearchScripUrl() {
        return baseUrl
                + "/rest/secure/angelbroking"
                + "/order/v1/searchScrip";
    }

    // ==========================================
    // PLACE ORDER URL
    // ==========================================

    public String getPlaceOrderUrl() {
        return baseUrl
                + "/rest/secure/angelbroking"
                + "/order/v1/placeOrder";
    }

    // ==========================================
    // CANCEL ORDER URL
    // ==========================================

    public String getCancelOrderUrl() {
        return baseUrl
                + "/rest/secure/angelbroking"
                + "/order/v1/cancelOrder";
    }

    // ==========================================
    // PORTFOLIO INDIVIDUAL STOCK URL
    // ==========================================

    public String getIndividualOrderUrl() {
        return baseUrl
                + "/rest/secure/angelbroking"
                + "/order/v1/details/";
    }

    // ==========================================
    // CONVERT POSITION URL
    // ==========================================

    public String getConvertPositionUrl() {
        return baseUrl
                + "/rest/secure/angelbroking"
                + "/order/v1/convertPosition";
    }

}