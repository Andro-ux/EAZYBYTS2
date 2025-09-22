package com.stocksim.repository;

import com.stocksim.entity.Transaction;
import com.stocksim.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    
    List<Transaction> findByUser(User user);
    
    List<Transaction> findByUserId(Long userId);
    
    Page<Transaction> findByUserId(Long userId, Pageable pageable);
    
    List<Transaction> findByUserIdAndSymbol(Long userId, String symbol);
    
    List<Transaction> findByUserIdAndTransactionType(Long userId, Transaction.TransactionType transactionType);
    
    @Query("SELECT t FROM Transaction t WHERE t.user.id = :userId ORDER BY t.executedAt DESC")
    List<Transaction> findByUserIdOrderByExecutedAtDesc(@Param("userId") Long userId);
    
    @Query("SELECT t FROM Transaction t WHERE t.user.id = :userId AND t.executedAt >= :startDate ORDER BY t.executedAt DESC")
    List<Transaction> findByUserIdAndExecutedAtAfter(@Param("userId") Long userId, @Param("startDate") LocalDateTime startDate);
    
    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.user.id = :userId")
    Long getTransactionCount(@Param("userId") Long userId);
    
    @Query("SELECT SUM(t.totalValue) FROM Transaction t WHERE t.user.id = :userId AND t.transactionType = 'BUY'")
    Double getTotalBuyValue(@Param("userId") Long userId);
    
    @Query("SELECT SUM(t.totalValue) FROM Transaction t WHERE t.user.id = :userId AND t.transactionType = 'SELL'")
    Double getTotalSellValue(@Param("userId") Long userId);
}

