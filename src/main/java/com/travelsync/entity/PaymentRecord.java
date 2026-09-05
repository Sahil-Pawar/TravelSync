package com.travelsync.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "payment_records")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String payerName;

    @Column(nullable = false)
    private Double amount;

    // CLIENT_PACKAGE_PAYMENT, MEMBER_CONTRIBUTION, SETTLEMENT
    @Column(nullable = false)
    private String paymentType;

    // UPI, BANK_TRANSFER, CASH, CARD, CHEQUE
    private String paymentMode;

    private String referenceId;

    private LocalDate paymentDate;

    // CONFIRMED, PENDING_VERIFICATION
    private String status;

    private String notes;

    private String receiptNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "trip_id")
    private Trip trip;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    private LocalDateTime createdAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        if (paymentDate == null) {
            paymentDate = LocalDate.now();
        }
        if (status == null || status.trim().isEmpty()) {
            status = "CONFIRMED";
        }
        if (receiptNumber == null || receiptNumber.trim().isEmpty()) {
            receiptNumber = "REC-" + (System.currentTimeMillis() % 1000000);
        }
    }
}
