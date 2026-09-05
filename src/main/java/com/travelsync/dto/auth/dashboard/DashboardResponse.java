package com.travelsync.dto.dashboard;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {

    private long totalTrips;
    private long plannedTrips;
    private long completedTrips;
    private long cancelledTrips;

    private double totalBudget;
    private double totalSpent;
}