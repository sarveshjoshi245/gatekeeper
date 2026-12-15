package com.sarvesh.gatekeeper.dto;

import java.time.Instant;

public record RouteVersionResponse(
        Long id,
        Long routeId,
        int versionNumber,
        String name,
        String path,
        String method,
        String upstreamUrl,
        int rateLimitPerMinute,
        boolean enabled,
        String changeSummary,
        String changedBy,
        Instant createdAt
) {
}
