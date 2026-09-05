package com.travelsync.controller;

import com.travelsync.dto.document.DocumentResponse;
import com.travelsync.entity.Trip;
import com.travelsync.entity.TripDocument;
import com.travelsync.entity.TripMember;
import com.travelsync.entity.User;
import com.travelsync.repository.DocumentRepository;
import com.travelsync.repository.TripMemberRepository;
import com.travelsync.repository.TripRepository;
import com.travelsync.repository.UserRepository;
import com.travelsync.service.CloudinaryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/trips/{tripId}/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentRepository documentRepository;
    private final TripRepository tripRepository;
    private final TripMemberRepository tripMemberRepository;
    private final UserRepository userRepository;
    private final CloudinaryService cloudinaryService;

    private User getUser(Authentication authentication) {
        if (authentication.getPrincipal() instanceof UserDetails userDetails) {
            return userRepository.findByEmail(userDetails.getUsername())
                    .orElseThrow(() -> new RuntimeException("User not found"));
        }
        throw new RuntimeException("Unauthorized");
    }

    private void verifyTripMembership(Long tripId, Long userId) {
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new RuntimeException("Trip not found"));
        
        if (trip.getOrganizer().getId().equals(userId)) {
            return;
        }

        TripMember member = tripMemberRepository.findByTripIdAndUserId(tripId, userId)
                .orElseThrow(() -> new RuntimeException("Not a member of this trip"));
    }

    @PostMapping
    public ResponseEntity<DocumentResponse> uploadDocument(
            @PathVariable Long tripId,
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {
        try {
            User user = getUser(authentication);
            verifyTripMembership(tripId, user.getId());

            Trip trip = tripRepository.findById(tripId).orElseThrow();

            // Upload to Cloudinary
            String fileUrl = cloudinaryService.uploadFile(file);

            // Extract public ID from URL if needed for deletion later
            // (A simple approach is to rely on the URL for display)
            String publicId = fileUrl.substring(fileUrl.lastIndexOf("/") + 1, fileUrl.lastIndexOf("."));

            TripDocument document = TripDocument.builder()
                    .trip(trip)
                    .uploader(user)
                    .fileName(file.getOriginalFilename() != null ? file.getOriginalFilename() : "document")
                    .fileType(file.getContentType())
                    .fileUrl(fileUrl)
                    .cloudinaryPublicId(publicId)
                    .build();

            TripDocument saved = documentRepository.save(document);
            return ResponseEntity.ok(toResponse(saved));
        } catch (Exception e) {
            throw new RuntimeException("Failed to upload document", e);
        }
    }

    @GetMapping
    public ResponseEntity<List<DocumentResponse>> getDocuments(
            @PathVariable Long tripId,
            Authentication authentication) {
        User user = getUser(authentication);
        verifyTripMembership(tripId, user.getId());

        List<DocumentResponse> documents = documentRepository.findByTripIdOrderByUploadedAtDesc(tripId)
                .stream().map(this::toResponse).collect(Collectors.toList());
        return ResponseEntity.ok(documents);
    }

    @DeleteMapping("/{documentId}")
    public ResponseEntity<Void> deleteDocument(
            @PathVariable Long tripId,
            @PathVariable Long documentId,
            Authentication authentication) {
        try {
            User user = getUser(authentication);
            verifyTripMembership(tripId, user.getId());

            TripDocument document = documentRepository.findById(documentId)
                    .orElseThrow(() -> new RuntimeException("Document not found"));

            // Verify owner or organizer
            Trip trip = tripRepository.findById(tripId).orElseThrow();
            if (!document.getUploader().getId().equals(user.getId()) && !trip.getOrganizer().getId().equals(user.getId())) {
                throw new RuntimeException("Not authorized to delete this document");
            }

            cloudinaryService.deleteFile(document.getCloudinaryPublicId());
            documentRepository.delete(document);

            return ResponseEntity.ok().build();
        } catch (Exception e) {
            throw new RuntimeException("Failed to delete document", e);
        }
    }

    @PatchMapping("/{documentId}/toggle-memory")
    public ResponseEntity<DocumentResponse> toggleMemory(
            @PathVariable Long tripId,
            @PathVariable Long documentId,
            Authentication authentication) {
        User user = getUser(authentication);
        verifyTripMembership(tripId, user.getId());

        TripDocument document = documentRepository.findById(documentId)
                .orElseThrow(() -> new RuntimeException("Document not found"));

        // Verify owner or organizer
        Trip trip = tripRepository.findById(tripId).orElseThrow();
        if (!document.getUploader().getId().equals(user.getId()) && !trip.getOrganizer().getId().equals(user.getId())) {
            throw new RuntimeException("Not authorized to modify this document");
        }

        document.setIsMemory(!document.getIsMemory());
        TripDocument saved = documentRepository.save(document);
        return ResponseEntity.ok(toResponse(saved));
    }

    private DocumentResponse toResponse(TripDocument doc) {
        return DocumentResponse.builder()
                .id(doc.getId())
                .fileName(doc.getFileName())
                .fileType(doc.getFileType())
                .fileUrl(doc.getFileUrl())
                .tripId(doc.getTrip().getId())
                .uploaderName(doc.getUploader().getFullName())
                .uploaderEmail(doc.getUploader().getEmail())
                .uploadedAt(doc.getUploadedAt())
                .isMemory(doc.getIsMemory())
                .build();
    }
}
