package com.finance.repository;

import com.finance.model.DematAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DematAccountRepository extends JpaRepository<DematAccount, Long> {

    @Query("SELECT d FROM DematAccount d WHERE d.user.id = :userId")
    Optional<DematAccount> findByUserId(@Param("userId") Long userId);

    @Query("SELECT CASE WHEN COUNT(d) > 0 THEN TRUE ELSE FALSE END FROM DematAccount d WHERE d.user.id = :userId")
    boolean existsByUserId(@Param("userId") Long userId);
}