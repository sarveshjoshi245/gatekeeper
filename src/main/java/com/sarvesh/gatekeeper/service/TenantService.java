package com.sarvesh.gatekeeper.service;

import com.sarvesh.gatekeeper.dto.TenantRequest;
import com.sarvesh.gatekeeper.dto.TenantResponse;
import com.sarvesh.gatekeeper.entity.ApiRoute;
import com.sarvesh.gatekeeper.entity.Tenant;
import com.sarvesh.gatekeeper.entity.TenantStatus;
import com.sarvesh.gatekeeper.exception.BadRequestException;
import com.sarvesh.gatekeeper.exception.ConflictException;
import com.sarvesh.gatekeeper.exception.NotFoundException;
import com.sarvesh.gatekeeper.repository.ApiRouteRepository;
import com.sarvesh.gatekeeper.repository.RouteVersionRepository;
import com.sarvesh.gatekeeper.repository.TenantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TenantService {

    private final TenantRepository tenantRepository;
    private final ApiRouteRepository apiRouteRepository;
    private final RouteVersionRepository routeVersionRepository;
    private final AuditService auditService;
    private final ConfigEventPublisher eventPublisher;

    public TenantService(TenantRepository tenantRepository,
                         ApiRouteRepository apiRouteRepository,
                         RouteVersionRepository routeVersionRepository,
                         AuditService auditService,
                         ConfigEventPublisher eventPublisher) {
        this.tenantRepository = tenantRepository;
        this.apiRouteRepository = apiRouteRepository;
        this.routeVersionRepository = routeVersionRepository;
        this.auditService = auditService;
        this.eventPublisher = eventPublisher;
    }

    @Transactional(readOnly = true)
    public List<TenantResponse> list() {
        return tenantRepository.findAllByOrderByNameAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public TenantResponse get(Long id) {
        return toResponse(findTenant(id));
    }

    @Transactional
    public TenantResponse create(TenantRequest request, String actor) {
        String name = requireText(request.name(), "name");
        String slug = normalizeSlug(request.slug() != null && !request.slug().isBlank()
                ? request.slug()
                : name);
        if (slug.isBlank()) {
            throw new BadRequestException("slug could not be derived from the name");
        }
        if (tenantRepository.existsBySlug(slug)) {
            throw new ConflictException("A tenant with slug '" + slug + "' already exists");
        }

        Tenant tenant = new Tenant();
        tenant.setName(name);
        tenant.setSlug(slug);
        tenant.setOwnerEmail(requireEmail(request.ownerEmail()));
        tenant.setPlan(normalizePlan(request.plan()));
        tenant.setStatus(parseStatus(request.status(), TenantStatus.ACTIVE));

        tenant = tenantRepository.save(tenant);

        auditService.record(actor, "CREATE_TENANT", "TENANT", tenant.getId(),
                "Created tenant " + tenant.getName() + " (" + tenant.getSlug() + ")");
        eventPublisher.publish("TENANT_CREATED", tenant, null, 0, actor,
                "Tenant " + tenant.getSlug() + " created");

        return toResponse(tenant);
    }

    @Transactional
    public TenantResponse update(Long id, TenantRequest request, String actor) {
        Tenant tenant = findTenant(id);

        if (request.name() != null && !request.name().isBlank()) {
            tenant.setName(request.name().trim());
        }
        if (request.slug() != null && !request.slug().isBlank()) {
            String newSlug = normalizeSlug(request.slug());
            if (newSlug.isBlank()) {
                throw new BadRequestException("slug must contain letters or digits");
            }
            if (!newSlug.equals(tenant.getSlug()) && tenantRepository.existsBySlug(newSlug)) {
                throw new ConflictException("A tenant with slug '" + newSlug + "' already exists");
            }
            tenant.setSlug(newSlug);
        }
        if (request.ownerEmail() != null && !request.ownerEmail().isBlank()) {
            tenant.setOwnerEmail(requireEmail(request.ownerEmail()));
        }
        if (request.plan() != null && !request.plan().isBlank()) {
            tenant.setPlan(normalizePlan(request.plan()));
        }
        if (request.status() != null && !request.status().isBlank()) {
            tenant.setStatus(parseStatus(request.status(), tenant.getStatus()));
        }

        tenant = tenantRepository.save(tenant);

        auditService.record(actor, "UPDATE_TENANT", "TENANT", tenant.getId(),
                "Updated tenant " + tenant.getName() + " (" + tenant.getSlug() + ")");
        eventPublisher.publish("TENANT_UPDATED", tenant, null, 0, actor,
                "Tenant " + tenant.getSlug() + " updated");

        return toResponse(tenant);
    }

    @Transactional
    public void delete(Long id, String actor) {
        Tenant tenant = findTenant(id);
        List<ApiRoute> routes = apiRouteRepository.findByTenant_IdOrderByPathAsc(id);
        for (ApiRoute route : routes) {
            routeVersionRepository.deleteByRoute_Id(route.getId());
        }
        apiRouteRepository.deleteAll(routes);
        tenantRepository.delete(tenant);

        auditService.record(actor, "DELETE_TENANT", "TENANT", id,
                "Deleted tenant " + tenant.getName() + " (" + tenant.getSlug() + ") with "
                        + routes.size() + " route(s)");
        eventPublisher.publish("TENANT_DELETED", tenant, null, 0, actor,
                "Tenant " + tenant.getSlug() + " deleted");
    }

    public Tenant findTenant(Long id) {
        return tenantRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Tenant " + id + " not found"));
    }

    private TenantResponse toResponse(Tenant tenant) {
        long routeCount = apiRouteRepository.countByTenant_Id(tenant.getId());
        return new TenantResponse(
                tenant.getId(),
                tenant.getName(),
                tenant.getSlug(),
                tenant.getOwnerEmail(),
                tenant.getPlan(),
                tenant.getStatus().name(),
                routeCount,
                tenant.getCreatedAt(),
                tenant.getUpdatedAt()
        );
    }

    static String requireText(String value, String field) {
        if (value == null || value.isBlank()) {
            throw new BadRequestException(field + " is required");
        }
        return value.trim();
    }

    static String requireEmail(String email) {
        String value = requireText(email, "ownerEmail");
        if (!value.contains("@")) {
            throw new BadRequestException("ownerEmail must be a valid email address");
        }
        return value;
    }

    static String normalizeSlug(String raw) {
        return raw == null ? "" : raw.trim().toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
    }

    private static String normalizePlan(String plan) {
        if (plan == null || plan.isBlank()) {
            return "GROWTH";
        }
        return plan.trim().toUpperCase();
    }

    private static TenantStatus parseStatus(String raw, TenantStatus fallback) {
        if (raw == null || raw.isBlank()) {
            return fallback;
        }
        try {
            return TenantStatus.valueOf(raw.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("status must be ACTIVE or SUSPENDED");
        }
    }
}
