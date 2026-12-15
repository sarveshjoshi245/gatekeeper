package com.sarvesh.gatekeeper.dto;

import java.time.Instant;

public record RouteResponse(
        Long id,
        Long tenantId,
        String tenantSlug,
        String tenantName,
        String name,
        String path,
        String method,
        String upstreamUrl,
        int rateLimitPerMinute,
        boolean enabled,
        int version,
        Instant createdAt,
        Instant updatedAt
) {
}
