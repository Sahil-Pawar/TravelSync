package com.travelsync.dto.document;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class MemoryResponse {
    private Long id;
    private String fileUrl;
    private String caption;
    private String tripName;
    private Long tripId;
    private String uploaderName;
    private LocalDateTime uploadedAt;
}
