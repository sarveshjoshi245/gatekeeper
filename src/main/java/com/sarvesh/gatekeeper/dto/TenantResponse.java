package com.sarvesh.gatekeeper.dto;

import java.time.Instant;

public record TenantResponse(
        Long id,
        String name,
        String slug,
        String ownerEmail,
        String plan,
        String status,
        long routeCount,
        Instant createdAt,
        Instant updatedAt
) {
}
