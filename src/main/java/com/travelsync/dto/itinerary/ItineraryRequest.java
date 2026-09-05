package com.travelsync.dto.itinerary;

import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ItineraryRequest {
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
}
