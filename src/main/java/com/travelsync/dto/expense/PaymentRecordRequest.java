package com.travelsync.dto.expense;

import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentRecordRequest {
    private Long tripId;
    private String payerName;
    private Double amount;
    private String paymentType;
    private String paymentMode;
    private String referenceId;
    private LocalDate paymentDate;
    private String notes;
    private String receiptNumber;
}
