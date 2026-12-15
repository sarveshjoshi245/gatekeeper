package com.sarvesh.gatekeeper.dto;

public record DashboardStats(
        long tenantCount,
        long activeTenantCount,
        long routeCount,
        long enabledRouteCount,
        long auditCount,
        long eventCount,
        boolean kafkaEnabled
) {
}
