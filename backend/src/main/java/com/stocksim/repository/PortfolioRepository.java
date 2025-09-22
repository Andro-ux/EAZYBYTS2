package com.stocksim.repository;

import com.stocksim.entity.Portfolio;
import com.stocksim.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PortfolioRepository extends JpaRepository<Portfolio, Long> {
    
    List<Portfolio> findByUser(User user);
    
    List<Portfolio> findByUserId(Long userId);
    
    Optional<Portfolio> findByUserAndSymbol(User user, String symbol);
    
    Optional<Portfolio> findByUserIdAndSymbol(Long userId, String symbol);
    
    @Query("SELECT p FROM Portfolio p WHERE p.user.id = :userId ORDER BY p.marketValue DESC")
    List<Portfolio> findByUserIdOrderByMarketValueDesc(@Param("userId") Long userId);
    
    @Query("SELECT p FROM Portfolio p WHERE p.user.id = :userId ORDER BY p.pnl DESC")
    List<Portfolio> findByUserIdOrderByPnlDesc(@Param("userId") Long userId);
    
    @Query("SELECT SUM(p.marketValue) FROM Portfolio p WHERE p.user.id = :userId")
    Double getTotalPortfolioValue(@Param("userId") Long userId);
    
    @Query("SELECT SUM(p.pnl) FROM Portfolio p WHERE p.user.id = :userId")
    Double getTotalPnL(@Param("userId") Long userId);
    
    @Query("SELECT COUNT(p) FROM Portfolio p WHERE p.user.id = :userId")
    Long getPortfolioCount(@Param("userId") Long userId);
}

