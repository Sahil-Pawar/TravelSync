package com.travelsync.controller;

import com.travelsync.dto.chat.ChatMessageRequest;
import com.travelsync.dto.chat.ChatMessageResponse;
import com.travelsync.entity.ChatMessage;
import com.travelsync.entity.Trip;
import com.travelsync.entity.User;
import com.travelsync.repository.ChatMessageRepository;
import com.travelsync.repository.TripRepository;
import com.travelsync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequiredArgsConstructor
public class ChatController {

    private final ChatMessageRepository chatMessageRepository;
    private final TripRepository tripRepository;
    private final UserRepository userRepository;
    private final org.springframework.messaging.simp.SimpMessagingTemplate messagingTemplate;
    private final com.travelsync.service.NotificationService notificationService;

    // REST Endpoint to fetch chat history
    @GetMapping("/api/chat/{tripId}")
    public ResponseEntity<List<ChatMessageResponse>> getChatHistory(@PathVariable Long tripId) {
        List<ChatMessageResponse> history = chatMessageRepository.findByTripIdOrderByTimestampAsc(tripId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(history);
    }

    // WebSocket STOMP endpoint to receive and broadcast messages
    @MessageMapping("/chat.send/{tripId}")
    @org.springframework.transaction.annotation.Transactional
    public void sendMessage(
            @DestinationVariable Long tripId,
            @Payload ChatMessageRequest request,
            Authentication authentication
    ) {
        String email = "Anonymous";
        String name = "Anonymous";

        if (authentication != null && authentication.getPrincipal() instanceof UserDetails userDetails) {
            email = userDetails.getUsername();
            User user = userRepository.findByEmail(email).orElse(null);
            if (user != null) {
                name = user.getFullName();
            } else {
                name = email.split("@")[0];
            }
        }

        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new RuntimeException("Trip not found"));

        ChatMessage message = ChatMessage.builder()
                .trip(trip)
                .senderEmail(email)
                .senderName(name)
                .content(request.getContent())
                .build();

        ChatMessage savedMessage = chatMessageRepository.save(message);
        ChatMessageResponse response = toResponse(savedMessage);

        messagingTemplate.convertAndSend("/topic/trip/" + tripId + "/chat", response);
        notificationService.notifyTripMembers(tripId, name + " sent a message: " + request.getContent(), "CHAT", email);
    }

    private ChatMessageResponse toResponse(ChatMessage message) {
        return ChatMessageResponse.builder()
                .id(message.getId())
                .tripId(message.getTrip().getId())
                .senderEmail(message.getSenderEmail())
                .senderName(message.getSenderName())
                .content(message.getContent())
                .timestamp(message.getTimestamp())
                .build();
    }
}
