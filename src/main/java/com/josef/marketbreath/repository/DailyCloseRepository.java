package com.josef.marketbreath.repository;

import com.josef.marketbreath.model.DailyClose;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailyCloseRepository extends JpaRepository<DailyClose, Long> {

    Optional<DailyClose> findBySymbolAndTradeDate(String symbol, LocalDate tradeDate);

    boolean existsByOpenPriceIsNull();

    List<DailyClose> findAllByOrderByTradeDateAsc();

    Optional<DailyClose> findTopByOrderByTradeDateDesc();

    Optional<DailyClose> findTopByOrderByTradeDateAsc();

    @Query("select count(distinct d.tradeDate) from DailyClose d")
    long countDistinctTradeDates();
}