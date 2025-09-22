package com.stocksim.service;

import com.stocksim.entity.Stock;
import com.stocksim.repository.StockRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.math.BigDecimal;
import java.util.List;
import java.util.Random;

@Service
public class RealTimeStockDataService {
    
    @Autowired
    private StockRepository stockRepository;
    
    @Autowired
    private WebClient stockApiWebClient;
    
    private final Random random = new Random();
    
    // Update stock prices every 30 seconds
    @Scheduled(fixedRate = 30000)
    public void updateStockPrices() {
        List<Stock> stocks = stockRepository.findByIsActiveTrue();
        
        for (Stock stock : stocks) {
            try {
                // Simulate price movement
                BigDecimal newPrice = simulatePriceMovement(stock.getCurrentPrice());
                stock.setPreviousClose(stock.getCurrentPrice());
                stock.setCurrentPrice(newPrice);
                stock.calculateDayChange();
                
                // Simulate volume changes
                stock.setVolume(stock.getVolume() + random.nextInt(100000) - 50000);
                if (stock.getVolume() < 0) {
                    stock.setVolume(0L);
                }
                
                stockRepository.save(stock);
                
            } catch (Exception e) {
                System.err.println("Error updating stock " + stock.getSymbol() + ": " + e.getMessage());
            }
        }
    }
    
    // Initialize sample stocks on startup
    public void initializeSampleStocks() {
        if (stockRepository.count() == 0) {
            createSampleStocks();
        }
    }
    
    private void createSampleStocks() {
        String[][] stockData = {
            {"AAPL", "Apple Inc.", "Technology"},
            {"GOOGL", "Alphabet Inc.", "Technology"},
            {"MSFT", "Microsoft Corporation", "Technology"},
            {"AMZN", "Amazon.com Inc.", "Consumer"},
            {"TSLA", "Tesla Inc.", "Automotive"},
            {"META", "Meta Platforms Inc.", "Technology"},
            {"NVDA", "NVIDIA Corporation", "Technology"},
            {"NFLX", "Netflix Inc.", "Entertainment"},
            {"AMD", "Advanced Micro Devices", "Technology"},
            {"INTC", "Intel Corporation", "Technology"},
            {"JPM", "JPMorgan Chase & Co.", "Finance"},
            {"BAC", "Bank of America Corp.", "Finance"},
            {"WMT", "Walmart Inc.", "Retail"},
            {"PG", "Procter & Gamble Co.", "Consumer"},
            {"JNJ", "Johnson & Johnson", "Healthcare"}
        };
        
        for (String[] data : stockData) {
            Stock stock = new Stock();
            stock.setSymbol(data[0]);
            stock.setCompanyName(data[1]);
            stock.setSector(data[2]);
            stock.setCurrentPrice(generateRandomPrice());
            stock.setVolume(generateRandomVolume());
            stock.setMarketCap(generateRandomMarketCap());
            stock.setPeRatio(BigDecimal.valueOf(15 + random.nextDouble() * 20));
            stock.setHigh52Week(stock.getCurrentPrice().multiply(BigDecimal.valueOf(1.3)));
            stock.setLow52Week(stock.getCurrentPrice().multiply(BigDecimal.valueOf(0.7)));
            stock.setIsActive(true);
            
            stockRepository.save(stock);
        }
    }
    
    private BigDecimal simulatePriceMovement(BigDecimal currentPrice) {
        // Simulate realistic price movement (±2% max)
        double changePercent = (random.nextDouble() - 0.5) * 0.04; // -2% to +2%
        BigDecimal change = currentPrice.multiply(BigDecimal.valueOf(changePercent));
        BigDecimal newPrice = currentPrice.add(change);
        
        // Ensure price doesn't go below $1
        if (newPrice.compareTo(BigDecimal.ONE) < 0) {
            newPrice = BigDecimal.ONE;
        }
        
        return newPrice;
    }
    
    private BigDecimal generateRandomPrice() {
        return BigDecimal.valueOf(50 + random.nextDouble() * 300); // $50 - $350
    }
    
    private Long generateRandomVolume() {
        return (long) (1000000 + random.nextInt(10000000)); // 1M - 11M
    }
    
    private Long generateRandomMarketCap() {
        return (long) (1000000000L + random.nextLong() % 1000000000000L); // 1B - 1T
    }
    
    // Method to fetch real data from external API (placeholder)
    public Stock fetchRealStockData(String symbol) {
        try {
            // This would be replaced with actual API call
            // For now, return mock data
            return createMockStock(symbol);
        } catch (Exception e) {
            System.err.println("Error fetching real data for " + symbol + ": " + e.getMessage());
            return createMockStock(symbol);
        }
    }
    
    private Stock createMockStock(String symbol) {
        Stock stock = new Stock();
        stock.setSymbol(symbol);
        stock.setCompanyName(getCompanyName(symbol));
        stock.setCurrentPrice(generateRandomPrice());
        stock.setVolume(generateRandomVolume());
        stock.setMarketCap(generateRandomMarketCap());
        stock.setSector("Technology");
        stock.setIsActive(true);
        
        return stock;
    }
    
    private String getCompanyName(String symbol) {
        switch (symbol.toUpperCase()) {
            case "AAPL": return "Apple Inc.";
            case "GOOGL": return "Alphabet Inc.";
            case "MSFT": return "Microsoft Corporation";
            case "AMZN": return "Amazon.com Inc.";
            case "TSLA": return "Tesla Inc.";
            case "META": return "Meta Platforms Inc.";
            case "NVDA": return "NVIDIA Corporation";
            case "NFLX": return "Netflix Inc.";
            case "AMD": return "Advanced Micro Devices";
            case "INTC": return "Intel Corporation";
            default: return symbol + " Corporation";
        }
    }
}

