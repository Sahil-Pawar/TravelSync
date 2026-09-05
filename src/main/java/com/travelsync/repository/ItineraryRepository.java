package com.travelsync.repository;

import com.travelsync.entity.ItineraryItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ItineraryRepository extends JpaRepository<ItineraryItem, Long> {

    List<ItineraryItem> findByTripIdOrderByDayNumberAscTimeAsc(Long tripId);

    List<ItineraryItem> findByTripIdAndDayNumberOrderByTimeAsc(Long tripId, Integer dayNumber);

    void deleteByTripId(Long tripId);
}
