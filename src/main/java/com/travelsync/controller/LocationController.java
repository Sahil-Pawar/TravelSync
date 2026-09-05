package com.travelsync.controller;

import com.travelsync.dto.location.LocationUpdate;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Controller;

import java.time.Instant;

@Controller
public class LocationController {

    @MessageMapping("/location.send/{tripId}")
    @SendTo("/topic/trip/{tripId}")
    public LocationUpdate broadcastLocation(
            @DestinationVariable Long tripId,
            @Payload LocationUpdate locationUpdate,
            Authentication authentication
    ) {
        if (authentication != null && authentication.getPrincipal() instanceof UserDetails userDetails) {
            locationUpdate.setUserEmail(userDetails.getUsername());
        }
        locationUpdate.setTimestamp(Instant.now().toEpochMilli());
        return locationUpdate;
    }
}
