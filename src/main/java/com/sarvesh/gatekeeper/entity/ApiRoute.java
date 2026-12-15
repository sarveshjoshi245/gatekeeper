package com.sarvesh.gatekeeper.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(
        name = "api_routes",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_route_tenant_path_method",
                columnNames = {"tenant_id", "route_path", "http_method"}
        )
)
public class ApiRoute {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @Column(nullable = false)
    private String name;

    @Column(name = "route_path", nullable = false)
    private String path;

    @Column(name = "http_method", nullable = false)
    private String method;

    @Column(nullable = false)
    private String upstreamUrl;

    @Column(nullable = false)
    private int rateLimitPerMinute;

    @Column(nullable = false)
    private boolean enabled;

    @Column(name = "current_version", nullable = false)
    private int version = 1;

    @Column(nullable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }
}
