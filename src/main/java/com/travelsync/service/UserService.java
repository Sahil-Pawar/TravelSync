package com.travelsync.service;

import com.travelsync.dto.auth.AuthResponse;
import com.travelsync.dto.auth.LoginRequest;
import com.travelsync.dto.auth.RegisterRequest;
import com.travelsync.entity.Role;
import com.travelsync.entity.User;
import com.travelsync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.travelsync.security.JWTService;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JWTService jwtService;
    // Register User
    public AuthResponse register(RegisterRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            return new AuthResponse(false, "Email already exists!");
        }

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .role(Role.USER)
                .build();

        userRepository.save(user);

        return new AuthResponse(true, "User Registered Successfully!");
    }

    // Login User
    public AuthResponse login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElse(null);

        if (user == null) {
            return new AuthResponse(false, "User not found!");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return new AuthResponse(false, "Invalid password!");
        }

        String token = jwtService.generateToken(user.getEmail());

        return new AuthResponse(
                true,
                "Login Successful!",
                token
        );
    }
}