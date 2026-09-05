package com.travelsync.dto.itinerary;

import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ItineraryResponse {
    private Long id;
    private Long tripId;
    private Integer dayNumber;
    private LocalDate date;
    private String time;
    private String title;
    private String category;
    private String location;
    private String notes;
    private Double cost;
    private Boolean completed;
    private Double latitude;
    private Double longitude;
    private LocalDateTime createdAt;
}
