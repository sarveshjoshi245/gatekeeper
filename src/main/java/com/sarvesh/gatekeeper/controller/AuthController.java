package com.sarvesh.gatekeeper.controller;

import com.sarvesh.gatekeeper.dto.LoginRequest;
import com.sarvesh.gatekeeper.dto.LoginResponse;
import com.sarvesh.gatekeeper.dto.RegisterRequest;
import com.sarvesh.gatekeeper.dto.UserResponse;
import com.sarvesh.gatekeeper.exception.BadRequestException;
import com.sarvesh.gatekeeper.security.JwtService;
import com.sarvesh.gatekeeper.service.AuthService;
import com.sarvesh.gatekeeper.service.AuditService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final AuthService authService;
    private final AuditService auditService;

    public AuthController(AuthenticationManager authenticationManager,
                          JwtService jwtService,
                          AuthService authService,
                          AuditService auditService) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.authService = authService;
        this.auditService = auditService;
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {
        if (request.username() == null || request.username().isBlank()
                || request.password() == null || request.password().isBlank()) {
            throw new BadRequestException("username and password are required");
        }

        Authentication authenticationRequest = UsernamePasswordAuthenticationToken.unauthenticated(
                request.username().trim(), request.password());
        Authentication authentication = authenticationManager.authenticate(authenticationRequest);

        String token = jwtService.generateToken(authentication);
        List<String> roles = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter(authority -> authority != null && authority.startsWith("ROLE_"))
                .sorted()
                .toList();

        auditService.record(authentication.getName(), "LOGIN", "AUTH", null,
                "User signed in as " + String.join(", ", roles));

        return new LoginResponse(token, "Bearer", authentication.getName(), roles, jwtService.getExpirySeconds());
    }

    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(@RequestBody RegisterRequest request) {
        UserResponse created = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/me")
    public UserResponse me(Authentication authentication) {
        return authService.me(authentication.getName());
    }
}
