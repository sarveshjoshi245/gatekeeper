package com.sarvesh.gatekeeper.controller;

import com.sarvesh.gatekeeper.dto.DashboardStats;
import com.sarvesh.gatekeeper.entity.TenantStatus;
import com.sarvesh.gatekeeper.repository.ApiRouteRepository;
import com.sarvesh.gatekeeper.repository.TenantRepository;
import com.sarvesh.gatekeeper.service.AuditService;
import com.sarvesh.gatekeeper.service.ConfigEventPublisher;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final TenantRepository tenantRepository;
    private final ApiRouteRepository apiRouteRepository;
    private final AuditService auditService;
    private final ConfigEventPublisher eventPublisher;

    public DashboardController(TenantRepository tenantRepository,
                               ApiRouteRepository apiRouteRepository,
                               AuditService auditService,
                               ConfigEventPublisher eventPublisher) {
        this.tenantRepository = tenantRepository;
        this.apiRouteRepository = apiRouteRepository;
        this.auditService = auditService;
        this.eventPublisher = eventPublisher;
    }

    @GetMapping
    public DashboardStats stats() {
        long tenantCount = tenantRepository.count();
        long activeTenantCount = tenantRepository.findAll().stream()
                .filter(t -> t.getStatus() == TenantStatus.ACTIVE)
                .count();
        long routeCount = apiRouteRepository.count();
        long enabledRouteCount = apiRouteRepository.countByEnabledTrue();

        return new DashboardStats(
                tenantCount,
                activeTenantCount,
                routeCount,
                enabledRouteCount,
                auditService.count(),
                eventPublisher.recentCount(),
                eventPublisher.isKafkaEnabled()
        );
    }
}
