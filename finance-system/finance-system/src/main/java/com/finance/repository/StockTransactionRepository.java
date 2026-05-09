package com.finance.repository;

import com.finance.model.StockTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StockTransactionRepository extends JpaRepository<StockTransaction, Long> {

    List<StockTransaction> findByUserId(Long userId);

    List<StockTransaction> findByUserIdOrderByTransactionDateDesc(Long userId);
}