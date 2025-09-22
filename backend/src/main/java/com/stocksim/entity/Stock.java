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
@Table(name = "stocks")
public class Stock {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank
    @Column(name = "symbol", unique = true)
    private String symbol;
    
    @NotBlank
    @Column(name = "company_name")
    private String companyName;
    
    @NotNull
    @Column(name = "current_price", precision = 10, scale = 2)
    private BigDecimal currentPrice;
    
    @Column(name = "previous_close", precision = 10, scale = 2)
    private BigDecimal previousClose;
    
    @Column(name = "day_change", precision = 10, scale = 2)
    private BigDecimal dayChange;
    
    @Column(name = "day_change_percentage", precision = 5, scale = 2)
    private BigDecimal dayChangePercentage;
    
    @Column(name = "volume")
    private Long volume;
    
    @Column(name = "avg_volume")
    private Long avgVolume;
    
    @Column(name = "market_cap")
    private Long marketCap;
    
    @Column(name = "pe_ratio", precision = 5, scale = 2)
    private BigDecimal peRatio;
    
    @Column(name = "high_52_week", precision = 10, scale = 2)
    private BigDecimal high52Week;
    
    @Column(name = "low_52_week", precision = 10, scale = 2)
    private BigDecimal low52Week;
    
    @Column(name = "sector")
    private String sector;
    
    @Column(name = "industry")
    private String industry;
    
    @Column(name = "is_active")
    private Boolean isActive = true;
    
    @CreationTimestamp
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    // Constructors
    public Stock() {}
    
    public Stock(String symbol, String companyName, BigDecimal currentPrice) {
        this.symbol = symbol;
        this.companyName = companyName;
        this.currentPrice = currentPrice;
    }
    
    // Helper method to calculate day change
    public void calculateDayChange() {
        if (previousClose != null && currentPrice != null) {
            this.dayChange = currentPrice.subtract(previousClose);
            if (previousClose.compareTo(BigDecimal.ZERO) > 0) {
                this.dayChangePercentage = dayChange.divide(previousClose, 4, BigDecimal.ROUND_HALF_UP)
                                                   .multiply(BigDecimal.valueOf(100));
            }
        }
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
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
    
    public BigDecimal getCurrentPrice() {
        return currentPrice;
    }
    
    public void setCurrentPrice(BigDecimal currentPrice) {
        this.currentPrice = currentPrice;
        calculateDayChange();
    }
    
    public BigDecimal getPreviousClose() {
        return previousClose;
    }
    
    public void setPreviousClose(BigDecimal previousClose) {
        this.previousClose = previousClose;
        calculateDayChange();
    }
    
    public BigDecimal getDayChange() {
        return dayChange;
    }
    
    public void setDayChange(BigDecimal dayChange) {
        this.dayChange = dayChange;
    }
    
    public BigDecimal getDayChangePercentage() {
        return dayChangePercentage;
    }
    
    public void setDayChangePercentage(BigDecimal dayChangePercentage) {
        this.dayChangePercentage = dayChangePercentage;
    }
    
    public Long getVolume() {
        return volume;
    }
    
    public void setVolume(Long volume) {
        this.volume = volume;
    }
    
    public Long getAvgVolume() {
        return avgVolume;
    }
    
    public void setAvgVolume(Long avgVolume) {
        this.avgVolume = avgVolume;
    }
    
    public Long getMarketCap() {
        return marketCap;
    }
    
    public void setMarketCap(Long marketCap) {
        this.marketCap = marketCap;
    }
    
    public BigDecimal getPeRatio() {
        return peRatio;
    }
    
    public void setPeRatio(BigDecimal peRatio) {
        this.peRatio = peRatio;
    }
    
    public BigDecimal getHigh52Week() {
        return high52Week;
    }
    
    public void setHigh52Week(BigDecimal high52Week) {
        this.high52Week = high52Week;
    }
    
    public BigDecimal getLow52Week() {
        return low52Week;
    }
    
    public void setLow52Week(BigDecimal low52Week) {
        this.low52Week = low52Week;
    }
    
    public String getSector() {
        return sector;
    }
    
    public void setSector(String sector) {
        this.sector = sector;
    }
    
    public String getIndustry() {
        return industry;
    }
    
    public void setIndustry(String industry) {
        this.industry = industry;
    }
    
    public Boolean getIsActive() {
        return isActive;
    }
    
    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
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

