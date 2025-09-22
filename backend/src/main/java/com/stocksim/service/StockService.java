package com.stocksim.service;

import com.stocksim.entity.Stock;
import com.stocksim.repository.StockRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class StockService {
    
    @Autowired
    private StockRepository stockRepository;
    
    @Autowired
    private WebClient.Builder webClientBuilder;
    
    public List<Stock> getAllStocks() {
        return stockRepository.findByIsActiveTrue();
    }
    
    public Optional<Stock> getStockBySymbol(String symbol) {
        return stockRepository.findBySymbol(symbol);
    }
    
    @Cacheable(value = "stocks", key = "#symbol")
    public Stock getStockQuote(String symbol) {
        Optional<Stock> stock = stockRepository.findBySymbol(symbol);
        if (stock.isPresent()) {
            return stock.get();
        }
        
        // Fetch from external API if not in database
        return fetchStockFromExternalAPI(symbol);
    }
    
    public List<Stock> getTopGainers() {
        return stockRepository.findTopGainers();
    }
    
    public List<Stock> getTopLosers() {
        return stockRepository.findTopLosers();
    }
    
    public List<Stock> getMostActive() {
        return stockRepository.findMostActive();
    }
    
    public List<Stock> searchStocks(String query) {
        return stockRepository.searchBySymbolOrName(query);
    }
    
    public List<Stock> getStocksBySector(String sector) {
        return stockRepository.findBySector(sector);
    }
    
    public List<String> getAllSectors() {
        return stockRepository.findDistinctSectors();
    }
    
    public Stock saveStock(Stock stock) {
        return stockRepository.save(stock);
    }
    
    public void updateStockPrice(String symbol, BigDecimal newPrice) {
        Optional<Stock> stockOpt = stockRepository.findBySymbol(symbol);
        if (stockOpt.isPresent()) {
            Stock stock = stockOpt.get();
            stock.setPreviousClose(stock.getCurrentPrice());
            stock.setCurrentPrice(newPrice);
            stock.calculateDayChange();
            stockRepository.save(stock);
        }
    }
    
    private Stock fetchStockFromExternalAPI(String symbol) {
        try {
            // Mock external API call - replace with real API
            Stock stock = new Stock();
            stock.setSymbol(symbol);
            stock.setCompanyName(getCompanyName(symbol));
            stock.setCurrentPrice(generateMockPrice());
            stock.setVolume(generateMockVolume());
            stock.setMarketCap(generateMockMarketCap());
            stock.setSector(generateMockSector());
            stock.setIsActive(true);
            
            return stockRepository.save(stock);
        } catch (Exception e) {
            // Return mock data if API fails
            return createMockStock(symbol);
        }
    }
    
    private Stock createMockStock(String symbol) {
        Stock stock = new Stock();
        stock.setSymbol(symbol);
        stock.setCompanyName(getCompanyName(symbol));
        stock.setCurrentPrice(generateMockPrice());
        stock.setVolume(generateMockVolume());
        stock.setMarketCap(generateMockMarketCap());
        stock.setSector(generateMockSector());
        stock.setIsActive(true);
        
        return stock;
    }
    
    private String getCompanyName(String symbol) {
        // Mock company names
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
    
    private BigDecimal generateMockPrice() {
        return BigDecimal.valueOf(100 + Math.random() * 200);
    }
    
    private Long generateMockVolume() {
        return (long) (Math.random() * 10000000);
    }
    
    private Long generateMockMarketCap() {
        return (long) (Math.random() * 1000000000000L);
    }
    
    private String generateMockSector() {
        String[] sectors = {"Technology", "Healthcare", "Finance", "Energy", "Consumer", "Industrial"};
        return sectors[(int) (Math.random() * sectors.length)];
    }
}

