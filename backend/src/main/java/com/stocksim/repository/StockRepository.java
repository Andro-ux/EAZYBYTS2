package com.stocksim.repository;

import com.stocksim.entity.Stock;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StockRepository extends JpaRepository<Stock, Long> {
    
    Optional<Stock> findBySymbol(String symbol);
    
    List<Stock> findByIsActiveTrue();
    
    List<Stock> findBySector(String sector);
    
    @Query("SELECT s FROM Stock s WHERE s.isActive = true ORDER BY s.dayChangePercentage DESC")
    List<Stock> findTopGainers();
    
    @Query("SELECT s FROM Stock s WHERE s.isActive = true ORDER BY s.dayChangePercentage ASC")
    List<Stock> findTopLosers();
    
    @Query("SELECT s FROM Stock s WHERE s.isActive = true ORDER BY s.volume DESC")
    List<Stock> findMostActive();
    
    @Query("SELECT s FROM Stock s WHERE s.isActive = true AND s.symbol LIKE %:symbol% OR s.companyName LIKE %:symbol%")
    List<Stock> searchBySymbolOrName(@Param("symbol") String symbol);
    
    @Query("SELECT s FROM Stock s WHERE s.isActive = true AND s.marketCap >= :minCap AND s.marketCap <= :maxCap")
    List<Stock> findByMarketCapRange(@Param("minCap") Long minCap, @Param("maxCap") Long maxCap);
    
    @Query("SELECT s FROM Stock s WHERE s.isActive = true AND s.sector = :sector")
    List<Stock> findBySector(@Param("sector") String sector);
    
    @Query("SELECT DISTINCT s.sector FROM Stock s WHERE s.isActive = true")
    List<String> findDistinctSectors();
}

