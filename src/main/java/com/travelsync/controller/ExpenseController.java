package com.travelsync.controller;

import com.travelsync.dto.expense.ExpenseRequest;
import com.travelsync.dto.expense.ExpenseResponse;
import com.travelsync.dto.expense.PaymentRecordRequest;
import com.travelsync.dto.expense.PaymentRecordResponse;
import com.travelsync.service.ExpenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;

    // GET all expenses for the logged-in user
    @GetMapping
    public ResponseEntity<List<ExpenseResponse>> getMyExpenses(Authentication auth) {
        return ResponseEntity.ok(expenseService.getMyExpenses(auth.getName()));
    }

    // GET expenses filtered by trip
    @GetMapping("/trip/{tripId}")
    public ResponseEntity<List<ExpenseResponse>> getExpensesByTrip(@PathVariable Long tripId) {
        return ResponseEntity.ok(expenseService.getExpensesByTrip(tripId));
    }

    // POST create a new expense
    @PostMapping
    public ResponseEntity<ExpenseResponse> addExpense(
            @RequestBody ExpenseRequest request,
            Authentication auth) {
        return ResponseEntity.ok(expenseService.addExpense(auth.getName(), request));
    }

    // DELETE an expense
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteExpense(@PathVariable Long id, Authentication auth) {
        expenseService.deleteExpense(id, auth.getName());
        return ResponseEntity.noContent().build();
    }

    // GET payments for a trip
    @GetMapping("/payments/trip/{tripId}")
    public ResponseEntity<List<PaymentRecordResponse>> getPaymentsByTrip(@PathVariable Long tripId) {
        return ResponseEntity.ok(expenseService.getPaymentsByTrip(tripId));
    }

    // POST create a new payment record (client booking payment, pool contribution, or settlement)
    @PostMapping("/payments")
    public ResponseEntity<PaymentRecordResponse> addPaymentRecord(
            @RequestBody PaymentRecordRequest request,
            Authentication auth) {
        return ResponseEntity.ok(expenseService.addPaymentRecord(auth.getName(), request));
    }

    // DELETE a payment record
    @DeleteMapping("/payments/{id}")
    public ResponseEntity<Void> deletePaymentRecord(@PathVariable Long id, Authentication auth) {
        expenseService.deletePaymentRecord(id, auth.getName());
        return ResponseEntity.noContent().build();
    }
}

