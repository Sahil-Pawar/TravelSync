package com.travelsync.service;

import com.travelsync.dto.dashboard.DashboardResponse;
import com.travelsync.entity.Trip;
import com.travelsync.entity.TripMember;
import com.travelsync.entity.User;
import com.travelsync.repository.ExpenseRepository;
import com.travelsync.repository.TripMemberRepository;
import com.travelsync.repository.TripRepository;
import com.travelsync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final UserRepository userRepository;
    private final TripRepository tripRepository;
    private final TripMemberRepository tripMemberRepository;
    private final ExpenseRepository expenseRepository;

    public DashboardResponse getDashboard(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // All trips user organizes
        List<Trip> organizedTrips = tripRepository.findByOrganizer(user);

        // All trips user has joined
        List<Trip> memberTrips = tripMemberRepository.findByUserOrderByJoinedAtDesc(user)
                .stream()
                .map(TripMember::getTrip)
                .filter(Objects::nonNull)
                .toList();

        // Combine unique trips
        Map<Long, Trip> uniqueTrips = new LinkedHashMap<>();
        for (Trip t : organizedTrips) {
            uniqueTrips.put(t.getId(), t);
        }
        for (Trip t : memberTrips) {
            uniqueTrips.putIfAbsent(t.getId(), t);
        }

        long totalTrips = uniqueTrips.size();
        long plannedTrips = 0;
        long completedTrips = 0;
        long cancelledTrips = 0;
        double totalBudget = 0.0;

        for (Trip t : uniqueTrips.values()) {
            String status = t.getStatus() != null ? t.getStatus().toUpperCase() : "UPCOMING";
            if (status.contains("COMPLETED")) {
                completedTrips++;
            } else if (status.contains("CANCEL")) {
                cancelledTrips++;
            } else {
                plannedTrips++;
            }

            if (t.getBudget() != null) {
                totalBudget += t.getBudget();
            }
        }

        Double totalSpent = expenseRepository.getTotalSpentByUser(user);

        return DashboardResponse.builder()
                .totalTrips(totalTrips)
                .plannedTrips(plannedTrips)
                .completedTrips(completedTrips)
                .cancelledTrips(cancelledTrips)
                .totalBudget(totalBudget)
                .totalSpent(totalSpent != null ? totalSpent : 0.0)
                .build();
    }
}