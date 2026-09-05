package com.travelsync.dto.location;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LocationUpdate {
    private String userEmail;
    private String userName;
    private Double latitude;
    private Double longitude;
    private Long timestamp;
}
