package com.travelsync.service;

import com.travelsync.dto.trip.CreateTripRequest;
import com.travelsync.dto.trip.JoinTripRequest;
import com.travelsync.dto.trip.TripMemberResponse;
import com.travelsync.dto.trip.TripResponse;
import com.travelsync.entity.Trip;
import com.travelsync.entity.TripMember;
import com.travelsync.entity.User;
import com.travelsync.repository.TripMemberRepository;
import com.travelsync.repository.TripRepository;
import com.travelsync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TripService {

    private final TripRepository tripRepository;
    private final UserRepository userRepository;
    private final TripMemberRepository tripMemberRepository;

    // Create Trip
    public TripResponse createTrip(
            CreateTripRequest request,
            String userEmail
    ) {
        User organizer = userRepository
                .findByEmail(userEmail)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        String generatedCode = "TRIP-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        Trip trip = Trip.builder()
                .destination(request.getDestination())
                .description(request.getDescription())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .budget(request.getBudget())
                .status("Upcoming")
                .inviteCode(generatedCode)
                .organizer(organizer)
                .build();

        Trip savedTrip = tripRepository.save(trip);

        // Register organizer in trip_members table
        TripMember member = TripMember.builder()
                .trip(savedTrip)
                .user(organizer)
                .role("ORGANIZER")
                .build();
        tripMemberRepository.save(member);

        return mapToResponse(savedTrip, userEmail);
    }

    // Join Trip via Invite Code
    public TripResponse joinTripByCode(
            JoinTripRequest request,
            String userEmail
    ) {
        if (request.getInviteCode() == null || request.getInviteCode().trim().isEmpty()) {
            throw new RuntimeException("Trip invite code is required");
        }

        String code = request.getInviteCode().trim().toUpperCase();

        Trip trip = tripRepository.findByInviteCode(code)
                .orElseThrow(() -> new RuntimeException("Invalid invite code. No trip found with code: " + code));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Check if already a member
        Optional<TripMember> existingMember = tripMemberRepository.findByTripAndUser(trip, user);
        if (existingMember.isEmpty()) {
            TripMember newMember = TripMember.builder()
                    .trip(trip)
                    .user(user)
                    .role("MEMBER")
                    .build();
            tripMemberRepository.save(newMember);
        }

        return mapToResponse(trip, userEmail);
    }

    // Get all trips for logged-in user (Organized OR Joined as Member)
    public List<TripResponse> getMyTrips(String userEmail) {
        User user = userRepository
                .findByEmail(userEmail)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        // Trips organized by user
        List<Trip> organizedTrips = tripRepository.findByOrganizer(user);

        // Trips where user is registered as a member
        List<Trip> memberTrips = tripMemberRepository.findByUserOrderByJoinedAtDesc(user)
                .stream()
                .map(TripMember::getTrip)
                .filter(Objects::nonNull)
                .toList();

        // Combine unique trips
        Map<Long, Trip> allTripsMap = new LinkedHashMap<>();
        for (Trip t : organizedTrips) {
            allTripsMap.put(t.getId(), t);
        }
        for (Trip t : memberTrips) {
            allTripsMap.putIfAbsent(t.getId(), t);
        }

        return allTripsMap.values()
                .stream()
                .map(trip -> mapToResponse(trip, userEmail))
                .collect(Collectors.toList());
    }

    // Get trip by ID (allows organizer OR joined members)
    public TripResponse getTripById(
            Long id,
            String userEmail
    ) {
        Trip trip = tripRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Trip not found")
                );

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        boolean isOrganizer = trip.getOrganizer() != null && trip.getOrganizer().getEmail().equals(userEmail);
        boolean isMember = tripMemberRepository.existsByTripAndUser(trip, user);

        // Allow access if organizer or member
        if (!isOrganizer && !isMember) {
            throw new RuntimeException("You are not allowed to access this trip. Please join using the trip invite code.");
        }

        return mapToResponse(trip, userEmail);
    }

    // Get members of a trip
    public List<TripMemberResponse> getTripMembers(Long tripId) {
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new RuntimeException("Trip not found"));

        return tripMemberRepository.findByTripOrderByJoinedAtAsc(trip)
                .stream()
                .map(m -> TripMemberResponse.builder()
                        .id(m.getId())
                        .userId(m.getUser().getId())
                        .fullName(m.getUser().getFullName())
                        .email(m.getUser().getEmail())
                        .role(m.getRole())
                        .joinedAt(m.getJoinedAt())
                        .build())
                .collect(Collectors.toList());
    }

    // Leave a trip
    public void leaveTrip(Long tripId, String userEmail) {
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new RuntimeException("Trip not found"));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (trip.getOrganizer() != null && trip.getOrganizer().getEmail().equals(userEmail)) {
            throw new RuntimeException("Organizer cannot leave the trip. Delete the trip instead if you want to cancel it.");
        }

        tripMemberRepository.deleteByTripAndUser(trip, user);
    }

    // Delete Trip (only organizer)
    public void deleteTrip(
            Long id,
            String userEmail
    ) {
        Trip trip = tripRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Trip not found")
                );

        if (!trip.getOrganizer().getEmail().equals(userEmail)) {
            throw new RuntimeException(
                    "Only the organizer can delete this trip"
            );
        }

        tripRepository.delete(trip);
    }

    // Convert Entity to Response DTO
    private TripResponse mapToResponse(Trip trip, String currentUserEmail) {
        List<TripMember> members = tripMemberRepository.findByTripOrderByJoinedAtAsc(trip);
        int memberCount = members.isEmpty() ? 1 : members.size();

        boolean isOrganizer = trip.getOrganizer() != null && trip.getOrganizer().getEmail().equals(currentUserEmail);

        return TripResponse.builder()
                .id(trip.getId())
                .destination(trip.getDestination())
                .description(trip.getDescription())
                .startDate(trip.getStartDate())
                .endDate(trip.getEndDate())
                .budget(trip.getBudget())
                .status(trip.getStatus() != null ? trip.getStatus() : "Upcoming")
                .inviteCode(trip.getInviteCode())
                .organizerName(trip.getOrganizer() != null ? trip.getOrganizer().getFullName() : "Trip Leader")
                .membersCount(memberCount)
                .isOrganizer(isOrganizer)
                .build();
    }
}