package com.travelsync.service;

import com.travelsync.dto.notification.NotificationResponse;
import com.travelsync.entity.Notification;
import com.travelsync.entity.Trip;
import com.travelsync.entity.TripMember;
import com.travelsync.entity.User;
import com.travelsync.repository.NotificationRepository;
import com.travelsync.repository.TripMemberRepository;
import com.travelsync.repository.TripRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final TripMemberRepository tripMemberRepository;
    private final TripRepository tripRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public void notifyTripMembers(Long tripId, String message, String type, String senderEmail) {
        Trip trip = tripRepository.findById(tripId).orElse(null);
        if (trip == null) return;

        // Get all members of the trip
        List<TripMember> members = tripMemberRepository.findByTripIdOrderByJoinedAtAsc(tripId);

        // Notify the organizer if they are not the sender
        if (!trip.getOrganizer().getEmail().equals(senderEmail)) {
            sendNotification(trip.getOrganizer(), tripId, message, type);
        }

        // Notify other members
        for (TripMember member : members) {
            if (!member.getUser().getEmail().equals(senderEmail)) {
                sendNotification(member.getUser(), tripId, message, type);
            }
        }
    }

    private void sendNotification(User recipient, Long tripId, String message, String type) {
        Notification notification = Notification.builder()
                .recipient(recipient)
                .tripId(tripId)
                .message(message)
                .type(type)
                .build();

        Notification saved = notificationRepository.save(notification);

        NotificationResponse response = NotificationResponse.builder()
                .id(saved.getId())
                .message(saved.getMessage())
                .type(saved.getType())
                .tripId(saved.getTripId())
                .isRead(saved.isRead())
                .createdAt(saved.getCreatedAt())
                .build();

        messagingTemplate.convertAndSendToUser(recipient.getEmail(), "/queue/notifications", response);
    }

    public List<NotificationResponse> getUnreadNotifications(User user) {
        return notificationRepository.findUnreadByRecipientId(user.getId())
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<NotificationResponse> getAllNotifications(User user) {
        return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public void markAsRead(Long notificationId, User user) {
        Notification notification = notificationRepository.findById(notificationId).orElse(null);
        if (notification != null && notification.getRecipient().getId().equals(user.getId())) {
            notification.setRead(true);
            notificationRepository.save(notification);
        }
    }

    @Transactional
    public void markAllAsRead(User user) {
        List<Notification> unread = notificationRepository.findUnreadByRecipientId(user.getId());
        unread.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(unread);
    }

    private NotificationResponse toResponse(Notification notification) {
        return NotificationResponse.builder()
                .id(notification.getId())
                .message(notification.getMessage())
                .type(notification.getType())
                .tripId(notification.getTripId())
                .isRead(notification.isRead())
                .createdAt(notification.getCreatedAt())
                .build();
    }
}
