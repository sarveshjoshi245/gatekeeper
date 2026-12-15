package com.sarvesh.gatekeeper.controller;

import com.sarvesh.gatekeeper.dto.TenantRequest;
import com.sarvesh.gatekeeper.dto.TenantResponse;
import com.sarvesh.gatekeeper.service.TenantService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tenants")
public class TenantController {

    private final TenantService tenantService;

    public TenantController(TenantService tenantService) {
        this.tenantService = tenantService;
    }

    @GetMapping
    public List<TenantResponse> list() {
        return tenantService.list();
    }

    @GetMapping("/{id}")
    public TenantResponse get(@PathVariable Long id) {
        return tenantService.get(id);
    }

    @PostMapping
    public ResponseEntity<TenantResponse> create(@RequestBody TenantRequest request,
                                                 Authentication authentication) {
        TenantResponse created = tenantService.create(request, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public TenantResponse update(@PathVariable Long id,
                                 @RequestBody TenantRequest request,
                                 Authentication authentication) {
        return tenantService.update(id, request, authentication.getName());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication authentication) {
        tenantService.delete(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
