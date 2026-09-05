package com.travelsync.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "trips")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Trip {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String destination;

    private String description;

    private LocalDate startDate;

    private LocalDate endDate;

    private Double budget;

    private String status;

    @Column(unique = true, length = 32)
    private String inviteCode;

    // User who creates and organizes the trip
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User organizer;

    @PrePersist
    public void onCreate() {
        if (inviteCode == null || inviteCode.trim().isEmpty()) {
            inviteCode = "TRIP-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        }
        if (status == null || status.trim().isEmpty()) {
            status = "Upcoming";
        }
    }
}