package com.sarvesh.gatekeeper.repository;

import com.sarvesh.gatekeeper.entity.ApiRoute;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ApiRouteRepository extends JpaRepository<ApiRoute, Long> {

    List<ApiRoute> findByTenant_IdOrderByPathAsc(Long tenantId);

    List<ApiRoute> findAllByOrderByIdAsc();

    Optional<ApiRoute> findByTenant_IdAndPathAndMethod(Long tenantId, String path, String method);

    boolean existsByTenant_IdAndPathAndMethod(Long tenantId, String path, String method);

    long countByTenant_Id(Long tenantId);

    long countByEnabledTrue();
}
