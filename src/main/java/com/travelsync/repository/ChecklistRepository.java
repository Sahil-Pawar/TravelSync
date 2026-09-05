package com.travelsync.repository;

import com.travelsync.entity.ChecklistItem;
import com.travelsync.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChecklistRepository extends JpaRepository<ChecklistItem, Long> {

    List<ChecklistItem> findByUserOrderByCreatedAtAsc(User user);

    List<ChecklistItem> findByUserAndTripIdOrderByCreatedAtAsc(User user, Long tripId);

    List<ChecklistItem> findByTripIdOrderByCreatedAtAsc(Long tripId);

    void deleteByTripId(Long tripId);
}
