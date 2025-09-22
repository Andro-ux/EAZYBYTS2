package com.stocksim.repository;

import com.stocksim.entity.Watchlist;
import com.stocksim.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WatchlistRepository extends JpaRepository<Watchlist, Long> {
    
    List<Watchlist> findByUser(User user);
    
    List<Watchlist> findByUserId(Long userId);
    
    Optional<Watchlist> findByUserAndSymbol(User user, String symbol);
    
    Optional<Watchlist> findByUserIdAndSymbol(Long userId, String symbol);
    
    boolean existsByUserIdAndSymbol(Long userId, String symbol);
    
    @Query("SELECT w FROM Watchlist w WHERE w.user.id = :userId ORDER BY w.createdAt DESC")
    List<Watchlist> findByUserIdOrderByCreatedAtDesc(@Param("userId") Long userId);
    
    @Query("SELECT COUNT(w) FROM Watchlist w WHERE w.user.id = :userId")
    Long getWatchlistCount(@Param("userId") Long userId);
}

