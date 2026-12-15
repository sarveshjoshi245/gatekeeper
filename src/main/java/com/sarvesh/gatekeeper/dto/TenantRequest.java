package com.sarvesh.gatekeeper.dto;

public record TenantRequest(
        String name,
        String slug,
        String ownerEmail,
        String plan,
        String status
) {
}
