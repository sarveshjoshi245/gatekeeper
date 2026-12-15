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
@Table(name = "route_versions")
public class RouteVersion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "route_id", nullable = false)
    private ApiRoute route;

    @Column(nullable = false)
    private int versionNumber;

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

    @Column(length = 500)
    private String changeSummary;

    @Column(nullable = false)
    private String changedBy;

    @Column(nullable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = Instant.now();
        }
    }
}
