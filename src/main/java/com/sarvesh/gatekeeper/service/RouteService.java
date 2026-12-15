package com.sarvesh.gatekeeper.service;

import com.sarvesh.gatekeeper.dto.RouteRequest;
import com.sarvesh.gatekeeper.dto.RouteResponse;
import com.sarvesh.gatekeeper.dto.RouteVersionResponse;
import com.sarvesh.gatekeeper.entity.ApiRoute;
import com.sarvesh.gatekeeper.entity.RouteVersion;
import com.sarvesh.gatekeeper.entity.Tenant;
import com.sarvesh.gatekeeper.exception.BadRequestException;
import com.sarvesh.gatekeeper.exception.ConflictException;
import com.sarvesh.gatekeeper.exception.NotFoundException;
import com.sarvesh.gatekeeper.repository.ApiRouteRepository;
import com.sarvesh.gatekeeper.repository.RouteVersionRepository;
import com.sarvesh.gatekeeper.repository.TenantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Set;

@Service
public class RouteService {

    private static final Set<String> ALLOWED_METHODS = Set.of("GET", "POST", "PUT", "PATCH", "DELETE");
    private static final int MAX_RATE_LIMIT = 100_000;

    private final ApiRouteRepository apiRouteRepository;
    private final TenantRepository tenantRepository;
    private final RouteVersionRepository routeVersionRepository;
    private final AuditService auditService;
    private final ConfigEventPublisher eventPublisher;

    public RouteService(ApiRouteRepository apiRouteRepository,
                        TenantRepository tenantRepository,
                        RouteVersionRepository routeVersionRepository,
                        AuditService auditService,
                        ConfigEventPublisher eventPublisher) {
        this.apiRouteRepository = apiRouteRepository;
        this.tenantRepository = tenantRepository;
        this.routeVersionRepository = routeVersionRepository;
        this.auditService = auditService;
        this.eventPublisher = eventPublisher;
    }

    @Transactional(readOnly = true)
    public List<RouteResponse> list() {
        return apiRouteRepository.findAllByOrderByIdAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<RouteResponse> listByTenant(Long tenantId) {
        tenantRepository.findById(tenantId)
                .orElseThrow(() -> new NotFoundException("Tenant " + tenantId + " not found"));
        return apiRouteRepository.findByTenant_IdOrderByPathAsc(tenantId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public RouteResponse get(Long id) {
        return toResponse(findRoute(id));
    }

    @Transactional(readOnly = true)
    public List<RouteVersionResponse> versions(Long routeId) {
        findRoute(routeId);
        return routeVersionRepository.findByRoute_IdOrderByVersionNumberDesc(routeId)
                .stream()
                .map(this::toVersionResponse)
                .toList();
    }

    @Transactional
    public RouteResponse create(Long tenantId, RouteRequest request, String actor) {
        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new NotFoundException("Tenant " + tenantId + " not found"));

        String name = TenantService.requireText(request.name(), "name");
        String path = validatePath(request.path());
        String method = validateMethod(request.method());
        String upstreamUrl = validateUpstream(request.upstreamUrl());
        int rateLimit = validateRateLimit(request.rateLimitPerMinute(), 60);
        boolean enabled = request.enabled() == null || request.enabled();

        if (apiRouteRepository.existsByTenant_IdAndPathAndMethod(tenantId, path, method)) {
            throw new ConflictException("Route " + method + " " + path + " already exists for tenant "
                    + tenant.getSlug());
        }

        ApiRoute route = new ApiRoute();
        route.setTenant(tenant);
        route.setName(name);
        route.setPath(path);
        route.setMethod(method);
        route.setUpstreamUrl(upstreamUrl);
        route.setRateLimitPerMinute(rateLimit);
        route.setEnabled(enabled);
        route.setVersion(1);

        route = apiRouteRepository.save(route);

        String summary = hasText(request.changeSummary()) ? request.changeSummary().trim() : "Initial configuration";
        saveVersion(route, 1, actor, summary);

        auditService.record(actor, "CREATE_ROUTE", "ROUTE", route.getId(),
                "Created route " + route.getMethod() + " " + route.getPath() + " for tenant " + tenant.getSlug());
        eventPublisher.publish("ROUTE_CREATED", tenant, route, 1, actor,
                "Route " + route.getMethod() + " " + route.getPath() + " created");

        return toResponse(route);
    }

    @Transactional
    public RouteResponse update(Long id, RouteRequest request, String actor) {
        ApiRoute route = findRoute(id);
        Tenant tenant = route.getTenant();

        String newName = hasText(request.name()) ? request.name().trim() : route.getName();
        String newPath = hasText(request.path()) ? validatePath(request.path()) : route.getPath();
        String newMethod = hasText(request.method()) ? validateMethod(request.method()) : route.getMethod();
        String newUpstream = hasText(request.upstreamUrl()) ? validateUpstream(request.upstreamUrl()) : route.getUpstreamUrl();
        int newRateLimit = request.rateLimitPerMinute() != null
                ? validateRateLimit(request.rateLimitPerMinute(), route.getRateLimitPerMinute())
                : route.getRateLimitPerMinute();
        boolean newEnabled = request.enabled() != null ? request.enabled() : route.isEnabled();

        boolean identityChanged = !newPath.equals(route.getPath()) || !newMethod.equals(route.getMethod());
        if (identityChanged) {
            Long currentId = route.getId();
            apiRouteRepository.findByTenant_IdAndPathAndMethod(tenant.getId(), newPath, newMethod)
                    .ifPresent(existing -> {
                        if (!existing.getId().equals(currentId)) {
                            throw new ConflictException("Route " + newMethod + " " + newPath
                                    + " already exists for tenant " + tenant.getSlug());
                        }
                    });
        }

        route.setName(newName);
        route.setPath(newPath);
        route.setMethod(newMethod);
        route.setUpstreamUrl(newUpstream);
        route.setRateLimitPerMinute(newRateLimit);
        route.setEnabled(newEnabled);
        int nextVersion = route.getVersion() + 1;
        route.setVersion(nextVersion);

        route = apiRouteRepository.save(route);

        String summary = hasText(request.changeSummary()) ? request.changeSummary().trim() : "Updated configuration";
        saveVersion(route, nextVersion, actor, summary);

        auditService.record(actor, "UPDATE_ROUTE", "ROUTE", route.getId(),
                "Updated route " + route.getMethod() + " " + route.getPath() + " to v" + nextVersion
                        + " for tenant " + tenant.getSlug());
        eventPublisher.publish("ROUTE_UPDATED", tenant, route, nextVersion, actor,
                "Route " + route.getMethod() + " " + route.getPath() + " updated to v" + nextVersion);

        return toResponse(route);
    }

    @Transactional
    public void delete(Long id, String actor) {
        ApiRoute route = findRoute(id);
        Tenant tenant = route.getTenant();
        String label = route.getMethod() + " " + route.getPath();

        routeVersionRepository.deleteByRoute_Id(id);
        apiRouteRepository.delete(route);

        auditService.record(actor, "DELETE_ROUTE", "ROUTE", id,
                "Deleted route " + label + " from tenant " + tenant.getSlug());
        eventPublisher.publish("ROUTE_DELETED", tenant, route, route.getVersion(), actor,
                "Route " + label + " deleted");
    }

    public ApiRoute findRoute(Long id) {
        return apiRouteRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Route " + id + " not found"));
    }

    private void saveVersion(ApiRoute route, int versionNumber, String actor, String summary) {
        RouteVersion version = new RouteVersion();
        version.setRoute(route);
        version.setVersionNumber(versionNumber);
        version.setName(route.getName());
        version.setPath(route.getPath());
        version.setMethod(route.getMethod());
        version.setUpstreamUrl(route.getUpstreamUrl());
        version.setRateLimitPerMinute(route.getRateLimitPerMinute());
        version.setEnabled(route.isEnabled());
        version.setChangeSummary(summary);
        version.setChangedBy(actor == null || actor.isBlank() ? "system" : actor);
        version.setCreatedAt(Instant.now());
        routeVersionRepository.save(version);
    }

    private RouteResponse toResponse(ApiRoute route) {
        Tenant tenant = route.getTenant();
        return new RouteResponse(
                route.getId(),
                tenant.getId(),
                tenant.getSlug(),
                tenant.getName(),
                route.getName(),
                route.getPath(),
                route.getMethod(),
                route.getUpstreamUrl(),
                route.getRateLimitPerMinute(),
                route.isEnabled(),
                route.getVersion(),
                route.getCreatedAt(),
                route.getUpdatedAt()
        );
    }

    private RouteVersionResponse toVersionResponse(RouteVersion version) {
        return new RouteVersionResponse(
                version.getId(),
                version.getRoute().getId(),
                version.getVersionNumber(),
                version.getName(),
                version.getPath(),
                version.getMethod(),
                version.getUpstreamUrl(),
                version.getRateLimitPerMinute(),
                version.isEnabled(),
                version.getChangeSummary(),
                version.getChangedBy(),
                version.getCreatedAt()
        );
    }

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private static String validatePath(String raw) {
        String path = TenantService.requireText(raw, "path");
        if (!path.startsWith("/")) {
            throw new BadRequestException("path must start with '/'");
        }
        if (path.contains(" ")) {
            throw new BadRequestException("path must not contain spaces");
        }
        return path;
    }

    private static String validateMethod(String raw) {
        String method = TenantService.requireText(raw, "method").toUpperCase();
        if (!ALLOWED_METHODS.contains(method)) {
            throw new BadRequestException("method must be one of " + ALLOWED_METHODS);
        }
        return method;
    }

    private static String validateUpstream(String raw) {
        String url = TenantService.requireText(raw, "upstreamUrl");
        if (!url.startsWith("http://") && !url.startsWith("https://")) {
            throw new BadRequestException("upstreamUrl must start with http:// or https://");
        }
        return url;
    }

    private static int validateRateLimit(Integer raw, int fallback) {
        if (raw == null) {
            return fallback;
        }
        if (raw < 1 || raw > MAX_RATE_LIMIT) {
            throw new BadRequestException("rateLimitPerMinute must be between 1 and " + MAX_RATE_LIMIT);
        }
        return raw;
    }
}
