package com.travelsync.dto.auth;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AuthResponse {

    private boolean success;
    private String message;
    private String token;

    public AuthResponse(boolean b, String s) {
        this.success = b;
        this.message = s;
        this.token = s;

    }
}