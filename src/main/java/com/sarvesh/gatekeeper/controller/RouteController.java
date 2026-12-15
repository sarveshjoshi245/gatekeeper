package com.sarvesh.gatekeeper.controller;

import com.sarvesh.gatekeeper.dto.RouteRequest;
import com.sarvesh.gatekeeper.dto.RouteResponse;
import com.sarvesh.gatekeeper.dto.RouteVersionResponse;
import com.sarvesh.gatekeeper.service.RouteService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class RouteController {

    private final RouteService routeService;

    public RouteController(RouteService routeService) {
        this.routeService = routeService;
    }

    @GetMapping("/routes")
    public List<RouteResponse> listAll() {
        return routeService.list();
    }

    @GetMapping("/tenants/{tenantId}/routes")
    public List<RouteResponse> listByTenant(@PathVariable Long tenantId) {
        return routeService.listByTenant(tenantId);
    }

    @GetMapping("/routes/{id}")
    public RouteResponse get(@PathVariable Long id) {
        return routeService.get(id);
    }

    @GetMapping("/routes/{id}/versions")
    public List<RouteVersionResponse> versions(@PathVariable Long id) {
        return routeService.versions(id);
    }

    @PostMapping("/tenants/{tenantId}/routes")
    public ResponseEntity<RouteResponse> create(@PathVariable Long tenantId,
                                                @RequestBody RouteRequest request,
                                                Authentication authentication) {
        RouteResponse created = routeService.create(tenantId, request, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/routes/{id}")
    public RouteResponse update(@PathVariable Long id,
                                @RequestBody RouteRequest request,
                                Authentication authentication) {
        return routeService.update(id, request, authentication.getName());
    }

    @DeleteMapping("/routes/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication authentication) {
        routeService.delete(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
