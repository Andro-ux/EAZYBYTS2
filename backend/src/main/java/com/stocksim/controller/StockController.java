package com.stocksim.controller;

import com.stocksim.entity.Stock;
import com.stocksim.service.StockService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stocks")
@CrossOrigin(origins = "*")
public class StockController {
    
    @Autowired
    private StockService stockService;
    
    @GetMapping
    public ResponseEntity<List<Stock>> getAllStocks() {
        try {
            List<Stock> stocks = stockService.getAllStocks();
            return ResponseEntity.ok(stocks);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/{symbol}")
    public ResponseEntity<Stock> getStockBySymbol(@PathVariable String symbol) {
        try {
            Stock stock = stockService.getStockQuote(symbol);
            return ResponseEntity.ok(stock);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @GetMapping("/gainers")
    public ResponseEntity<List<Stock>> getTopGainers() {
        try {
            List<Stock> gainers = stockService.getTopGainers();
            return ResponseEntity.ok(gainers);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/losers")
    public ResponseEntity<List<Stock>> getTopLosers() {
        try {
            List<Stock> losers = stockService.getTopLosers();
            return ResponseEntity.ok(losers);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/most-active")
    public ResponseEntity<List<Stock>> getMostActive() {
        try {
            List<Stock> mostActive = stockService.getMostActive();
            return ResponseEntity.ok(mostActive);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/search")
    public ResponseEntity<List<Stock>> searchStocks(@RequestParam String query) {
        try {
            List<Stock> stocks = stockService.searchStocks(query);
            return ResponseEntity.ok(stocks);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/sector/{sector}")
    public ResponseEntity<List<Stock>> getStocksBySector(@PathVariable String sector) {
        try {
            List<Stock> stocks = stockService.getStocksBySector(sector);
            return ResponseEntity.ok(stocks);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/sectors")
    public ResponseEntity<List<String>> getAllSectors() {
        try {
            List<String> sectors = stockService.getAllSectors();
            return ResponseEntity.ok(sectors);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}

