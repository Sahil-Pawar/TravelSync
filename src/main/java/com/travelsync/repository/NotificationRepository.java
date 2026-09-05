package com.travelsync.repository;

import com.travelsync.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByRecipientIdOrderByCreatedAtDesc(Long recipientId);
    
    @org.springframework.data.jpa.repository.Query("SELECT n FROM Notification n WHERE n.recipient.id = :recipientId AND n.isRead = false ORDER BY n.createdAt DESC")
    List<Notification> findUnreadByRecipientId(@org.springframework.data.repository.query.Param("recipientId") Long recipientId);
    
    void deleteByTripId(Long tripId);
}
