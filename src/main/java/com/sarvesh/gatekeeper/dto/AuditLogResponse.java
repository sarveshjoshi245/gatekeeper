package com.sarvesh.gatekeeper.dto;

import java.time.Instant;

public record AuditLogResponse(
        Long id,
        String actor,
        String action,
        String entityType,
        Long entityId,
        String summary,
        Instant timestamp
) {
}
