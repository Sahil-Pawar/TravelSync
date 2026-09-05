package com.travelsync.repository;

import com.travelsync.entity.Trip;
import com.travelsync.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TripRepository extends JpaRepository<Trip, Long> {

    List<Trip> findByOrganizer(User organizer);

    Optional<Trip> findByInviteCode(String inviteCode);

    long countByOrganizer(User organizer);

    long countByOrganizerAndStatus(User organizer, String status);

    @Query("SELECT COALESCE(SUM(t.budget), 0.0) FROM Trip t WHERE t.organizer = :organizer")
    Double getTotalBudget(@Param("organizer") User organizer);
}