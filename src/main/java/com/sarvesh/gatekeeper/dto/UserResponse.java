package com.sarvesh.gatekeeper.dto;

import java.util.List;

public record UserResponse(Long id, String username, List<String> roles, boolean enabled) {
}
