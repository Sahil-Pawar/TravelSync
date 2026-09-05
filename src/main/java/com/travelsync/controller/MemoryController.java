package com.travelsync.controller;

import com.travelsync.dto.document.MemoryResponse;
import com.travelsync.entity.Trip;
import com.travelsync.entity.TripDocument;
import com.travelsync.entity.TripMember;
import com.travelsync.entity.User;
import com.travelsync.repository.DocumentRepository;
import com.travelsync.repository.TripMemberRepository;
import com.travelsync.repository.TripRepository;
import com.travelsync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@RestController
@RequestMapping("/api/memories")
@RequiredArgsConstructor
public class MemoryController {

    private final DocumentRepository documentRepository;
    private final TripMemberRepository tripMemberRepository;
    private final TripRepository tripRepository;
    private final UserRepository userRepository;

    private User getUser(Authentication authentication) {
        if (authentication.getPrincipal() instanceof UserDetails userDetails) {
            return userRepository.findByEmail(userDetails.getUsername())
                    .orElseThrow(() -> new RuntimeException("User not found"));
        }
        throw new RuntimeException("Unauthorized");
    }

    @GetMapping
    public ResponseEntity<List<MemoryResponse>> getMyMemories(Authentication authentication) {
        User user = getUser(authentication);

        // Find all trips the user is part of (as member or organizer)
        List<Long> memberTripIds = tripMemberRepository.findByUserOrderByJoinedAtDesc(user)
                .stream().map(tm -> tm.getTrip().getId()).collect(Collectors.toList());
        List<Long> organizerTripIds = tripRepository.findByOrganizer(user)
                .stream().map(Trip::getId).collect(Collectors.toList());

        List<Long> allMyTripIds = Stream.concat(memberTripIds.stream(), organizerTripIds.stream())
                .distinct()
                .collect(Collectors.toList());

        if (allMyTripIds.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }

        // Fetch documents
        List<TripDocument> memoryDocs = documentRepository.findByTripIdInAndIsMemoryTrueOrderByUploadedAtDesc(allMyTripIds);

        List<MemoryResponse> responses = memoryDocs.stream().map(doc -> MemoryResponse.builder()
                .id(doc.getId())
                .fileUrl(doc.getFileUrl())
                .caption(doc.getFileName()) // Using filename as caption for now
                .tripName(doc.getTrip().getDestination())
                .tripId(doc.getTrip().getId())
                .uploaderName(doc.getUploader().getFullName())
                .uploadedAt(doc.getUploadedAt())
                .build()).collect(Collectors.toList());

        return ResponseEntity.ok(responses);
    }
}
