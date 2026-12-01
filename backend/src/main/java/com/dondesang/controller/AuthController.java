package com.dondesang.controller;

import com.dondesang.dto.AuthRequest;
import com.dondesang.dto.AuthResponse;
import com.dondesang.dto.RegisterRequest;
import com.dondesang.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> authenticateUser(@Valid @RequestBody AuthRequest loginRequest) {
        return ResponseEntity.ok(authService.authenticateUser(loginRequest));
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> registerDonor(@Valid @RequestBody RegisterRequest registerRequest) {
        return ResponseEntity.ok(authService.registerDonor(registerRequest));
    }
}
