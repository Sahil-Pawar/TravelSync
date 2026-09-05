package com.travelsync.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "itinerary_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ItineraryItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer dayNumber;

    private LocalDate date;

    private String time; // e.g. "09:00 AM" or "14:30"

    @Column(nullable = false)
    private String title;

    private String category; // Sightseeing, Food, Transport, Hotel, Activity, Relaxation

    private String location;

    @Column(length = 1000)
    private String notes;

    private Double cost;

    private Double latitude;

    private Double longitude;

    @Builder.Default
    private Boolean completed = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "trip_id", nullable = false)
    private Trip trip;

    private LocalDateTime createdAt;

    @PrePersist
    public void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (completed == null) {
            completed = false;
        }
    }
}
