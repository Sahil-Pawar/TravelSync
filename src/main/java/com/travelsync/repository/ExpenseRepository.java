package com.travelsync.repository;

import com.travelsync.entity.Expense;
import com.travelsync.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    List<Expense> findByUserOrderByCreatedAtDesc(User user);

    List<Expense> findByTripIdOrderByCreatedAtDesc(Long tripId);

    @Query("SELECT COALESCE(SUM(e.amount), 0.0) FROM Expense e WHERE e.user = :user")
    Double getTotalSpentByUser(@Param("user") User user);
}
