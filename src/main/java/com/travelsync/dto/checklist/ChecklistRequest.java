package com.travelsync.dto.checklist;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChecklistRequest {
    private String text;
    private String category;
    private Long tripId;
    private Boolean completed;
}
