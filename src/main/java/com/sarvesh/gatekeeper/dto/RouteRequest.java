package com.sarvesh.gatekeeper.dto;

public record RouteRequest(
        String name,
        String path,
        String method,
        String upstreamUrl,
        Integer rateLimitPerMinute,
        Boolean enabled,
        String changeSummary
) {
}
