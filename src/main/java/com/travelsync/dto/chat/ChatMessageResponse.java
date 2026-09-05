package com.travelsync.dto.chat;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChatMessageResponse {
    private Long id;
    private Long tripId;
    private String senderEmail;
    private String senderName;
    private String content;
    private LocalDateTime timestamp;
}
