package com.stocksim.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "portfolios")
public class Portfolio {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @NotBlank
    @Column(name = "symbol")
    private String symbol;
    
    @NotBlank
    @Column(name = "company_name")
    private String companyName;
    
    @NotNull
    @Positive
    @Column(name = "shares")
    private Integer shares;
    
    @NotNull
    @Column(name = "avg_price", precision = 10, scale = 2)
    private BigDecimal avgPrice;
    
    @NotNull
    @Column(name = "current_price", precision = 10, scale = 2)
    private BigDecimal currentPrice;
    
    @Column(name = "market_value", precision = 10, scale = 2)
    private BigDecimal marketValue;
    
    @Column(name = "cost_basis", precision = 10, scale = 2)
    private BigDecimal costBasis;
    
    @Column(name = "pnl", precision = 10, scale = 2)
    private BigDecimal pnl;
    
    @Column(name = "pnl_percentage", precision = 5, scale = 2)
    private BigDecimal pnlPercentage;
    
    @Column(name = "purchase_date")
    private LocalDateTime purchaseDate;
    
    @CreationTimestamp
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    // Constructors
    public Portfolio() {}
    
    public Portfolio(User user, String symbol, String companyName, Integer shares, 
                    BigDecimal avgPrice, BigDecimal currentPrice) {
        this.user = user;
        this.symbol = symbol;
        this.companyName = companyName;
        this.shares = shares;
        this.avgPrice = avgPrice;
        this.currentPrice = currentPrice;
        this.purchaseDate = LocalDateTime.now();
        calculateMetrics();
    }
    
    // Helper method to calculate portfolio metrics
    public void calculateMetrics() {
        this.costBasis = avgPrice.multiply(BigDecimal.valueOf(shares));
        this.marketValue = currentPrice.multiply(BigDecimal.valueOf(shares));
        this.pnl = marketValue.subtract(costBasis);
        
        if (costBasis.compareTo(BigDecimal.ZERO) > 0) {
            this.pnlPercentage = pnl.divide(costBasis, 4, BigDecimal.ROUND_HALF_UP)
                                   .multiply(BigDecimal.valueOf(100));
        } else {
            this.pnlPercentage = BigDecimal.ZERO;
        }
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public User getUser() {
        return user;
    }
    
    public void setUser(User user) {
        this.user = user;
    }
    
    public String getSymbol() {
        return symbol;
    }
    
    public void setSymbol(String symbol) {
        this.symbol = symbol;
    }
    
    public String getCompanyName() {
        return companyName;
    }
    
    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }
    
    public Integer getShares() {
        return shares;
    }
    
    public void setShares(Integer shares) {
        this.shares = shares;
        calculateMetrics();
    }
    
    public BigDecimal getAvgPrice() {
        return avgPrice;
    }
    
    public void setAvgPrice(BigDecimal avgPrice) {
        this.avgPrice = avgPrice;
        calculateMetrics();
    }
    
    public BigDecimal getCurrentPrice() {
        return currentPrice;
    }
    
    public void setCurrentPrice(BigDecimal currentPrice) {
        this.currentPrice = currentPrice;
        calculateMetrics();
    }
    
    public BigDecimal getMarketValue() {
        return marketValue;
    }
    
    public void setMarketValue(BigDecimal marketValue) {
        this.marketValue = marketValue;
    }
    
    public BigDecimal getCostBasis() {
        return costBasis;
    }
    
    public void setCostBasis(BigDecimal costBasis) {
        this.costBasis = costBasis;
    }
    
    public BigDecimal getPnl() {
        return pnl;
    }
    
    public void setPnl(BigDecimal pnl) {
        this.pnl = pnl;
    }
    
    public BigDecimal getPnlPercentage() {
        return pnlPercentage;
    }
    
    public void setPnlPercentage(BigDecimal pnlPercentage) {
        this.pnlPercentage = pnlPercentage;
    }
    
    public LocalDateTime getPurchaseDate() {
        return purchaseDate;
    }
    
    public void setPurchaseDate(LocalDateTime purchaseDate) {
        this.purchaseDate = purchaseDate;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}

