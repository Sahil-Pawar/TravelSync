package com.travelsync.controller;

import com.travelsync.dto.trip.CreateTripRequest;
import com.travelsync.dto.trip.JoinTripRequest;
import com.travelsync.dto.trip.TripMemberResponse;
import com.travelsync.dto.trip.TripResponse;
import com.travelsync.service.TripService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trips")
@RequiredArgsConstructor
public class TripController {

    private final TripService tripService;

    // Create Trip
    @PostMapping
    public ResponseEntity<TripResponse> createTrip(
            @RequestBody CreateTripRequest request,
            Authentication authentication
    ) {
        String userEmail = authentication.getName();
        TripResponse response = tripService.createTrip(request, userEmail);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // Join Trip via Invite Code
    @PostMapping("/join")
    public ResponseEntity<TripResponse> joinTrip(
            @RequestBody JoinTripRequest request,
            Authentication authentication
    ) {
        String userEmail = authentication.getName();
        TripResponse response = tripService.joinTripByCode(request, userEmail);
        return ResponseEntity.ok(response);
    }

    // Get My Trips (both organized & joined)
    @GetMapping
    public ResponseEntity<List<TripResponse>> getMyTrips(
            Authentication authentication
    ) {
        String userEmail = authentication.getName();
        return ResponseEntity.ok(tripService.getMyTrips(userEmail));
    }

    // Get Trip By ID
    @GetMapping("/{id}")
    public ResponseEntity<TripResponse> getTripById(
            @PathVariable Long id,
            Authentication authentication
    ) {
        String userEmail = authentication.getName();
        return ResponseEntity.ok(tripService.getTripById(id, userEmail));
    }

    // Get Members of a Trip
    @GetMapping("/{id}/members")
    public ResponseEntity<List<TripMemberResponse>> getTripMembers(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(tripService.getTripMembers(id));
    }

    // Leave a Trip
    @DeleteMapping("/{id}/leave")
    public ResponseEntity<String> leaveTrip(
            @PathVariable Long id,
            Authentication authentication
    ) {
        String userEmail = authentication.getName();
        tripService.leaveTrip(id, userEmail);
        return ResponseEntity.ok("Left trip successfully");
    }

    // Delete Trip (organizer only)
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteTrip(
            @PathVariable Long id,
            Authentication authentication
    ) {
        String userEmail = authentication.getName();
        tripService.deleteTrip(id, userEmail);
        return ResponseEntity.ok("Trip deleted successfully");
    }
}