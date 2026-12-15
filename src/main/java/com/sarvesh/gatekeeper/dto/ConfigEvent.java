package com.sarvesh.gatekeeper.dto;

import java.time.Instant;

public record ConfigEvent(
        String eventId,
        String type,
        String action,
        Long tenantId,
        String tenantSlug,
        Long routeId,
        String routeName,
        int version,
        String actor,
        String detail,
        Instant timestamp
) {
}
