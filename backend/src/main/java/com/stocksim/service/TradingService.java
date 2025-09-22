package com.stocksim.service;

import com.stocksim.dto.PortfolioResponseDto;
import com.stocksim.dto.TradeRequestDto;
import com.stocksim.entity.*;
import com.stocksim.repository.PortfolioRepository;
import com.stocksim.repository.TransactionRepository;
import com.stocksim.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class TradingService {
    
    @Autowired
    private PortfolioRepository portfolioRepository;
    
    @Autowired
    private TransactionRepository transactionRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private StockService stockService;
    
    public Transaction executeTrade(Long userId, TradeRequestDto tradeRequest) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Stock stock = stockService.getStockBySymbol(tradeRequest.getSymbol())
                .orElseThrow(() -> new RuntimeException("Stock not found"));
        
        Transaction.TransactionType transactionType = Transaction.TransactionType.valueOf(tradeRequest.getTransactionType());
        Transaction.OrderType orderType = Transaction.OrderType.valueOf(tradeRequest.getOrderType());
        
        // Validate trade
        validateTrade(user, tradeRequest, transactionType);
        
        // Create transaction
        Transaction transaction = new Transaction(
                user, 
                tradeRequest.getSymbol(), 
                stock.getCompanyName(),
                tradeRequest.getQuantity(), 
                tradeRequest.getPrice(), 
                transactionType, 
                orderType
        );
        
        transaction.setStatus(Transaction.TransactionStatus.EXECUTED);
        transaction = transactionRepository.save(transaction);
        
        // Update portfolio
        updatePortfolio(user, stock, tradeRequest.getQuantity(), tradeRequest.getPrice(), transactionType);
        
        // Update user balance
        updateUserBalance(user, tradeRequest.getPrice().multiply(BigDecimal.valueOf(tradeRequest.getQuantity())), transactionType);
        
        return transaction;
    }
    
    public List<PortfolioResponseDto> getUserPortfolio(Long userId) {
        List<Portfolio> portfolios = portfolioRepository.findByUserId(userId);
        return portfolios.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public PortfolioResponseDto addPosition(Long userId, String symbol, Integer shares, BigDecimal price) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Stock stock = stockService.getStockBySymbol(symbol)
                .orElseThrow(() -> new RuntimeException("Stock not found"));
        
        Optional<Portfolio> existingPosition = portfolioRepository.findByUserIdAndSymbol(userId, symbol);
        
        Portfolio portfolio;
        if (existingPosition.isPresent()) {
            // Update existing position
            portfolio = existingPosition.get();
            int totalShares = portfolio.getShares() + shares;
            BigDecimal totalCost = portfolio.getCostBasis().add(price.multiply(BigDecimal.valueOf(shares)));
            BigDecimal avgPrice = totalCost.divide(BigDecimal.valueOf(totalShares), 2, BigDecimal.ROUND_HALF_UP);
            
            portfolio.setShares(totalShares);
            portfolio.setAvgPrice(avgPrice);
        } else {
            // Create new position
            portfolio = new Portfolio(user, symbol, stock.getCompanyName(), shares, price, stock.getCurrentPrice());
        }
        
        portfolio = portfolioRepository.save(portfolio);
        return convertToDto(portfolio);
    }
    
    public void removePosition(Long userId, Long portfolioId) {
        Portfolio portfolio = portfolioRepository.findById(portfolioId)
                .orElseThrow(() -> new RuntimeException("Portfolio position not found"));
        
        if (!portfolio.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized access to portfolio");
        }
        
        portfolioRepository.delete(portfolio);
    }
    
    public List<Transaction> getUserTransactions(Long userId) {
        return transactionRepository.findByUserIdOrderByExecutedAtDesc(userId);
    }
    
    public Double getTotalPortfolioValue(Long userId) {
        return portfolioRepository.getTotalPortfolioValue(userId);
    }
    
    public Double getTotalPnL(Long userId) {
        return portfolioRepository.getTotalPnL(userId);
    }
    
    private void validateTrade(User user, TradeRequestDto tradeRequest, Transaction.TransactionType transactionType) {
        if (transactionType == Transaction.TransactionType.BUY) {
            BigDecimal totalCost = tradeRequest.getPrice().multiply(BigDecimal.valueOf(tradeRequest.getQuantity()));
            if (user.getCurrentBalance().compareTo(totalCost) < 0) {
                throw new RuntimeException("Insufficient balance");
            }
        } else if (transactionType == Transaction.TransactionType.SELL) {
            Optional<Portfolio> position = portfolioRepository.findByUserIdAndSymbol(user.getId(), tradeRequest.getSymbol());
            if (!position.isPresent() || position.get().getShares() < tradeRequest.getQuantity()) {
                throw new RuntimeException("Insufficient shares");
            }
        }
    }
    
    private void updatePortfolio(User user, Stock stock, Integer quantity, BigDecimal price, Transaction.TransactionType transactionType) {
        Optional<Portfolio> existingPosition = portfolioRepository.findByUserIdAndSymbol(user.getId(), stock.getSymbol());
        
        if (transactionType == Transaction.TransactionType.BUY) {
            if (existingPosition.isPresent()) {
                // Update existing position
                Portfolio portfolio = existingPosition.get();
                int totalShares = portfolio.getShares() + quantity;
                BigDecimal totalCost = portfolio.getCostBasis().add(price.multiply(BigDecimal.valueOf(quantity)));
                BigDecimal avgPrice = totalCost.divide(BigDecimal.valueOf(totalShares), 2, BigDecimal.ROUND_HALF_UP);
                
                portfolio.setShares(totalShares);
                portfolio.setAvgPrice(avgPrice);
                portfolio.setCurrentPrice(stock.getCurrentPrice());
                portfolioRepository.save(portfolio);
            } else {
                // Create new position
                Portfolio portfolio = new Portfolio(user, stock.getSymbol(), stock.getCompanyName(), quantity, price, stock.getCurrentPrice());
                portfolioRepository.save(portfolio);
            }
        } else if (transactionType == Transaction.TransactionType.SELL) {
            if (existingPosition.isPresent()) {
                Portfolio portfolio = existingPosition.get();
                int remainingShares = portfolio.getShares() - quantity;
                
                if (remainingShares <= 0) {
                    portfolioRepository.delete(portfolio);
                } else {
                    portfolio.setShares(remainingShares);
                    portfolio.setCurrentPrice(stock.getCurrentPrice());
                    portfolioRepository.save(portfolio);
                }
            }
        }
    }
    
    private void updateUserBalance(User user, BigDecimal amount, Transaction.TransactionType transactionType) {
        if (transactionType == Transaction.TransactionType.BUY) {
            user.setCurrentBalance(user.getCurrentBalance().subtract(amount));
        } else if (transactionType == Transaction.TransactionType.SELL) {
            user.setCurrentBalance(user.getCurrentBalance().add(amount));
        }
        userRepository.save(user);
    }
    
    private PortfolioResponseDto convertToDto(Portfolio portfolio) {
        PortfolioResponseDto dto = new PortfolioResponseDto();
        dto.setId(portfolio.getId());
        dto.setSymbol(portfolio.getSymbol());
        dto.setCompanyName(portfolio.getCompanyName());
        dto.setShares(portfolio.getShares());
        dto.setAvgPrice(portfolio.getAvgPrice());
        dto.setCurrentPrice(portfolio.getCurrentPrice());
        dto.setMarketValue(portfolio.getMarketValue());
        dto.setCostBasis(portfolio.getCostBasis());
        dto.setPnl(portfolio.getPnl());
        dto.setPnlPercentage(portfolio.getPnlPercentage());
        dto.setPurchaseDate(portfolio.getPurchaseDate());
        dto.setCreatedAt(portfolio.getCreatedAt());
        dto.setUpdatedAt(portfolio.getUpdatedAt());
        return dto;
    }
}

