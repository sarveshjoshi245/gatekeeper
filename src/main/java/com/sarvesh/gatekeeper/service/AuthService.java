package com.sarvesh.gatekeeper.service;

import com.sarvesh.gatekeeper.dto.RegisterRequest;
import com.sarvesh.gatekeeper.dto.UserResponse;
import com.sarvesh.gatekeeper.entity.Role;
import com.sarvesh.gatekeeper.entity.User;
import com.sarvesh.gatekeeper.exception.BadRequestException;
import com.sarvesh.gatekeeper.exception.ConflictException;
import com.sarvesh.gatekeeper.repository.RoleRepository;
import com.sarvesh.gatekeeper.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditService auditService;

    public AuthService(UserRepository userRepository,
                       RoleRepository roleRepository,
                       PasswordEncoder passwordEncoder,
                       AuditService auditService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.auditService = auditService;
    }

    @Transactional
    public UserResponse register(RegisterRequest request) {
        String username = request.username() == null ? "" : request.username().trim();
        if (username.length() < 3) {
            throw new BadRequestException("username must be at least 3 characters");
        }
        if (request.password() == null || request.password().length() < 6) {
            throw new BadRequestException("password must be at least 6 characters");
        }
        if (userRepository.existsByUsername(username)) {
            throw new ConflictException("Username '" + username + "' is already taken");
        }

        Role viewerRole = roleRepository.findByName("ROLE_VIEWER")
                .orElseThrow(() -> new IllegalStateException("ROLE_VIEWER is not seeded"));

        User user = new User();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setEnabled(true);
        user.getRoles().add(viewerRole);

        user = userRepository.save(user);

        auditService.record(username, "REGISTER", "USER", user.getId(),
                "Registered user " + username + " with role ROLE_VIEWER");

        return toResponse(user);
    }

    @Transactional(readOnly = true)
    public UserResponse me(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + username));
        return toResponse(user);
    }

    private UserResponse toResponse(User user) {
        List<String> roles = user.getRoles().stream()
                .map(Role::getName)
                .sorted()
                .toList();
        return new UserResponse(user.getId(), user.getUsername(), roles, user.isEnabled());
    }
}
