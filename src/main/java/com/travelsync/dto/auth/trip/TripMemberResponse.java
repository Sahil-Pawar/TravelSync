package com.travelsync.dto.trip;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TripMemberResponse {
    private Long id;
    private Long userId;
    private String fullName;
    private String email;
    private String role; // ORGANIZER, MEMBER
    private LocalDateTime joinedAt;
}
