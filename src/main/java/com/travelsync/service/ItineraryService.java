package com.travelsync.service;

import com.travelsync.dto.itinerary.ItineraryRequest;
import com.travelsync.dto.itinerary.ItineraryResponse;
import com.travelsync.entity.ItineraryItem;
import com.travelsync.entity.Trip;
import com.travelsync.entity.User;
import com.travelsync.repository.ItineraryRepository;
import com.travelsync.repository.TripMemberRepository;
import com.travelsync.repository.TripRepository;
import com.travelsync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ItineraryService {

    private final ItineraryRepository itineraryRepository;
    private final TripRepository tripRepository;
    private final TripMemberRepository tripMemberRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final SimpMessagingTemplate messagingTemplate;

    private void assertTripAccess(Trip trip, User user) {
        if (trip == null) {
            throw new RuntimeException("Trip not found");
        }
        boolean isOrganizer = trip.getOrganizer() != null
                && trip.getOrganizer().getEmail() != null
                && trip.getOrganizer().getEmail().equalsIgnoreCase(user.getEmail());
        boolean isMember = tripMemberRepository.existsByTripIdAndUserId(trip.getId(), user.getId());
        if (!isOrganizer && !isMember) {
            throw new RuntimeException("Unauthorized: You are not a member of this trip");
        }
    }

    public List<ItineraryResponse> getTripItinerary(Long tripId) {
        return itineraryRepository.findByTripIdOrderByDayNumberAscTimeAsc(tripId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<ItineraryResponse> getTripItineraryByDay(Long tripId, Integer dayNumber) {
        return itineraryRepository.findByTripIdAndDayNumberOrderByTimeAsc(tripId, dayNumber)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public ItineraryResponse addItineraryItem(Long tripId, ItineraryRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new RuntimeException("Trip not found"));

        // Allow organizer OR any joined trip member to add itinerary activities
        assertTripAccess(trip, user);

        ItineraryItem item = ItineraryItem.builder()
                .trip(trip)
                .dayNumber(request.getDayNumber() != null ? request.getDayNumber() : 1)
                .date(request.getDate())
                .time(request.getTime())
                .title(request.getTitle())
                .category(request.getCategory() != null ? request.getCategory() : "Activity")
                .location(request.getLocation())
                .notes(request.getNotes())
                .cost(request.getCost())
                .completed(request.getCompleted() != null ? request.getCompleted() : false)
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .build();

        ItineraryItem saved = itineraryRepository.save(item);
        ItineraryResponse response = toResponse(saved);

        // Broadcast to all active viewers of this trip in real-time
        messagingTemplate.convertAndSend("/topic/trip/" + tripId + "/itinerary", response);

        notificationService.notifyTripMembers(tripId, user.getFullName() + " added a new spot: " + request.getTitle(), "ITINERARY", userEmail);
        
        return response;
    }

    public ItineraryResponse updateItineraryItem(Long itemId, ItineraryRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        ItineraryItem item = itineraryRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Itinerary item not found"));

        Trip trip = item.getTrip();
        assertTripAccess(trip, user);

        if (request.getDayNumber() != null) {
            item.setDayNumber(request.getDayNumber());
        }
        if (request.getDate() != null) {
            item.setDate(request.getDate());
        }
        if (request.getTime() != null) {
            item.setTime(request.getTime());
        }
        if (request.getTitle() != null) {
            item.setTitle(request.getTitle());
        }
        if (request.getCategory() != null) {
            item.setCategory(request.getCategory());
        }
        if (request.getLocation() != null) {
            item.setLocation(request.getLocation());
        }
        if (request.getNotes() != null) {
            item.setNotes(request.getNotes());
        }
        if (request.getCost() != null) {
            item.setCost(request.getCost());
        }
        if (request.getCompleted() != null) {
            item.setCompleted(request.getCompleted());
        }
        if (request.getLatitude() != null) {
            item.setLatitude(request.getLatitude());
        }
        if (request.getLongitude() != null) {
            item.setLongitude(request.getLongitude());
        }

        ItineraryItem updated = itineraryRepository.save(item);
        ItineraryResponse response = toResponse(updated);

        // Broadcast updated item to all trip members in real-time
        if (item.getTrip() != null) {
            Long tripId = item.getTrip().getId();
            messagingTemplate.convertAndSend("/topic/trip/" + tripId + "/itinerary", response);
            notificationService.notifyTripMembers(
                    tripId,
                    user.getFullName() + " updated itinerary spot: " + updated.getTitle(),
                    "ITINERARY",
                    userEmail
            );
        }

        return response;
    }

    public ItineraryResponse toggleItemCompleted(Long itemId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        ItineraryItem item = itineraryRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Itinerary item not found"));

        assertTripAccess(item.getTrip(), user);

        item.setCompleted(item.getCompleted() == null || !item.getCompleted());
        ItineraryItem updated = itineraryRepository.save(item);
        ItineraryResponse response = toResponse(updated);

        // Broadcast real-time toggle to all trip members
        if (item.getTrip() != null) {
            Long tripId = item.getTrip().getId();
            messagingTemplate.convertAndSend("/topic/trip/" + tripId + "/itinerary", response);

            String actorName = user.getFullName() != null ? user.getFullName() : "Trip Member";
            String statusText = Boolean.TRUE.equals(item.getCompleted()) ? "Visited & Completed ✅" : "Pending ⏳";
            notificationService.notifyTripMembers(
                tripId,
                actorName + " marked '" + item.getTitle() + "' as " + statusText,
                "ITINERARY",
                userEmail
            );
        }

        return response;
    }

    public void deleteItineraryItem(Long itemId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        ItineraryItem item = itineraryRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Itinerary item not found"));

        Trip trip = item.getTrip();
        assertTripAccess(trip, user);

        Long tripId = trip != null ? trip.getId() : null;
        String deletedTitle = item.getTitle();
        itineraryRepository.delete(item);

        if (tripId != null) {
            // Broadcast deletion event
            ItineraryResponse deleteEvent = ItineraryResponse.builder().id(itemId).tripId(tripId).title("DELETED").build();
            messagingTemplate.convertAndSend("/topic/trip/" + tripId + "/itinerary", deleteEvent);
            notificationService.notifyTripMembers(
                    tripId,
                    user.getFullName() + " removed itinerary spot: " + deletedTitle,
                    "ITINERARY",
                    userEmail
            );
        }
    }

    private ItineraryResponse toResponse(ItineraryItem item) {
        return ItineraryResponse.builder()
                .id(item.getId())
                .tripId(item.getTrip() != null ? item.getTrip().getId() : null)
                .dayNumber(item.getDayNumber())
                .date(item.getDate())
                .time(item.getTime())
                .title(item.getTitle())
                .category(item.getCategory())
                .location(item.getLocation())
                .notes(item.getNotes())
                .cost(item.getCost())
                .completed(item.getCompleted() != null && item.getCompleted())
                .latitude(item.getLatitude())
                .longitude(item.getLongitude())
                .createdAt(item.getCreatedAt())
                .build();
    }
}
