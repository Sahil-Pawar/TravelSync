package com.travelsync.repository;

import com.travelsync.entity.PaymentRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentRecordRepository extends JpaRepository<PaymentRecord, Long> {
    List<PaymentRecord> findByTripIdOrderByCreatedAtDesc(Long tripId);
    List<PaymentRecord> findByTripIdOrderByPaymentDateDesc(Long tripId);
    List<PaymentRecord> findByUserIdOrderByPaymentDateDesc(Long userId);
}
