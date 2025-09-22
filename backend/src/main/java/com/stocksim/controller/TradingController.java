package com.stocksim.controller;

import com.stocksim.dto.TradeRequestDto;
import com.stocksim.entity.Transaction;
import com.stocksim.service.TradingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/trading")
@CrossOrigin(origins = "*")
public class TradingController {
    
    @Autowired
    private TradingService tradingService;
    
    @PostMapping("/execute")
    public ResponseEntity<Transaction> executeTrade(@RequestParam Long userId, @Valid @RequestBody TradeRequestDto tradeRequest) {
        try {
            Transaction transaction = tradingService.executeTrade(userId, tradeRequest);
            return ResponseEntity.ok(transaction);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/portfolio/{userId}")
    public ResponseEntity<List<com.stocksim.dto.PortfolioResponseDto>> getUserPortfolio(@PathVariable Long userId) {
        try {
            List<com.stocksim.dto.PortfolioResponseDto> portfolio = tradingService.getUserPortfolio(userId);
            return ResponseEntity.ok(portfolio);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PostMapping("/portfolio/add")
    public ResponseEntity<com.stocksim.dto.PortfolioResponseDto> addPosition(
            @RequestParam Long userId,
            @RequestParam String symbol,
            @RequestParam Integer shares,
            @RequestParam java.math.BigDecimal price) {
        try {
            com.stocksim.dto.PortfolioResponseDto position = tradingService.addPosition(userId, symbol, shares, price);
            return ResponseEntity.ok(position);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @DeleteMapping("/portfolio/{userId}/{portfolioId}")
    public ResponseEntity<Void> removePosition(@PathVariable Long userId, @PathVariable Long portfolioId) {
        try {
            tradingService.removePosition(userId, portfolioId);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/transactions/{userId}")
    public ResponseEntity<List<Transaction>> getUserTransactions(@PathVariable Long userId) {
        try {
            List<Transaction> transactions = tradingService.getUserTransactions(userId);
            return ResponseEntity.ok(transactions);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/portfolio/value/{userId}")
    public ResponseEntity<Double> getTotalPortfolioValue(@PathVariable Long userId) {
        try {
            Double value = tradingService.getTotalPortfolioValue(userId);
            return ResponseEntity.ok(value);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/portfolio/pnl/{userId}")
    public ResponseEntity<Double> getTotalPnL(@PathVariable Long userId) {
        try {
            Double pnl = tradingService.getTotalPnL(userId);
            return ResponseEntity.ok(pnl);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}

