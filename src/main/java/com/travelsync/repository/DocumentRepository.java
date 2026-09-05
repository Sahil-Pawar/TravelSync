package com.travelsync.repository;

import com.travelsync.entity.TripDocument;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DocumentRepository extends JpaRepository<TripDocument, Long> {
    List<TripDocument> findByTripIdOrderByUploadedAtDesc(Long tripId);
    List<TripDocument> findByTripIdInAndIsMemoryTrueOrderByUploadedAtDesc(List<Long> tripIds);
}
