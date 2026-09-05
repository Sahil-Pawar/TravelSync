package com.travelsync.dto.auth;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class AuthResponse {

    private boolean success;
    private String message;
    private String token;
    private String fullName;
    private String email;
    private String role;

    public AuthResponse(boolean b, String s) {
        this.success = b;
        this.message = s;
        this.token = null;
    }

    public AuthResponse(boolean b, String s, String token) {
        this.success = b;
        this.message = s;
        this.token = token;
    }
}