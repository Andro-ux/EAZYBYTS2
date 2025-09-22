package com.stocksim.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public class TradeRequestDto {
    
    @NotBlank
    private String symbol;
    
    @NotNull
    @Positive
    private Integer quantity;
    
    @NotNull
    private BigDecimal price;
    
    @NotBlank
    private String transactionType; // BUY or SELL
    
    @NotBlank
    private String orderType; // MARKET or LIMIT
    
    // Constructors
    public TradeRequestDto() {}
    
    public TradeRequestDto(String symbol, Integer quantity, BigDecimal price, String transactionType, String orderType) {
        this.symbol = symbol;
        this.quantity = quantity;
        this.price = price;
        this.transactionType = transactionType;
        this.orderType = orderType;
    }
    
    // Getters and Setters
    public String getSymbol() {
        return symbol;
    }
    
    public void setSymbol(String symbol) {
        this.symbol = symbol;
    }
    
    public Integer getQuantity() {
        return quantity;
    }
    
    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }
    
    public BigDecimal getPrice() {
        return price;
    }
    
    public void setPrice(BigDecimal price) {
        this.price = price;
    }
    
    public String getTransactionType() {
        return transactionType;
    }
    
    public void setTransactionType(String transactionType) {
        this.transactionType = transactionType;
    }
    
    public String getOrderType() {
        return orderType;
    }
    
    public void setOrderType(String orderType) {
        this.orderType = orderType;
    }
}

