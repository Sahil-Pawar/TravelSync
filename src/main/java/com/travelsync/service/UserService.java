package com.travelsync.service;

import com.travelsync.dto.auth.AuthResponse;
import com.travelsync.dto.auth.LoginRequest;
import com.travelsync.dto.auth.RegisterRequest;
import com.travelsync.entity.Role;
import com.travelsync.entity.User;
import com.travelsync.repository.UserRepository;
import com.travelsync.security.JWTService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JWTService jwtService;

    // Register User (Agency or Tourist)
    public AuthResponse register(RegisterRequest request) {

        String normalizedEmail = request.getEmail() == null ? "" : request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(normalizedEmail)) {
            return new AuthResponse(false, "Email already registered!");
        }

        Role assignedRole = Role.AGENCY;
        if (request.getRole() != null) {
            String r = request.getRole().trim().toUpperCase();
            if (r.equals("TOURIST") || r.equals("USER") || r.equals("TRAVELER")) {
                assignedRole = Role.TOURIST;
            } else if (r.equals("AGENCY") || r.equals("ADMIN")) {
                assignedRole = Role.AGENCY;
            }
        }

        User user = User.builder()
                .fullName(request.getFullName() == null ? "" : request.getFullName().trim())
                .email(normalizedEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone() == null ? "" : request.getPhone().trim())
                .role(assignedRole)
                .build();

        userRepository.save(user);

        String token = jwtService.generateToken(user.getEmail());

        return AuthResponse.builder()
                .success(true)
                .message("Registered Successfully as " + assignedRole.name() + "!")
                .token(token)
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(assignedRole.name())
                .build();
    }

    // Login User
    public AuthResponse login(LoginRequest request) {

        String normalizedEmail = request.getEmail() == null ? "" : request.getEmail().trim().toLowerCase();

        User user = userRepository.findByEmail(normalizedEmail)
                .orElse(null);

        if (user == null) {
            return new AuthResponse(
                    false,
                    "Account not found for this email!"
            );
        }

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword())) {

            return new AuthResponse(
                    false,
                    "Invalid password!"
            );
        }

        String token = jwtService.generateToken(user.getEmail());
        String roleName = user.getRole() != null ? user.getRole().name() : "AGENCY";

        return AuthResponse.builder()
                .success(true)
                .message("Login Successful!")
                .token(token)
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(roleName)
                .build();
    }
}