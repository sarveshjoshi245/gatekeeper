package com.sarvesh.gatekeeper.config;

import com.sarvesh.gatekeeper.dto.RouteRequest;
import com.sarvesh.gatekeeper.dto.RouteResponse;
import com.sarvesh.gatekeeper.dto.TenantRequest;
import com.sarvesh.gatekeeper.dto.TenantResponse;
import com.sarvesh.gatekeeper.entity.Role;
import com.sarvesh.gatekeeper.entity.User;
import com.sarvesh.gatekeeper.repository.RoleRepository;
import com.sarvesh.gatekeeper.repository.TenantRepository;
import com.sarvesh.gatekeeper.repository.UserRepository;
import com.sarvesh.gatekeeper.service.RouteService;
import com.sarvesh.gatekeeper.service.TenantService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataSeeder implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final TenantRepository tenantRepository;
    private final TenantService tenantService;
    private final RouteService routeService;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(RoleRepository roleRepository,
                      UserRepository userRepository,
                      TenantRepository tenantRepository,
                      TenantService tenantService,
                      RouteService routeService,
                      PasswordEncoder passwordEncoder) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.tenantRepository = tenantRepository;
        this.tenantService = tenantService;
        this.routeService = routeService;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        Role adminRole = ensureRole("ROLE_ADMIN");
        Role operatorRole = ensureRole("ROLE_OPERATOR");
        Role viewerRole = ensureRole("ROLE_VIEWER");

        // Demo accounts. Replace with real identity management in production.
        ensureUser("admin", "admin123", adminRole);
        ensureUser("operator", "operator123", operatorRole);
        ensureUser("viewer", "viewer123", viewerRole);

        if (tenantRepository.count() > 0) {
            return;
        }

        TenantResponse acme = tenantService.create(new TenantRequest(
                "Acme Payments", "acme-payments", "ops@acmepayments.io", "ENTERPRISE", "ACTIVE"), "system");
        TenantResponse nimbus = tenantService.create(new TenantRequest(
                "Nimbus Retail", "nimbus-retail", "platform@nimbusretail.in", "GROWTH", "ACTIVE"), "system");
        TenantResponse orbit = tenantService.create(new TenantRequest(
                "Orbit Logistics", "orbit-logistics", "security@orbitlogistics.co", "FREE", "SUSPENDED"), "system");

        RouteResponse payments = createRoute(acme.id(), "Payments API", "/v1/payments", "POST",
                "https://payments.acme.internal/charges", 600, true);
        createRoute(acme.id(), "Refunds API", "/v1/refunds", "POST",
                "https://payments.acme.internal/refunds", 300, true);
        createRoute(acme.id(), "Customers API", "/v1/customers", "GET",
                "https://crm.acme.internal/customers", 1200, true);

        createRoute(nimbus.id(), "Catalog API", "/v1/products", "GET",
                "https://catalog.nimbus.internal/products", 2000, true);
        createRoute(nimbus.id(), "Orders API", "/v1/orders", "POST",
                "https://orders.nimbus.internal/orders", 900, true);
        createRoute(nimbus.id(), "Inventory Sync", "/v1/inventory/{sku}", "PATCH",
                "https://warehouse.nimbus.internal/inventory", 300, false);

        createRoute(orbit.id(), "Shipment Tracking", "/v1/shipments", "GET",
                "https://tracking.orbit.internal/shipments", 1500, true);
        createRoute(orbit.id(), "Freight Quotes", "/v1/quotes", "POST",
                "https://pricing.orbit.internal/quotes", 400, true);

        // Second revision of the Payments API so the demo shows real version history.
        routeService.update(payments.id(), new RouteRequest(
                null, null, null, null, 900, null,
                "Raised rate limit for peak settlement window"), "admin");
    }

    private Role ensureRole(String name) {
        return roleRepository.findByName(name)
                .orElseGet(() -> roleRepository.save(new Role(name)));
    }

    private void ensureUser(String username, String rawPassword, Role role) {
        if (userRepository.existsByUsername(username)) {
            return;
        }
        User user = new User();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(rawPassword));
        user.setEnabled(true);
        user.getRoles().add(role);
        userRepository.save(user);
    }

    private RouteResponse createRoute(Long tenantId,
                                      String name,
                                      String path,
                                      String method,
                                      String upstreamUrl,
                                      int rateLimitPerMinute,
                                      boolean enabled) {
        return routeService.create(tenantId, new RouteRequest(
                name, path, method, upstreamUrl, rateLimitPerMinute, enabled,
                "Initial configuration"), "admin");
    }
}
