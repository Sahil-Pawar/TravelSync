package com.travelsync.service;

import com.travelsync.dto.checklist.ChecklistRequest;
import com.travelsync.dto.checklist.ChecklistResponse;
import com.travelsync.entity.ChecklistItem;
import com.travelsync.entity.Trip;
import com.travelsync.entity.User;
import com.travelsync.repository.ChecklistRepository;
import com.travelsync.repository.TripRepository;
import com.travelsync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChecklistService {

    private final ChecklistRepository checklistRepository;
    private final UserRepository userRepository;
    private final TripRepository tripRepository;

    // Get checklist items - if tripId is provided, returns the shared trip checklist
    public List<ChecklistResponse> getChecklist(String userEmail, Long tripId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<ChecklistItem> items;
        if (tripId != null) {
            // Shared trip checklist: All trip members and leaders view the same checklist
            items = checklistRepository.findByTripIdOrderByCreatedAtAsc(tripId);
        } else {
            // Global checklist items created by this user
            items = checklistRepository.findByUserOrderByCreatedAtAsc(user);
        }

        return items.stream().map(this::toResponse).collect(Collectors.toList());
    }

    // Add item - sets author and links to the trip
    public ChecklistResponse addChecklistItem(String userEmail, ChecklistRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Trip trip = null;
        if (request.getTripId() != null) {
            trip = tripRepository.findById(request.getTripId()).orElse(null);
        }

        ChecklistItem item = ChecklistItem.builder()
                .text(request.getText())
                .category(request.getCategory() != null ? request.getCategory() : "General")
                .completed(request.getCompleted() != null ? request.getCompleted() : false)
                .user(user)
                .trip(trip)
                .build();

        ChecklistItem saved = checklistRepository.save(item);
        return toResponse(saved);
    }

    // Update item - allows leader or members to update items in their trip
    public ChecklistResponse updateChecklistItem(Long id, ChecklistRequest request, String userEmail) {
        ChecklistItem item = checklistRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Checklist item not found"));

        if (request.getText() != null) {
            item.setText(request.getText());
        }
        if (request.getCategory() != null) {
            item.setCategory(request.getCategory());
        }
        if (request.getCompleted() != null) {
            item.setCompleted(request.getCompleted());
        }

        ChecklistItem updated = checklistRepository.save(item);
        return toResponse(updated);
    }

    // Toggle completed - any member can check/uncheck items for the trip
    public ChecklistResponse toggleChecklistItem(Long id, String userEmail) {
        ChecklistItem item = checklistRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Checklist item not found"));

        item.setCompleted(item.getCompleted() == null || !item.getCompleted());
        ChecklistItem updated = checklistRepository.save(item);
        return toResponse(updated);
    }

    // Reset progress for the entire trip checklist
    public List<ChecklistResponse> resetChecklist(String userEmail, Long tripId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<ChecklistItem> items;
        if (tripId != null) {
            items = checklistRepository.findByTripIdOrderByCreatedAtAsc(tripId);
        } else {
            items = checklistRepository.findByUserOrderByCreatedAtAsc(user);
        }

        for (ChecklistItem item : items) {
            item.setCompleted(false);
        }
        List<ChecklistItem> saved = checklistRepository.saveAll(items);
        return saved.stream().map(this::toResponse).collect(Collectors.toList());
    }

    // Trip Leader/Admin seeds default packing list for the shared trip
    public List<ChecklistResponse> seedDefaultPackingList(Long tripId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Trip trip = null;
        if (tripId != null) {
            trip = tripRepository.findById(tripId).orElse(null);
        }

        List<String[]> defaultItems = Arrays.asList(
                new String[]{"Passports / Government ID Cards", "Documents"},
                new String[]{"Flight Tickets & Boarding Passes", "Documents"},
                new String[]{"Hotel & Stay Reservation Proofs", "Documents"},
                new String[]{"Travel Insurance Policy", "Documents"},
                new String[]{"Comfortable Walking Shoes", "Clothing"},
                new String[]{"Evening Outfits & Light Jackets", "Clothing"},
                new String[]{"Sunglasses & Sun Hats", "Clothing"},
                new String[]{"Phone Chargers & Power Banks", "Electronics"},
                new String[]{"Universal Travel Adapter", "Electronics"},
                new String[]{"Noise-Cancelling Headphones", "Electronics"},
                new String[]{"Sunscreen SPF 50+ & Lip Balm", "Toiletries"},
                new String[]{"Toothbrush & Travel Toothpaste", "Toiletries"},
                new String[]{"First Aid Kit & Bandages", "Health"},
                new String[]{"Prescription Medications", "Health"}
        );

        final Trip finalTrip = trip;
        List<ChecklistItem> createdItems = defaultItems.stream().map(d -> ChecklistItem.builder()
                .text(d[0])
                .category(d[1])
                .completed(false)
                .user(user)
                .trip(finalTrip)
                .build()
        ).collect(Collectors.toList());

        List<ChecklistItem> saved = checklistRepository.saveAll(createdItems);
        return saved.stream().map(this::toResponse).collect(Collectors.toList());
    }

    // Delete item - allows removing items from the shared checklist
    public void deleteChecklistItem(Long id, String userEmail) {
        ChecklistItem item = checklistRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Checklist item not found"));

        checklistRepository.delete(item);
    }

    private ChecklistResponse toResponse(ChecklistItem item) {
        return ChecklistResponse.builder()
                .id(item.getId())
                .text(item.getText())
                .category(item.getCategory())
                .completed(item.getCompleted() != null && item.getCompleted())
                .tripId(item.getTrip() != null ? item.getTrip().getId() : null)
                .tripDestination(item.getTrip() != null ? item.getTrip().getDestination() : null)
                .creatorName(item.getUser() != null ? item.getUser().getFullName() : null)
                .createdAt(item.getCreatedAt())
                .build();
    }
}
