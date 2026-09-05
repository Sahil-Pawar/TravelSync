package com.travelsync.dto.checklist;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChecklistResponse {
    private Long id;
    private String text;
    private String category;
    private Boolean completed;
    private Long tripId;
    private String tripDestination;
    private String creatorName;
    private LocalDateTime createdAt;
}
