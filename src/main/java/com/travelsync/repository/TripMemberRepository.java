package com.travelsync.repository;

import com.travelsync.entity.Trip;
import com.travelsync.entity.TripMember;
import com.travelsync.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TripMemberRepository extends JpaRepository<TripMember, Long> {

    List<TripMember> findByTripOrderByJoinedAtAsc(Trip trip);

    List<TripMember> findByTripIdOrderByJoinedAtAsc(Long tripId);

    List<TripMember> findByUserOrderByJoinedAtDesc(User user);

    Optional<TripMember> findByTripAndUser(Trip trip, User user);

    Optional<TripMember> findByTripIdAndUserId(Long tripId, Long userId);

    boolean existsByTripAndUser(Trip trip, User user);

    boolean existsByTripIdAndUserId(Long tripId, Long userId);

    void deleteByTripAndUser(Trip trip, User user);
}
