package com.travelsync.service;

import com.travelsync.dto.expense.ExpenseRequest;
import com.travelsync.dto.expense.ExpenseResponse;
import com.travelsync.dto.expense.PaymentRecordRequest;
import com.travelsync.dto.expense.PaymentRecordResponse;
import com.travelsync.entity.Expense;
import com.travelsync.entity.PaymentRecord;
import com.travelsync.entity.Trip;
import com.travelsync.entity.User;
import com.travelsync.repository.ExpenseRepository;
import com.travelsync.repository.PaymentRecordRepository;
import com.travelsync.repository.TripRepository;
import com.travelsync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final PaymentRecordRepository paymentRecordRepository;
    private final UserRepository userRepository;
    private final TripRepository tripRepository;
    private final NotificationService notificationService;

    public ExpenseResponse addExpense(String email, ExpenseRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Trip trip = null;
        if (request.getTripId() != null) {
            trip = tripRepository.findById(request.getTripId()).orElse(null);
        }

        Expense expense = Expense.builder()
                .title(request.getTitle())
                .category(request.getCategory())
                .amount(request.getAmount())
                .date(request.getDate())
                .paidBy(request.getPaidBy() != null ? request.getPaidBy() : user.getFullName())
                .user(user)
                .trip(trip)
                .build();

        Expense saved = expenseRepository.save(expense);

        if (trip != null) {
            notificationService.notifyTripMembers(trip.getId(), user.getFullName() + " added a new expense: " + request.getTitle() + " (₹" + request.getAmount() + ")", "EXPENSE", email);
        }

        return toResponse(saved);
    }

    public List<ExpenseResponse> getMyExpenses(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return expenseRepository.findByUserOrderByCreatedAtDesc(user)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<ExpenseResponse> getExpensesByTrip(Long tripId) {
        return expenseRepository.findByTripIdOrderByCreatedAtDesc(tripId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public void deleteExpense(Long id, String email) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Expense not found"));

        boolean isCreator = expense.getUser() != null && expense.getUser().getEmail().equalsIgnoreCase(email);
        boolean isOrganizer = expense.getTrip() != null 
                && expense.getTrip().getOrganizer() != null 
                && expense.getTrip().getOrganizer().getEmail().equalsIgnoreCase(email);

        if (!isCreator && !isOrganizer) {
            throw new RuntimeException("Unauthorized: Only the expense creator or trip organizer can delete this expense");
        }

        expenseRepository.delete(expense);
    }

    // Payment Records (Client Package Payments, Member Contributions, Settle-ups)
    public PaymentRecordResponse addPaymentRecord(String email, PaymentRecordRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Trip trip = null;
        if (request.getTripId() != null) {
            trip = tripRepository.findById(request.getTripId()).orElse(null);
        }

        PaymentRecord record = PaymentRecord.builder()
                .payerName(request.getPayerName())
                .amount(request.getAmount())
                .paymentType(request.getPaymentType() != null ? request.getPaymentType() : "CLIENT_PACKAGE_PAYMENT")
                .paymentMode(request.getPaymentMode() != null ? request.getPaymentMode() : "UPI")
                .referenceId(request.getReferenceId())
                .paymentDate(request.getPaymentDate())
                .notes(request.getNotes())
                .receiptNumber(request.getReceiptNumber())
                .status("CONFIRMED")
                .user(user)
                .trip(trip)
                .build();

        PaymentRecord saved = paymentRecordRepository.save(record);

        if (trip != null) {
            notificationService.notifyTripMembers(
                    trip.getId(),
                    "Payment of ₹" + request.getAmount() + " recorded for " + request.getPayerName() + " (" + request.getPaymentMode() + ")",
                    "PAYMENT",
                    email
            );
        }

        return toPaymentResponse(saved);
    }

    public List<PaymentRecordResponse> getPaymentsByTrip(Long tripId) {
        return paymentRecordRepository.findByTripIdOrderByPaymentDateDesc(tripId)
                .stream()
                .map(this::toPaymentResponse)
                .collect(Collectors.toList());
    }

    public List<PaymentRecordResponse> getPaymentsByUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return paymentRecordRepository.findByUserIdOrderByPaymentDateDesc(user.getId())
                .stream()
                .map(this::toPaymentResponse)
                .collect(Collectors.toList());
    }

    public void deletePaymentRecord(Long id, String email) {
        PaymentRecord record = paymentRecordRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payment record not found"));
        paymentRecordRepository.delete(record);
    }

    private ExpenseResponse toResponse(Expense expense) {
        return ExpenseResponse.builder()
                .id(expense.getId())
                .title(expense.getTitle())
                .category(expense.getCategory())
                .amount(expense.getAmount())
                .date(expense.getDate())
                .paidBy(expense.getPaidBy())
                .tripId(expense.getTrip() != null ? expense.getTrip().getId() : null)
                .tripDestination(expense.getTrip() != null ? expense.getTrip().getDestination() : null)
                .createdByEmail(expense.getUser() != null ? expense.getUser().getEmail() : null)
                .createdByName(expense.getUser() != null ? expense.getUser().getFullName() : null)
                .createdAt(expense.getCreatedAt())
                .build();
    }

    private PaymentRecordResponse toPaymentResponse(PaymentRecord record) {
        return PaymentRecordResponse.builder()
                .id(record.getId())
                .tripId(record.getTrip() != null ? record.getTrip().getId() : null)
                .payerName(record.getPayerName())
                .amount(record.getAmount())
                .paymentType(record.getPaymentType())
                .paymentMode(record.getPaymentMode())
                .referenceId(record.getReferenceId())
                .paymentDate(record.getPaymentDate())
                .status(record.getStatus())
                .notes(record.getNotes())
                .receiptNumber(record.getReceiptNumber())
                .createdAt(record.getCreatedAt())
                .build();
    }
}
