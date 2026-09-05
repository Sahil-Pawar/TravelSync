package com.travelsync.dto.expense;

import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExpenseRequest {
    private String title;
    private String category;
    private Double amount;
    private LocalDate date;
    private String paidBy;
    private Long tripId; // optional – link expense to a specific trip
}
