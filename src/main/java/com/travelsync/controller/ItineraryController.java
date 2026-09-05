package com.travelsync.controller;

import com.travelsync.dto.itinerary.ItineraryRequest;
import com.travelsync.dto.itinerary.ItineraryResponse;
import com.travelsync.service.ItineraryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class ItineraryController {

    private final ItineraryService itineraryService;

    // GET all itinerary items for a trip
    @GetMapping("/api/trips/{tripId}/itinerary")
    public ResponseEntity<List<ItineraryResponse>> getTripItinerary(@PathVariable Long tripId) {
        return ResponseEntity.ok(itineraryService.getTripItinerary(tripId));
    }

    // POST add a new itinerary item to a trip
    @PostMapping("/api/trips/{tripId}/itinerary")
    public ResponseEntity<ItineraryResponse> addItineraryItem(
            @PathVariable Long tripId,
            @RequestBody ItineraryRequest request,
            Authentication auth) {
        return ResponseEntity.ok(itineraryService.addItineraryItem(tripId, request, auth.getName()));
    }

    // PUT update an itinerary item
    @PutMapping("/api/itinerary/{id}")
    public ResponseEntity<ItineraryResponse> updateItineraryItem(
            @PathVariable Long id,
            @RequestBody ItineraryRequest request,
            Authentication auth) {
        return ResponseEntity.ok(itineraryService.updateItineraryItem(id, request, auth.getName()));
    }

    // PATCH toggle completed state
    @PatchMapping("/api/itinerary/{id}/toggle")
    public ResponseEntity<ItineraryResponse> toggleItemCompleted(
            @PathVariable Long id,
            Authentication auth) {
        return ResponseEntity.ok(itineraryService.toggleItemCompleted(id, auth.getName()));
    }

    // DELETE an itinerary item
    @DeleteMapping("/api/itinerary/{id}")
    public ResponseEntity<Void> deleteItineraryItem(
            @PathVariable Long id,
            Authentication auth) {
        itineraryService.deleteItineraryItem(id, auth.getName());
        return ResponseEntity.noContent().build();
    }
}
