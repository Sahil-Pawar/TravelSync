package com.travelsync.dto.expense;

import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExpenseResponse {
    private Long id;
    private String title;
    private String category;
    private Double amount;
    private LocalDate date;
    private String paidBy;
    private Long tripId;
    private String tripDestination;
    private String createdByEmail;
    private String createdByName;
    private LocalDateTime createdAt;
}
