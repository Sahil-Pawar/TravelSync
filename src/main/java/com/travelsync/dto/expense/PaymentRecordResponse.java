package com.travelsync.dto.expense;

import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentRecordResponse {
    private Long id;
    private Long tripId;
    private String payerName;
    private String payerEmail;
    private Double amount;
    private String paymentType;
    private String paymentMode;
    private String referenceId;
    private LocalDate paymentDate;
    private String status;
    private String notes;
    private String receiptNumber;
    private LocalDateTime createdAt;
}
